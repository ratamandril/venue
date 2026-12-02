import { connectRealtime, TOPIC } from "./realtime.js";

const state = {
  orders: [],
  events: [],
  selectedEventId: null,
  mode: "local",
  connection: "NOT_CONFIGURED"
};

const STATUS = {
  pending: { label: "Pendiente", next: "preparing", action: "Aceptar pedido" },
  preparing: { label: "En preparación", next: "ready", action: "Marcar listo" },
  ready: { label: "Listo", next: "delivered", action: "Marcar entregado" },
  delivered: { label: "Entregado", next: null, action: null }
};

const nodeDetails = {
  client: ["EMISOR", "Cliente QR", "Representa el navegador que origina un pedido de prueba y publica un mensaje Broadcast."],
  realtime: ["TRANSPORTE", "Supabase Realtime", "Mantiene la conexión WebSocket y distribuye el evento Broadcast a los clientes suscritos al mismo topic."],
  kitchen: ["RECEPTOR", "Cocina", "Un segundo navegador que recibe el mensaje y actualiza su tablero sin recargar la página."],
  operations: ["RECEPTOR", "Operations", "La vista administrativa observa el mismo evento y refleja el pedido en su resumen operativo."]
};

const $ = (selector) => document.querySelector(selector);
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

function setConnection(status, error) {
  state.connection = status;
  const connected = status === "SUBSCRIBED";
  const label = connected ? "Realtime conectado" :
    status === "CONNECTING" ? "Conectando" :
    status === "CHANNEL_ERROR" || status === "TIMED_OUT" ? "Error de conexión" :
    status === "CLOSED" ? "Desconectado" : "Modo local";
  $("#connection-label").textContent = label;
  $("#sidebar-connection").textContent = connected ? "Canal conectado" : label;
  $("#sidebar-mode").textContent = connected ? "Broadcast activo" : (error?.message ?? "Configura config.js para conectar");
  $("#connection-pill").classList.toggle("connected", connected);
  $("#sidebar-dot").classList.toggle("connected", connected);
  $("#event-source").textContent = connected ? "EVENTOS REALTIME OBSERVADOS" : "SIMULACIÓN LOCAL";
  $("#mode-notice").classList.toggle("hidden", connected);
  state.mode = connected ? "realtime" : "local";
}

function makeOrder() {
  const suffix = String(Date.now()).slice(-4);
  return {
    id: crypto.randomUUID(),
    order_number: `VL-${suffix}`,
    activity: "Servicio de comida",
    service_point: "Mesa 05",
    source: "QR",
    status: "pending",
    items: [
      { name: "Hamburguesa de la casa", quantity: 1, price: 18 },
      { name: "Limonada", quantity: 2, price: 6 }
    ],
    total: 30,
    created_at: new Date().toISOString()
  };
}

function upsertOrder(order) {
  const index = state.orders.findIndex((item) => item.id === order.id);
  if (index === -1) state.orders.unshift(order);
  else state.orders[index] = { ...state.orders[index], ...order };
}

function addEvent({ event, payload, direction }) {
  const entry = {
    id: crypto.randomUUID(),
    event,
    payload,
    direction,
    createdAt: new Date().toISOString(),
    topic: TOPIC,
    transport: state.mode === "realtime" ? "Supabase Realtime Broadcast" : "Simulación local",
    confirmation: direction === "received"
      ? "callback_received_by_this_client"
      : direction === "sent" && state.mode === "realtime"
        ? "server_acknowledged"
        : "local_simulation"
  };
  state.events.unshift(entry);
  state.selectedEventId = entry.id;
  renderEvents();
}

function applyIncoming(message) {
  const payload = message.payload ?? {};
  if (message.event === "order.created" && payload.id) {
    upsertOrder(payload);
  }
  if (message.event === "order.status_changed" && payload.order_id) {
    const order = state.orders.find((item) => item.id === payload.order_id);
    if (order && STATUS[payload.status]) order.status = payload.status;
  }
  addEvent(message);
  renderAll();
}

async function publishEvent(event, payload) {
  if (realtime.isConnected()) {
    const result = await realtime.publish(event, payload);
    if (!result.ok) {
      showToast(`No se publicó el evento: ${result.reason}`);
      return false;
    }
    addEvent({ event, payload, direction: "sent" });
    return true;
  }

  // Fallback explicitly labelled as local simulation; no network message is sent.
  addEvent({ event, payload, direction: "simulated" });
  return true;
}

async function createOrder() {
  const order = makeOrder();
  if (!await publishEvent("order.created", order)) return;
  upsertOrder(order);
  renderAll();
  showToast(state.mode === "realtime" ? "Pedido publicado en Supabase Realtime." : "Pedido agregado en la simulación local.");
}

async function advanceOrder(orderId) {
  const order = state.orders.find((item) => item.id === orderId);
  if (!order) return;
  const next = STATUS[order.status]?.next;
  if (!next) return;

  const payload = {
    order_id: order.id,
    order_number: order.order_number,
    status: next,
    updated_at: new Date().toISOString()
  };
  if (!await publishEvent("order.status_changed", payload)) return;
  order.status = next;
  renderAll();
  showToast(state.mode === "realtime" ? "Cambio de estado publicado." : "Estado actualizado localmente.");
}

