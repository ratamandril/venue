# VenueLive
## Especificación de producto y arquitectura educativa

**Versión:** 0.1  
**Estado:** Propuesta inicial  
**Producto:** Aplicación empresarial demostrativa + explorador de arquitectura Realtime  
**Tecnología central:** Supabase Realtime, PostgreSQL y Supabase Auth

---

# 1. Visión del producto

VenueLive representa un establecimiento que alquila sus instalaciones para eventos privados y organiza actividades propias abiertas al público.

El establecimiento tiene espacios físicos, personal, clientes y una programación de actividades. Durante cada actividad pueden producirse diferentes operaciones: pedidos de comida, modificaciones de menú, asignaciones, cambios de estado, participaciones, notificaciones y otras interacciones.

El sistema debe permitir que todos los participantes observen los cambios relevantes en tiempo real.

El propósito educativo es utilizar esta aplicación como un entorno real de investigación para comprender cómo Supabase Realtime permite coordinar múltiples clientes que trabajan simultáneamente sobre un mismo sistema.

## 1.1. Objetivo principal

Construir una aplicación donde se pueda observar y experimentar el funcionamiento de la comunicación en tiempo real en un negocio con actividades simultáneas.

## 1.2. Objetivos educativos

1. Comprender cómo se mantienen las conexiones entre los clientes y Supabase.
2. Comprender la organización de canales y topics.
3. Investigar cómo se distribuyen los acontecimientos mediante Broadcast.
4. Comprender la sincronización de estados mediante Presence.
5. Investigar cómo PostgreSQL produce acontecimientos que llegan a los clientes.
6. Comprender la autorización de las conexiones y los mensajes.
7. Analizar la concurrencia de operaciones.
8. Investigar los problemas de desconexión, recuperación y sincronización.
9. Relacionar el comportamiento visual de la aplicación con el código y los mecanismos internos de Supabase.

---

# 2. Contexto empresarial

## 2.1. Descripción del establecimiento

El negocio dispone de un local dividido en varios espacios.

Ofrece dos grandes modalidades de actividades:

### A. Eventos privados

Los clientes alquilan el local o alguno de sus espacios para organizar acontecimientos privados.

Ejemplos:

- Cumpleaños.
- Matrimonios.
- Aniversarios.
- Celebraciones familiares.
- Reuniones privadas.

El cliente reserva el espacio durante un intervalo de tiempo. El personal administra la preparación y el desarrollo de la actividad.

Algunos eventos privados pueden incluir servicios adicionales, como comida, bebidas o atención por mesa.

### B. Actividades organizadas por el establecimiento

El propio negocio organiza actividades abiertas al público.

Ejemplos:

- Servicio de comida.
- Noches de fiesta.
- Concursos.
- Karaoke.
- Eventos musicales.
- Actividades recreativas.
- Eventos temáticos.

Estas actividades pueden programarse simultáneamente.

Por ejemplo, un sábado pueden desarrollarse:

| Actividad | Espacio | Horario |
|---|---|---|
| Servicio de comida | Comedor | 18:00–23:00 |
| Karaoke | Escenario | 19:00–22:00 |
| Concurso | Patio | 20:00–21:30 |
| Fiesta | Salón principal | 21:00–01:00 |

Las actividades necesitan poder gestionarse independientemente, aunque formen parte de una misma programación.

## 2.2. Organización temporal y espacial

El sistema debe contemplar tres dimensiones:

- **Tiempo:** cuándo comienza y termina cada actividad.
- **Espacio:** dónde se desarrolla.
- **Operación:** qué servicios y acciones están habilitados durante la actividad.

Una actividad no debe confundirse con un espacio físico. Un mismo espacio puede albergar distintas actividades en horarios diferentes.

El sistema debe permitir actividades simultáneas en espacios diferentes y evitar conflictos de programación cuando dos actividades incompatibles intenten ocupar el mismo espacio.

---

# 3. Modelo conceptual del negocio

La organización principal será:

**Establecimiento → Programaciones → Actividades → Operaciones**

Una programación agrupa actividades relacionadas. Una actividad tiene horario, espacios, participantes y servicios habilitados.

Ejemplo:

Programación: Sábado de entretenimiento.

