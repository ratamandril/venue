import { createClient } from "https://esm.sh/@supabase/supabase-js@2.120.0";

const TOPIC = "venue:learning:orders";

export function connectRealtime({ onStatus, onMessage }) {
  const config = window.VENUE_CONFIG ?? {};
  const url = typeof config.supabaseUrl === "string" ? config.supabaseUrl.trim() : "";
  const key = typeof config.publishableKey === "string" ? config.publishableKey.trim() : "";

  if (!url || !key || key.startsWith("REPLACE_")) {
    onStatus?.("NOT_CONFIGURED");
    return {
      configured: false,
      isConnected: () => false,
      publish: async () => ({ ok: false, reason: "not_configured" }),
      close: async () => {}
    };
  }

  const client = createClient(url, key, {
    realtime: { params: { eventsPerSecond: 10 } }
  });

  let status = "CONNECTING";
  const channel = client.channel(TOPIC, {
    config: { broadcast: { self: false, ack: true } }
  });

  channel
    .on("broadcast", { event: "order.created" }, (payload) => {
      onMessage?.({ event: "order.created", payload, direction: "received" });
    })
    .on("broadcast", { event: "order.status_changed" }, (payload) => {
      onMessage?.({ event: "order.status_changed", payload, direction: "received" });
    })
    .subscribe((nextStatus, error) => {
      status = nextStatus;
      onStatus?.(nextStatus, error ?? null);
    });

  return {
    configured: true,
    isConnected: () => status === "SUBSCRIBED",
    async publish(event, payload) {
      if (status !== "SUBSCRIBED") {
        return { ok: false, reason: "not_connected" };
      }

      try {
        const result = await channel.send({
          type: "broadcast",
          event,
          payload
        });
        return result === "ok"
          ? { ok: true }
          : { ok: false, reason: String(result) };
      } catch (error) {
        return { ok: false, reason: error instanceof Error ? error.message : "unknown_error" };
      }
    },
    async close() {
      await client.removeChannel(channel);
    }
  };
}

export { TOPIC };
