# VenueLive — estado de desarrollo

**Última actualización:** 2026-12-02  
**Rama de trabajo:** `main`  
**Repositorio:** `ratamandril/venue`  
**Proyecto Supabase:** `venue` (`rluvaaqvqdjkbqfpljut`)

Este archivo es el punto de continuidad para el trabajo técnico. Describe únicamente lo verificado; no marcar como completada una tarea solo porque exista código para ella.

## Documentos de referencia

1. `PRODUCT-SPECIFICATION-v0.1.md`: especificación original entregada por el usuario.
2. `PROJECT-DECISIONS.md`: decisiones acordadas después de la especificación.
3. `PRODUCT-SCREEN-MAP.md`: mapa de pantallas del MVP.
4. `REALTIME-ARCHITECTURE.md`: arquitectura del primer laboratorio Broadcast.
5. `TESTING-REALTIME-0.1.md`: procedimiento de prueba entre dos navegadores.
6. Este archivo: estado y próximos pasos verificables.

## Infraestructura verificada

- El repositorio GitHub `ratamandril/venue` existe y la cuenta conectada dispone de permiso de escritura.
- La rama principal es `main`.
- El proyecto Supabase `rluvaaqvqdjkbqfpljut` está en estado `ACTIVE_HEALTHY`.
- PostgreSQL 17.12 está accesible.
- El esquema `public` estaba vacío al iniciar el proyecto: sin tablas ni migraciones.
- La clave `sb_publishable_...` facilitada por el usuario coincide con una publishable key activa del proyecto.
- `config.example.js` contiene la URL y la clave publishable. El archivo local `config.js` está excluido de Git mediante `.gitignore`.
- No se ha creado ninguna tabla ni migración en Supabase a fecha de este estado.

## Código existente

- `index.html`: shell de VenueLive con las vistas Operations, Cocina y Realtime Explorer.
- `src/main.js`: interacción de la interfaz, pedidos sintéticos, estados y Event Stream.
- `src/realtime.js`: cliente Supabase JS fijado a una versión exacta, canal Broadcast y callbacks para `order.created` y `order.status_changed`.
- `src/styles.css`: sistema visual de las tres vistas.
- `docs/REALTIME-ARCHITECTURE.md`: contrato de eventos y limitaciones del primer hito.
- `docs/PRODUCT-SCREEN-MAP.md`: mapa inicial de pantallas.

## Estado del primer laboratorio

**Hito:** Broadcast cliente → Supabase Realtime → otros clientes.

Implementado en código:
- Suscripción al topic público de laboratorio `venue:learning:orders`.
- ACK habilitado (`broadcast.ack: true`) para esperar confirmación de recepción del servidor Realtime al publicar.
- Publicación de pedidos sintéticos mediante Broadcast.
- ACK de Broadcast activado: `channel.send()` espera confirmación del servidor Realtime.
- Event Stream diferencia `server_acknowledged` de `callback_received_by_this_client`.
- Recepción de `order.created` y `order.status_changed`.
- Actualización de las vistas que reciben esos mensajes.
- Event Stream local que diferencia mensajes publicados, recibidos y simulación local.

Comprobaciones realizadas en este entorno:
- Sintaxis JavaScript de `src/main.js`: PASS.
- Sintaxis JavaScript de `src/realtime.js`: PASS.
- Configuración `broadcast.ack: true` presente: PASS.
- Distinción de ACK del servidor y callback del receptor en Event Stream: PASS.

Pendiente de verificación funcional en navegador:
- Abrir dos navegadores independientes.
- Publicar un pedido desde Operations en el navegador A.
- Comprobar su recepción en Cocina/Explorer del navegador B.
- Cambiar su estado desde B y confirmar la recepción en A.
- Registrar cualquier error de suscripción, envío o recepción y corregirlo.
- Procedimiento reproducible documentado en `TESTING-REALTIME-0.1.md`.
- Confirmar que el ACK del servidor no se confunde con el callback de recepción del navegador destinatario.

Limitaciones deliberadas:
- El topic es público.
- Los pedidos son sintéticos y efímeros.
- No hay autenticación.
- No hay persistencia en PostgreSQL.
- No hay políticas RLS de negocio ni autorización privada para este hito.
- No es apto para datos ni operaciones reales de clientes.

## Ruta de trabajo

### Paso 1 — Validar el transporte
Probar Broadcast en dos clientes y confirmar ambos sentidos de la comunicación.

### Paso 2 — Persistencia del dominio
Diseñar migraciones para establecimiento, perfiles/roles, espacios, puntos de servicio, programas, actividades, relación actividad-espacio, relación actividad-punto de servicio, menús, productos, pedidos, detalles e historial de estados. Revisar el modelo antes de aplicar DDL.

### Paso 3 — Identidad y autorización
Implementar Supabase Auth, asignación segura de roles y políticas RLS. Proteger tablas expuestas y canales privados. No confiar en metadatos de usuario editables por el propio usuario para autorizar.

### Paso 4 — Pedido persistente en tiempo real
Crear el pedido con validación en PostgreSQL; distribuir cambios relevantes por Broadcast originado en PostgreSQL. Comparar con Postgres Changes con fines educativos.

### Paso 5 — Portal QR y personal
Implementar resolución de QR → punto de servicio → actividad activa, menú contextual y dos entradas de pedido (`qr` y `staff`).

### Paso 6 — Explorer avanzado
Añadir inspector de canales, conexiones, callbacks, payloads, Presence, recuperación, RLS, concurrencia y diagnóstico. Diferenciar telemetría observable de diagramas de arquitectura documentada.

## Reglas para continuar

- Antes de alterar la base de datos, inspeccionar tablas y migraciones actuales.
- Toda modificación de esquema debe quedar representada en una migración versionada en Git.
- Habilitar RLS en las tablas del esquema expuesto y definir políticas específicas antes de conceder acceso a clientes.
- No colocar claves secretas/service-role en el frontend ni en Git.
- Verificar cada paso con una prueba concreta; informar por separado qué está implementado y qué fue probado.
- No usar el esquema interno `realtime` como lugar para tablas de negocio.
- Mantener la especificación original; registrar las nuevas decisiones y cambios de alcance en los documentos correspondientes.