- Servicio de comida.
  - Menú del día.
  - Pedidos.
  - Atención por mesa.
- Karaoke.
  - Cola de canciones.
  - Participantes.
- Concurso.
  - Inscripciones.
  - Participantes.
  - Resultados.
- Fiesta.
  - Acceso.
  - Información de actividad.

Un evento privado también puede existir como actividad independiente, sin pertenecer a una programación pública.

## 3.1. Entidades conceptuales

| Entidad | Responsabilidad |
|---|---|
| Establecimiento | Organización propietaria del local. |
| Espacio | Salón, patio, comedor o escenario. |
| Programación | Agrupación de actividades. |
| Actividad | Unidad operativa con horario y espacio. |
| Cliente | Persona que utiliza los servicios. |
| Personal | Personas que administran las actividades. |
| Menú | Oferta gastronómica. |
| Producto | Elemento que se puede pedir. |
| Pedido | Solicitud de consumo. |
| PedidoDetalle | Productos y cantidades solicitadas. |
| Participación | Inscripción de una persona en una actividad. |
| Historial | Registro de cambios importantes. |

---

# 4. Actores y permisos

## 4.1. Administrador

Tiene control sobre el establecimiento.

Puede:

- Crear y modificar programaciones.
- Crear actividades.
- Asignar espacios y horarios.
- Administrar menús.
- Supervisar pedidos.
- Gestionar al personal.
- Consultar estadísticas.
- Supervisar el funcionamiento general.

## 4.2. Encargado de actividad

Administra una o varias actividades específicas.

Puede:

- Consultar la programación asignada.
- Gestionar participantes.
- Modificar determinados estados.
- Supervisar pedidos de su actividad.
- Coordinar al personal.

## 4.3. Personal de atención

Puede:

- Consultar pedidos.
- Aceptar solicitudes según sus permisos.
- Marcar pedidos como entregados.
- Informar sobre disponibilidad.
- Atender a los clientes.

## 4.4. Personal de cocina

Puede:

- Observar los pedidos recibidos.
- Aceptar o rechazar pedidos.
- Preparar productos.
- Marcar pedidos como listos.
- Informar sobre productos agotados.

## 4.5. Cliente

Puede:

- Consultar actividades públicas.
- Consultar menús disponibles.
- Crear pedidos.
- Consultar sus pedidos.
- Consultar el estado de sus solicitudes.
- Participar en actividades compatibles.

Los clientes nunca deben acceder a información privada de otros clientes.

---

# 5. Módulos funcionales

## 5.1. Módulo de programación

Gestiona el calendario del establecimiento.

Funcionalidades:

- Crear programaciones.
- Crear actividades.
- Definir horarios.
- Asignar espacios.
- Publicar actividades.
- Modificar horarios.
- Cancelar actividades.
- Consultar actividades simultáneas.
- Consultar el estado de cada actividad.

Estados propuestos:

- Borrador.
- Programada.
- Publicada.
- En preparación.
- En curso.
- Finalizada.
- Cancelada.

Los cambios de programación deben propagarse a las interfaces correspondientes.

## 5.2. Módulo de espacios

Representa la distribución física del establecimiento.

Ejemplos:

- Salón principal.
- Comedor.
- Patio.
- Escenario.
- Terraza.
- Cocina.

Funcionalidades:

- Consultar espacios.
- Consultar ocupación.
- Identificar actividades en desarrollo.
- Asignar actividades.
- Detectar conflictos de horarios.

La comprobación de disponibilidad debe ejecutarse en la base de datos. No basta con consultar el calendario desde el navegador, porque dos administradores podrían intentar reservar el mismo espacio simultáneamente.

## 5.3. Módulo gastronómico

Gestiona la oferta de comida y bebidas.

Funcionalidades:

- Crear menús.
- Crear categorías.
- Registrar productos.
- Definir precios.
- Asociar menús a actividades.
- Activar o desactivar productos.
- Administrar disponibilidad.
- Consultar productos más solicitados.

Un producto puede existir en el catálogo, pero estar temporalmente agotado para una actividad específica.

## 5.4. Módulo de pedidos

Permite a los clientes realizar pedidos durante las actividades habilitadas.

Flujo:

