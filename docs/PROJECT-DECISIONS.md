# VenueLive — decisiones adoptadas después de la especificación v0.1

Este documento registra decisiones acordadas en la conversación y complementa, pero no reescribe, `PRODUCT-SPECIFICATION-v0.1.md`.

## D-001 — Dos entradas para crear pedidos

**Estado:** Aceptada.

- QR será el mecanismo principal de creación de pedidos.
- El personal podrá registrar pedidos manualmente como alternativa.
- Ambos caminos utilizarán el mismo modelo de pedido, validaciones de negocio y proceso de distribución.
- Se conservará el origen del pedido, por ejemplo `order_source = 'qr' | 'staff'`.

## D-002 — El QR identifica un punto de servicio permanente

**Estado:** Aceptada.

- El QR identifica un `service_point` (mesa o punto de recogida), no una actividad específica.
- Al escanearlo, el sistema resuelve qué actividad activa está asociada a ese punto de servicio.
- La asociación entre actividad y punto de servicio puede cambiar sin reimprimir el QR.
- Un QR no es una credencial de autenticación ni una autorización. El servidor debe validar que el punto está activo, que existe una actividad válida y que los pedidos están habilitados.

## D-003 — Contexto del primer escenario operativo

**Estado:** Aceptada como escenario inicial.

Una misma jornada puede tener, al menos, servicio de comida y karaoke funcionando simultáneamente en espacios distintos. El flujo gastronómico genera pedidos; karaoke será un módulo posterior para estudiar otros tipos de eventos, colas y sincronización.

## D-004 — Una única operación de pedidos

**Estado:** Aceptada.

Los pedidos por QR y los pedidos registrados por personal deben converger en una única operación de backend y una única tabla de pedidos. No habrá dos sistemas que luego necesiten sincronizarse.

## D-005 — Separación entre estado persistente y eventos

**Estado:** Aceptada como principio arquitectónico.

- PostgreSQL será la fuente de verdad para pedidos, actividades, menús y cambios de estado.
- Realtime distribuirá los acontecimientos y estados compartidos.
- Un pedido no es un mensaje Broadcast.
- Los eventos efímeros (por ejemplo, indicador de escritura) no necesitan persistencia.
- La consistencia transaccional y la autorización se resuelven en PostgreSQL y sus políticas; Realtime no las sustituye.

## D-006 — Prototipo inicial de Broadcast

**Estado:** Implementado en código; prueba entre navegadores pendiente.

- Topic inicial: `venue:learning:orders`.
- Eventos: `order.created` y `order.status_changed`.
- El primer hito usa payloads sintéticos en un canal público de laboratorio.
- No se debe transmitir información personal ni pedidos reales en este canal.
- Este hito demuestra Broadcast cliente → Realtime → cliente y todavía no persiste datos en PostgreSQL.
- El canal público es deliberado para una prueba conceptual, no un diseño de producción.

## D-007 — Orden recomendado de desarrollo

**Estado:** Aceptada.

1. Verificar Broadcast real entre dos navegadores con datos sintéticos.
2. Diseñar e implementar el modelo de negocio y la persistencia en PostgreSQL.
3. Incorporar Auth, roles, RLS y canales privados antes de exponer datos empresariales.
4. Implementar el flujo persistente de pedido y la distribución desde PostgreSQL.
5. Incorporar Presence, recuperación, concurrencia y los laboratorios avanzados.

## D-008 — Integración en el repositorio

**Estado:** Aceptada.

La especificación v0.1 se conserva como documento fuente. Las decisiones posteriores se añaden aquí y el progreso verificable se mantiene en `DEVELOPMENT-STATUS.md`. Cuando una decisión cambie, se documentará su sustitución en lugar de borrar silenciosamente el historial.