function renderOrderCard(order, compact = false) {
  const status = STATUS[order.status] ?? STATUS.pending;
  const items = (order.items ?? []).map((item) => `${item.quantity} × ${escapeHtml(item.name)}`).join("<br>");
  const button = status.next
    ? `<button class="small-action" data-advance="${escapeHtml(order.id)}">${status.action}</button>`
    : "";
  return `<article class="order-card ${compact ? "compact" : ""}">
    <div class="order-card-top"><strong>${escapeHtml(order.order_number)}</strong><span class="state-tag ${escapeHtml(order.status)}">${status.label}</span></div>
    <div class="order-meta">${escapeHtml(order.service_point)} · ${escapeHtml(order.activity)}</div>
    <div class="order-items">${items}</div>
    <div class="order-card-bottom"><span>${escapeHtml(order.source)} · ${new Date(order.created_at).toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" })}</span><strong>S/ ${Number(order.total).toFixed(2)}</strong></div>
    ${button}
  </article>`;
}

function renderOperations() {
  const count = (status) => state.orders.filter((order) => order.status === status).length;
  $("#metric-total").textContent = String(state.orders.length).padStart(2, "0");
  $("#metric-pending").textContent = String(count("pending")).padStart(2, "0");
  $("#metric-preparing").textContent = String(count("preparing")).padStart(2, "0");
  $("#metric-ready").textContent = String(count("ready")).padStart(2, "0");
  $("#nav-pending").textContent = count("pending");
  $("#operations-orders").classList.toggle("empty-state", state.orders.length === 0);
  $("#operations-orders").innerHTML = state.orders.length
    ? state.orders.slice(0, 5).map((order) => renderOrderCard(order, true)).join("")
    : "Aún no hay pedidos. Pulsa «Simular pedido QR» para publicar el primero.";
}

function renderKitchen() {
  const groups = {
    pending: state.orders.filter((order) => order.status === "pending"),
    preparing: state.orders.filter((order) => order.status === "preparing"),
    ready: state.orders.filter((order) => order.status === "ready")
  };
  for (const status of Object.keys(groups)) {
    const container = $(`#column-${status}`);
    container.classList.toggle("empty-state", groups[status].length === 0);
    container.innerHTML = groups[status].length
      ? groups[status].map((order) => renderOrderCard(order)).join("")
      : ({ pending: "No hay pedidos pendientes.", preparing: "No hay pedidos en preparación.", ready: "No hay pedidos listos." })[status];
    $(`#count-${status}`).textContent = groups[status].length;
  }
}

function renderEvents() {
  const list = $("#event-list");
  list.classList.toggle("empty-state", state.events.length === 0);
  list.innerHTML = state.events.length ? state.events.map((entry) => `
    <button class="event-row ${entry.id === state.selectedEventId ? "selected" : ""}" data-event-id="${escapeHtml(entry.id)}">
      <span class="event-direction ${entry.direction}">${entry.direction === "received" ? "↓" : entry.direction === "sent" ? "↑" : "·"}</span>
      <span class="event-summary"><strong>${escapeHtml(entry.event)}</strong><small>${escapeHtml(entry.topic)} · ${entry.confirmation === "callback_received_by_this_client" ? "callback recibido" : entry.confirmation === "server_acknowledged" ? "ACK del servidor" : "simulación local"}</small></span>
      <time>${new Date(entry.createdAt).toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</time>
    </button>`).join("") : "Todavía no hay eventos.";
  const selected = state.events.find((entry) => entry.id === state.selectedEventId);
  $("#payload-view").textContent = selected
    ? JSON.stringify({ event: selected.event, topic: selected.topic, direction: selected.direction, transport: selected.transport, confirmation: selected.confirmation, payload: selected.payload }, null, 2)
    : "Selecciona un evento para inspeccionar el JSON.";
}

function renderAll() {
  renderOperations();
  renderKitchen();
}

function setView(name) {
  document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active", view.id === `view-${name}`));
  document.querySelectorAll("[data-view]").forEach((button) => button.classList.toggle("active", button.dataset.view === name));
  const titles = { operations: "Resumen", kitchen: "Cocina", explorer: "Realtime Explorer" };
  $("#current-section").textContent = titles[name] ?? name;
}

document.addEventListener("click", async (event) => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) setView(viewButton.dataset.view);

  if (event.target.closest("#create-order")) await createOrder();

  const advanceButton = event.target.closest("[data-advance]");
  if (advanceButton) await advanceOrder(advanceButton.dataset.advance);

  const eventButton = event.target.closest("[data-event-id]");
  if (eventButton) {
    state.selectedEventId = eventButton.dataset.eventId;
    renderEvents();
  }

  const nodeButton = event.target.closest("[data-node]");
  if (nodeButton) {
    const [kind, title, description] = nodeDetails[nodeButton.dataset.node];
    document.querySelectorAll("[data-node]").forEach((node) => node.classList.toggle("selected", node === nodeButton));
    $("#inspector-kind").textContent = kind;
    $("#inspector-title").textContent = title;
    $("#inspector-description").textContent = description;
  }

  if (event.target.closest("#clear-events")) {
    state.events = [];
    state.selectedEventId = null;
    renderEvents();
  }
});

const realtime = connectRealtime({
  onStatus: setConnection,
  onMessage: applyIncoming
});

if (!realtime.configured) {
  setConnection("NOT_CONFIGURED");
} else {
  setConnection("CONNECTING");
}

renderAll();
renderEvents();

window.addEventListener("beforeunload", () => {
  void realtime.close();
});