1. El cliente identifica la actividad.
2. Accede al menú correspondiente.
3. Selecciona productos.
4. Define cantidades.
5. Selecciona mesa o modalidad de entrega.
6. Confirma el pedido.
7. El sistema registra el pedido.
8. Cocina y administración reciben el acontecimiento.
9. El pedido atraviesa sus estados operativos.
10. El cliente observa las actualizaciones.

Estados:

- Pendiente.
- Aceptado.
- En preparación.
- Listo.
- Entregado.
- Rechazado.
- Cancelado.

Cada transición debe quedar registrada.

## 5.5. Módulo de cocina

Presenta los pedidos pendientes en una pantalla operativa.

Funcionalidades:

- Recibir pedidos nuevos.
- Ordenar pedidos por antigüedad.
- Aceptar pedidos.
- Marcar pedidos en preparación.
- Marcar pedidos listos.
- Informar sobre productos agotados.

La pantalla debe actualizarse automáticamente cuando se produce un nuevo pedido o cambia su estado.

## 5.6. Módulo de participación

Permite incorporar actividades interactivas.

Se utilizará especialmente para estudiar operaciones que no dependen de pedidos.

Ejemplos:

**Karaoke**
- Los clientes agregan canciones a una cola.
- El personal organiza el orden.
- Se informa qué canción está sonando.
- Los participantes observan las actualizaciones.

**Concursos**
- Los clientes se inscriben.
- El encargado registra participantes.
- Se actualizan puntuaciones.
- Los asistentes observan resultados.

Estos módulos podrán desarrollarse después del núcleo de pedidos. Serán laboratorios adicionales para estudiar concurrencia, eventos efímeros y sincronización de múltiples participantes.

---

# 6. Casos de uso y temario educativo

El temario se organizará alrededor de situaciones reales del establecimiento.

## CU-01. Publicación de una actividad

El administrador publica una actividad.

Los clientes consultan la programación y reciben la nueva información.

**Conceptos:**
- Broadcast.
- Canales.
- Topics.
- Eventos.
- Publicación y suscripción.

## CU-02. Modificación de horarios

El administrador modifica el horario de una actividad.

El personal debe recibir el cambio y la interfaz pública debe actualizarse.

**Conceptos:**
- Persistencia.
- Broadcast desde PostgreSQL.
- Actualización de estado.
- Sincronización de interfaces.

## CU-03. Actividades simultáneas

El administrador programa karaoke, comida y un concurso en espacios diferentes.

Los clientes y trabajadores observan qué actividades están activas.

**Conceptos:**
- Canales independientes.
- Suscripciones múltiples.
- Segmentación de eventos.
- Distribución por contexto.

## CU-04. Publicación de menú

El encargado habilita un menú para una actividad.

Los clientes pueden consultar los productos disponibles.

**Conceptos:**
- Postgres Changes.
- Broadcast desde la base de datos.
- Cambios persistentes.
- Actualización de interfaces.

## CU-05. Producto agotado

La cocina marca un producto como agotado.

Los clientes dejan de poder solicitarlo.

**Conceptos:**
- Distribución de cambios.
- Estado compartido.
- Concurrencia.
- Validación en el servidor.

## CU-06. Creación de pedido

Un cliente registra un pedido.

La cocina y el administrador reciben inmediatamente el acontecimiento.

**Conceptos:**
- INSERT en PostgreSQL.
- Broadcast.
- Canales por actividad.
- Payload.
- Suscriptores.

## CU-07. Preparación del pedido

La cocina modifica el estado de un pedido.

El cliente observa la actualización.

**Conceptos:**
- Eventos de negocio.
- Broadcast originado en PostgreSQL.
- Sincronización.
- Historial persistente.

## CU-08. Actividad del personal

El administrador observa qué trabajadores están conectados y qué actividad están atendiendo.

**Conceptos:**
- Presence.
- track().
- untrack().
- sync.
- join.
- leave.

La conexión de un trabajador no equivale necesariamente a que esté disponible para atender. La disponibilidad operativa deberá modelarse por separado.

## CU-09. Cola de karaoke

Los clientes agregan canciones y el encargado modifica el orden.

**Conceptos:**
- Broadcast.
- Sincronización de estado.
- Concurrencia.
- Actualizaciones en vivo.

