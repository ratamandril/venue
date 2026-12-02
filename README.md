# VenueLive

VenueLive is an educational real-time operations application for a multi-activity venue. It models scheduled activities, service points, menus and orders, then exposes the communication between clients through a Realtime Explorer.

## Current milestone

**Milestone 0.1 — real client-to-client Broadcast**

- Operations can publish a demonstration order.
- Kitchen receives it through a Supabase Realtime Broadcast channel.
- Kitchen can publish status transitions.
- Operations and Explorer display the same observed events.
- Explorer distinguishes messages sent by this browser from messages received over Realtime.

This milestone intentionally uses an ephemeral public Broadcast topic and synthetic order data. It does not yet persist orders in PostgreSQL and must not be used for real customer data.

## Requirements

- A modern browser.
- A local static web server.
- The VenueLive Supabase project and a publishable API key.

## Configure

1. Copy `config.example.js` to `config.js`.
2. Set `supabaseUrl` and `publishableKey` in `config.js`.
3. Never put a Supabase secret key or service-role key in browser code.

## Run locally

From the repository root:

```bash
python -m http.server 4173
```

Open http://localhost:4173.

Open the app in two browser tabs (or two devices on the same network) to observe real Broadcast delivery.

## Repository structure

- `index.html` — application shell.
- `config.example.js` — local configuration template.
- `config.js` — local-only configuration; ignored by Git.
- `src/main.js` — interface and shared client state.
- `src/realtime.js` — Supabase Realtime connection and Broadcast contract.
- `src/styles.css` — visual system.
- `docs/` — product and architecture decisions.

## Realtime learning notes

See [the architecture notes](docs/REALTIME-ARCHITECTURE.md) for the current channel contract, event flow and deliberate limitations.

## Roadmap

1. Establish a real Broadcast connection between Operations and Kitchen.
2. Add Auth, profiles and role-based access.
3. Persist activities, menus and orders in PostgreSQL.
4. Add database-originated Broadcast and Postgres Changes comparisons.
5. Add Presence for staff activity.
6. Expand the Explorer with authorization, reconnect and concurrency labs.
