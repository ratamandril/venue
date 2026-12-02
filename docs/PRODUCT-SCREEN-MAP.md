# VenueLive — mapa de pantallas MVP

## Entornos

### Operations
- Resumen operativo: actividades simultáneas, métricas de pedidos, últimos movimientos.
- Cocina: tablero de estados para recibir y avanzar pedidos.
- Después: programación, espacios, menús, pedidos, personal y configuración.

### Portal del cliente
- Entrada por QR asociado a un punto de servicio.
- Resolución de la actividad activa.
- Menú, carrito, confirmación y seguimiento.
- El QR identifica el punto de servicio; no es una credencial de autorización.

### Realtime Explorer
- Topology Canvas: clientes, Realtime y PostgreSQL.
- Conexiones y suscripciones.
- Event Stream.
- Inspector de topics, eventos y payloads.
- Seguridad, recuperación y diagnóstico.

## Pantallas incluidas en el hito 0.1

1. Operations — publica pedidos sintéticos de prueba.
2. Cocina — recibe Broadcast y publica cambios de estado.
3. Realtime Explorer — inspecciona publicaciones y callbacks observados.

## Principio visual

Operations prioriza la legibilidad empresarial. Cocina prioriza el reconocimiento rápido de los estados y las acciones. Explorer prioriza la inspección técnica y distingue con claridad lo observado de lo documentado.

## Próximas pantallas

Portal móvil QR, programación por espacio, menú contextual a una actividad, detalle del pedido e inspector de autorización.