## CU-10. Concurso y puntuaciones

Los participantes se inscriben y reciben actualizaciones de resultados.

**Conceptos:**
- Suscripciones.
- Broadcast.
- PostgreSQL.
- Operaciones concurrentes.
- Consistencia.

## CU-11. Seguridad

Un cliente intenta consultar o suscribirse a información de una actividad privada.

El sistema debe rechazar el acceso.

**Conceptos:**
- Supabase Auth.
- JWT.
- Canales privados.
- RLS.
- Autorización de Broadcast y Presence.

## CU-12. Desconexión y recuperación

Un cliente pierde temporalmente la conexión y vuelve a conectarse.

El sistema debe recuperar el estado correcto de sus actividades y pedidos.

**Conceptos:**
- WebSocket.
- Reconexión.
- Resuscripción.
- Recuperación desde PostgreSQL.
- Idempotencia.

## CU-13. Pedidos simultáneos

Dos clientes intentan comprar las últimas unidades disponibles de un producto.

El sistema debe impedir que se acepten más unidades de las disponibles.

**Conceptos:**
- Concurrencia.
- Transacciones.
- Bloqueos.
- Operaciones atómicas.
- Realtime como mecanismo de distribución, no como mecanismo de consistencia transaccional.

---

# 7. Mapa de navegación

La aplicación tendrá dos grandes entornos: la aplicación empresarial y el explorador técnico.

## 7.1. Aplicación empresarial

### Interfaz del cliente

- Agenda de actividades.
- Detalle de actividad.
- Menú.
- Carrito.
- Confirmación de pedido.
- Seguimiento de pedidos.
- Participación en actividades.

### Interfaz administrativa

- Panel general.
- Programación.
- Calendario.
- Mapa de espacios.
- Gestión de actividades.
- Gestión de menús.
- Pedidos.
- Cocina.
- Participantes.
- Personal.
- Estadísticas.

## 7.2. Explorador técnico

- Vista general de arquitectura.
- Topología de conexiones.
- Clientes conectados.
- Canales activos.
- Suscripciones.
- Event Stream.
- Inspector de eventos.
- Inspector de payloads.
- Estado de PostgreSQL.
- Seguridad y permisos.
- Laboratorios de experimentación.

El explorador técnico deberá permitir seleccionar una operación empresarial y visualizar los componentes técnicos involucrados.

Ejemplo: seleccionar un pedido y observar su recorrido desde el navegador del cliente hasta la cocina.

---

# 8. Diseño del modelo de datos

El modelo inicial debe ser suficientemente completo para los primeros laboratorios, sin introducir entidades innecesarias.

## 8.1. Identidad y personal

### profiles
- id
- display_name
- email
- created_at

### staff_members
- user_id
- role
- active

Roles: administrator, manager, kitchen, service.

Los clientes también estarán asociados a identidades de Supabase Auth.

## 8.2. Organización física

### spaces
- id
- name
- description
- capacity
- type
- active

### service_points
- id
- space_id
- code
- label
- type
- active

Un punto de servicio puede ser una mesa o un punto de recogida.

La relación concreta entre una actividad y sus mesas se establecerá mediante una tabla de asociación.

## 8.3. Programación

### programs
- id
- title
- description
- starts_at
- ends_at
- status
- visibility

### activities
- id
- program_id (nullable)
- title
- description
- origin_type
- activity_type
- starts_at
- ends_at
- status
- visibility
- ordering_enabled
- created_by

`origin_type`:
- private_rental
- venue_program

`activity_type` será configurable:
- birthday
- wedding
- food_service
- party
- contest
- karaoke
- other

### activity_spaces
- activity_id
- space_id

Permite que una actividad utilice uno o varios espacios.

### activity_service_points
- activity_id
- service_point_id
- active
- ordering_mode

Vincula las mesas y los puntos de servicio a una actividad concreta.

## 8.4. Menús

### menus
- id
- name
- description
- active

### menu_items
- id
- menu_id
- name
- description
- category
- base_price
- active

### activity_menus
- activity_id
- menu_id
- active_from
- active_until

### activity_menu_items
- activity_id
- menu_item_id
- price_override
- available

