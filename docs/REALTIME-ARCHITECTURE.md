# VenueLive — arquitectura del primer hito Realtime

## Objetivo del hito

Verificar una comunicación Broadcast real entre dos navegadores antes de introducir autenticación, persistencia y reglas RLS del dominio empresarial.

## Estado actual

- Supabase project: `venue`.
- Cliente: `@supabase/supabase-js@2.120.0`, importado desde ESM CDN y fijado a una versión exacta.
- Topic: `venue:learning:orders`.
- Tipo de canal: público, únicamente para datos sintéticos de laboratorio.
- Eventos: `order.created` y `order.status_changed`.
- El cliente que publica no recibe su propio Broadcast (`self: false`); actualiza su propia vista local después de que `channel.send()` reciba el ACK del servidor (`ack: true`).
- Los demás clientes actualizan su estado en el callback de Broadcast.

## Flujo observado

```text
Browser A (Operations)
    |
    | channel.send({ type: "broadcast", event, payload })
    v
Supabase Realtime
    |
    | WebSocket / topic venue:learning:orders
    +--------------------------+
    |                          |
    v                          v
Browser B (Kitchen)       Browser C (Operations / Explorer)
    |                          |
    +------ callback Broadcast-+
```

Este flujo es cliente → Realtime → cliente. **No escribe en PostgreSQL**.

La opción `ack: true` hace que la promesa de `channel.send()` espere una confirmación del servidor Realtime. Esa confirmación solo prueba que el servicio recibió el mensaje; no prueba que otro cliente lo haya recibido o procesado. Para probar la entrega, debe observarse el callback `received` en el segundo navegador.

## Contrato de eventos

### `order.created`

```json
{
  "id": "uuid",
  "order_number": "VL-1234",
  "activity": "Servicio de comida",
  "service_point": "Mesa 05",
  "source": "QR",
  "status": "pending",
  "items": [
    { "name": "Hamburguesa de la casa", "quantity": 1, "price": 18 }
  ],
  "total": 18,
  "created_at": "2026-12-02T18:00:00.000Z"
}
```

### `order.status_changed`

```json
{
  "order_id": "uuid",
  "order_number": "VL-1234",
  "status": "preparing",
  "updated_at": "2026-12-02T18:01:00.000Z"
}
```

Los payloads son ejemplos sintéticos. No se deben enviar datos personales ni información de pedidos reales a este topic público.

## Límites y decisiones de seguridad

1. El topic es público y cualquier cliente que conozca el nombre puede publicar o suscribirse. Se usa para aprender Broadcast, no como configuración de producción.
2. La publishable key está diseñada para estar en aplicaciones cliente; nunca se debe usar una secret key o service-role key en el navegador.
3. Los payloads no son persistentes en PostgreSQL. Una pestaña que se abre después no reconstruye el historial.
4. El Event Stream muestra publicaciones de la interfaz y mensajes observados por sus callbacks. No es telemetría interna del clúster.
5. El cliente actual no tiene autenticación todavía.
6. El ACK del emisor y la recepción del destinatario se observan por separado.

## Siguiente hito

- Supabase Auth y perfiles/roles.
- Modelo de venue, espacios, actividades, puntos de servicio, menús y pedidos.
- Políticas RLS en todas las tablas expuestas.
- Canales privados y autorización sobre `realtime.messages`.
- Persistencia de pedidos en PostgreSQL.
- Comparación entre Postgres Changes y Broadcast desde PostgreSQL.

No se deben crear ni alterar objetos en el esquema `realtime`; Supabase bloqueó las modificaciones de ese esquema. Las políticas RLS sobre `realtime.messages` siguen siendo el mecanismo de autorización soportado.