Permite que la disponibilidad y el precio de un producto dependan de una actividad determinada.

## 8.5. Pedidos

### orders
- id
- order_number
- activity_id
- service_point_id
- customer_id
- status
- total
- notes
- version
- created_at
- updated_at

### order_items
- id
- order_id
- menu_item_id
- item_name_snapshot
- unit_price_snapshot
- quantity
- subtotal

### order_status_history
- id
- order_id
- previous_status
- new_status
- changed_by
- created_at

Los nombres y precios históricos se conservarán como snapshots para que modificar el menú no cambie pedidos anteriores.

## 8.6. Extensiones posteriores

### karaoke_entries
Participaciones en la cola de canciones.

### contest_entries
Inscripciones de participantes.

### contest_votes
Votaciones o puntuaciones.

Estas tablas se incorporarán cuando desarrollemos sus respectivos laboratorios.

---

# 9. Arquitectura de canales Realtime

Los canales deberán separar la información por contexto operativo.

Se proponen los siguientes topics:

| Topic | Propósito |
|---|---|
| venue:{id}:schedule | Cambios en programación |
| venue:{id}:operations | Operaciones administrativas |
| program:{id}:updates | Cambios de una programación |
| activity:{id}:updates | Cambios de una actividad |
| activity:{id}:orders | Pedidos de la actividad |
| activity:{id}:presence | Presencia del personal asignado |
| order:{id}:updates | Seguimiento de un pedido |
| kitchen:{id}:queue | Cola de cocina |

La nomenclatura es una propuesta y se podrá ajustar conforme implementemos las políticas de autorización.

## 9.1. Ejemplo de distribución

Un cliente crea un pedido para la actividad 25.

El sistema genera un acontecimiento.

Los participantes interesados pueden ser:

- Cocina.
- Administración.
- Personal de atención.
- Cliente que realizó el pedido.

No todos necesitan recibir los mismos datos.

La información se distribuirá mediante los canales apropiados y cada suscriptor tendrá sus permisos correspondientes.

## 9.2. Tipos de acontecimientos

Se utilizarán nombres de eventos de negocio claros:

- activity.created
- activity.updated
- activity.started
- activity.finished
- menu.updated
- menu_item.availability_changed
- order.created
- order.accepted
- order.status_changed
- order.cancelled
- karaoke.queue_updated
- contest.score_updated

Para los acontecimientos efímeros:

- staff.typing
- customer.typing
- staff.activity_changed

Los nombres son convenciones de nuestra aplicación; no son eventos nativos de Supabase.

---

# 10. Política de persistencia y comunicación

Una de las reglas arquitectónicas más importantes será:

**PostgreSQL conserva el estado del negocio. Realtime distribuye acontecimientos y estados compartidos.**

## 10.1. Acontecimientos persistentes

Deben registrarse en PostgreSQL:

- Creación de actividades.
- Modificaciones de horarios.
- Nuevos pedidos.
- Cambios de estado de pedidos.
- Cambios de disponibilidad.
- Inscripciones.
- Resultados de concursos.

Para distribuir sus cambios utilizaremos principalmente Broadcast originado en PostgreSQL.

## 10.2. Acontecimientos efímeros

No necesitan conservarse permanentemente:

- Indicador de escritura.
- Estado temporal de interacción.
- Señales de actividad.
- Presencia de usuarios conectados.

Para estos escenarios estudiaremos Broadcast y Presence según la naturaleza del estado.

## 10.3. Recuperación de información

Cuando un cliente pierde su conexión, no debe asumir que recibirá todos los acontecimientos que ocurrieron durante su desconexión.

Al recuperarse:

1. Restablece la conexión.
2. Vuelve a suscribirse a los canales necesarios.
3. Consulta PostgreSQL.
4. Actualiza su estado local.
5. Continúa recibiendo nuevos acontecimientos.

Los acontecimientos se procesarán de manera idempotente y las versiones de registros ayudarán a detectar información desactualizada.

---

# 11. Diseño del explorador visual

El explorador técnico será una parte esencial del producto.

## 11.1. Topology Canvas

Representará:

- Navegadores.
- Usuarios.
- WebSocket.
- Supabase Realtime.
- Canales.
- PostgreSQL.
- Procesos de distribución.

Los nodos podrán seleccionarse y sus conexiones podrán resaltarse.

## 11.2. Event Stream

Presentará los acontecimientos observados en tiempo real.

Cada registro podrá mostrar:

- Timestamp.
- Tipo.
- Origen.
- Topic.
- Cliente emisor, cuando esté disponible.
- Destino lógico.
- Payload.
- Resultado observable.

## 11.3. Inspector

Permitirá examinar:

- Contenido de los eventos.
- Estructura JSON.
- Suscripciones.
- Datos relacionados.
- Políticas relevantes.
- Código que produjo el acontecimiento.

## 11.4. Comparación arquitectónica

Cada caso de uso deberá permitir estudiar rutas diferentes.

Ejemplo:

**Postgres Changes**

INSERT → WAL → Realtime → WebSocket → Cliente.

**Broadcast desde PostgreSQL**

INSERT/UPDATE → Trigger → realtime.messages → WAL → Realtime → WebSocket → Suscriptores.

**Broadcast desde cliente**

Cliente A → WebSocket → Realtime → WebSocket → Cliente B.

Estas representaciones deben distinguir entre lo documentado de la arquitectura interna y aquello que realmente podemos inspeccionar desde nuestra aplicación.

---

# 12. Reglas de negocio e invariantes

1. Una actividad debe tener una fecha y un horario válidos.
2. Una actividad puede ocupar uno o varios espacios.
3. Dos actividades incompatibles no pueden ocupar simultáneamente el mismo espacio.
4. Una actividad puede pertenecer a una programación o ser independiente.
5. Un pedido siempre debe estar vinculado a una actividad habilitada.
6. El cliente solo puede consultar y modificar sus propios pedidos, dentro de las transiciones permitidas.
7. Los cambios de estado de un pedido deben respetar las transiciones autorizadas.
8. Los precios históricos de los pedidos no deben cambiar cuando cambia el menú.
9. La disponibilidad de un producto debe verificarse en el servidor al confirmar el pedido.
10. Las operaciones concurrentes deben protegerse mediante mecanismos transaccionales de PostgreSQL.
11. Las conexiones Realtime no sustituyen las reglas de autorización de la base de datos.
12. La presencia no representa por sí sola la disponibilidad laboral de un trabajador.

---

# 13. Seguridad

La aplicación utilizará Supabase Auth y políticas RLS.

Las reglas principales serán:

- El administrador tiene acceso a las operaciones autorizadas del establecimiento.
- El personal accede según su rol y sus actividades asignadas.
- El cliente consulta exclusivamente sus propios pedidos.
- Los canales privados requieren autorización.
- La suscripción y publicación de mensajes tendrá controles separados.
- La base de datos validará todas las operaciones importantes.

Las políticas de RLS sobre las tablas de negocio y las políticas de RLS sobre `realtime.messages` son responsabilidades diferentes y deben implementarse y probarse por separado.

No se expondrán claves secretas en el navegador.

---

# 14. Requisitos técnicos no funcionales

## Rendimiento

- Evitar suscripciones innecesarias.
- Separar los canales por contexto operativo.
- Evitar transmitir registros completos cuando solo sea necesario comunicar un identificador.
- Evitar usar Presence para eventos de alta frecuencia.
- Evitar actualizaciones excesivas de interfaces.

## Consistencia

- PostgreSQL será la fuente de verdad.
- Las operaciones críticas se ejecutarán en el servidor o en funciones transaccionales.
- Los mensajes Realtime no reemplazarán el almacenamiento persistente.
- Los clientes recuperarán datos después de una desconexión.

## Observabilidad

- Mostrar los acontecimientos realmente recibidos.
- Identificar el canal y el tipo de evento.
- Permitir inspeccionar los payloads.
- Registrar errores de suscripción y conexión.
- Distinguir los datos reales de las explicaciones simuladas de procesos internos.

## Experiencia visual

El aspecto visual debe ser fundamental para el propósito educativo.

La aplicación debe representar de forma comprensible las conexiones, los acontecimientos, los participantes, los canales y las rutas de datos.

Las animaciones deben comunicar procesos y relaciones, no ser decoración gratuita.

---

# 15. Tecnologías propuestas

| Herramienta | Responsabilidad |
|---|---|
| React | Interfaz de usuario |
| TypeScript | Modelo de datos y lógica |
| Vite | Entorno de desarrollo |
| Supabase JS | Comunicación con Supabase |
| PostgreSQL | Persistencia |
| Supabase Auth | Identidad y autenticación |
| Supabase Realtime | Comunicación en vivo |
| React Flow | Diagramas interactivos |
| CSS | Sistema visual y animaciones |

El motor visual del explorador y la aplicación empresarial deberán estar desacoplados para permitir que el primero pueda inspeccionar el comportamiento de la segunda.

---

# 16. Plan de implementación

## Fase 1. Estructura conceptual y visual

- Definir identidad visual.
- Crear mapa de navegación.
- Crear estructura de pantallas.
- Diseñar Topology Canvas.
- Diseñar Inspector.
- Diseñar Event Stream.
- Diseñar interfaces de cliente y administrador.

**Entregable:** prototipo visual navegable.

## Fase 2. Modelo de negocio

- Configurar Supabase.
- Crear las tablas.
- Crear relaciones.
- Crear usuarios de prueba.
- Implementar roles.
- Implementar RLS.
- Crear actividades y programaciones.

**Entregable:** aplicación empresarial básica con persistencia.

## Fase 3. Primer flujo Realtime

- Cliente crea un pedido.
- PostgreSQL registra el pedido.
- Supabase Realtime distribuye el acontecimiento.
- Cocina recibe el pedido.
- Administrador recibe el pedido.
- Cliente puede observar su estado.

**Entregable:** primera operación completamente funcional en tiempo real.

## Fase 4. Canales y estados

- Programaciones.
- Actividades.
- Menús.
- Disponibilidad.
- Pedidos.
- Cocina.
- Presence del personal.

**Entregable:** sistema multiusuario operativo.

## Fase 5. Explorador de arquitectura

- Inspección de conexiones.
- Visualización de canales.
- Registro de eventos.
- Inspección de payloads.
- Relación entre interfaz y base de datos.
- Comparación de estrategias de comunicación.

**Entregable:** explorador educativo conectado al sistema real.

## Fase 6. Casos avanzados

- Concurrencia.
- Recuperación.
- Seguridad.
- Karaoke.
- Concursos.
- Rendimiento.
- Arquitectura interna de Supabase Realtime.

**Entregable:** laboratorio avanzado de comunicación en tiempo real.

---

# 17. Criterios de aceptación del primer prototipo

El primer prototipo se considerará satisfactorio cuando:

1. El administrador pueda crear una actividad.
2. El establecimiento pueda mantener varias actividades simultáneas en espacios compatibles.
3. El cliente pueda consultar una actividad publicada.
4. El cliente pueda consultar el menú.
5. El cliente pueda crear un pedido.
6. La cocina reciba el pedido sin actualizar manualmente la página.
7. El administrador observe el mismo acontecimiento.
8. El cliente pueda seguir el estado del pedido.
9. El explorador registre los eventos recibidos.
10. Se pueda relacionar visualmente cada acontecimiento con su canal y su origen.

---

# 18. Referencias técnicas

Documentación oficial de Supabase:

- Realtime: https://supabase.com/docs/guides/realtime
- Broadcast: https://supabase.com/docs/guides/realtime/broadcast
- Presence: https://supabase.com/docs/guides/realtime/presence
- Postgres Changes: https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- Authorization: https://supabase.com/docs/guides/realtime/authorization
- Architecture: https://supabase.com/docs/guides/realtime/architecture

---

# 19. Decisiones pendientes para versiones posteriores

Estos puntos no bloquean el primer prototipo:

- Si los pedidos serán exclusivamente por mesa o también para recoger.
- Si las actividades privadas tendrán menús propios.
- Si habrá pagos en línea.
- Si los clientes podrán realizar pedidos sin crear una cuenta tradicional.
- Si habrá inventario y control de existencias.
- Si los concursos tendrán votaciones públicas.
- Si las actividades tendrán entradas o reservas.
- Si se incorporará una pantalla pública de programación en el establecimiento.

Estas decisiones deberán incorporarse cuando el correspondiente módulo entre en desarrollo.