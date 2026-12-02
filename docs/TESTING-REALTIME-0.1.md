# Prueba manual — VenueLive Broadcast 0.1

## Objetivo

Verificar Broadcast cliente → Supabase Realtime → cliente con dos sesiones de navegador independientes. Esta prueba usa datos sintéticos y un topic público de laboratorio. No utilizar datos personales ni pedidos de clientes.

## Preparación

1. Clona `https://github.com/ratamandril/venue.git`.
2. En la raíz, crea `config.js` a partir de `config.example.js`. El ejemplo ya contiene la URL y la publishable key del proyecto VenueLive.
3. Inicia un servidor estático desde la raíz:
   ```powershell
   py -m http.server 4173
   ```
4. Abre `http://localhost:4173` en dos navegadores independientes (por ejemplo, Chrome y Edge, o una ventana normal y otra de incógnito).

No abras el archivo HTML con `file://`: usa el servidor local para que los módulos ES funcionen de manera consistente.

## Prueba A — Suscripción

En ambos navegadores:

- Abre VenueLive.
- Comprueba que el indicador superior muestre **Realtime conectado**.
- Abre Realtime Explorer y confirma que el estado no indique «Simulación local».

**Resultado esperado:** ambos clientes se suscriben al topic `venue:learning:orders`.

## Prueba B — Publicación y entrega

En el navegador A:

1. Entra en Operations.
2. Pulsa «Simular pedido QR».
3. Abre Event Stream.
4. Selecciona el evento `order.created`.

**Resultado esperado en A:** el inspector debe mostrar `confirmation: "server_acknowledged"`. Esto significa que el servidor Realtime confirmó la recepción del mensaje enviado.

En el navegador B:

1. Abre Event Stream.
2. Comprueba que aparezca `order.created`.
3. Abre Cocina.

**Resultado esperado en B:** el inspector debe mostrar `confirmation: "callback_received_by_this_client"` y el pedido debe aparecer en Pendientes.

La confirmación del servidor en A y el callback recibido en B son evidencias distintas. Para declarar esta prueba satisfactoria deben observarse ambas.

## Prueba C — Comunicación inversa

En el navegador B, pulsa «Aceptar pedido» sobre el pedido recibido.

**Resultado esperado en B:** el evento `order.status_changed` muestra `server_acknowledged`.

En el navegador A:

- Debe llegar el callback `order.status_changed`.
- El pedido debe cambiar a «En preparación» sin recargar la página.

Repite con «Marcar listo» y verifica la propagación inversa.

## Prueba D — Naturaleza efímera

Recarga uno de los navegadores.

**Resultado esperado:** los pedidos y el Event Stream desaparecen porque este hito transmite mensajes Broadcast sintéticos y mantiene el estado solo en memoria. No hay persistencia en PostgreSQL todavía.

Esto es un resultado deliberado, no un fallo.

## Qué registrar si falla

Anota:

- Navegador y versión.
- Estado que muestra el indicador de conexión.
- Mensaje exacto de la consola del navegador.
- Si el emisor muestra ACK o error.
- Si el receptor registra el callback.
- Si aparece `CHANNEL_ERROR`, `TIMED_OUT` o `CLOSED`.

No compartas claves secretas ni tokens. La publishable key no es una credencial de usuario.

## Diagnóstico breve

- **«Modo local»**: el navegador no cargó `config.js`; comprueba que existe junto a `index.html` y que la ruta del servidor es la raíz del proyecto.
- **«Conectando» permanente o error**: revisa la consola y el estado de Realtime en el dashboard.
- **Suscripción rechazada**: el hito usa un canal público; revisa si la configuración del proyecto permite acceso público a canales.
- **El emisor tiene ACK pero el receptor no muestra callback**: la recepción no está demostrada. Comprueba que el segundo navegador está suscrito al mismo topic y que ambos cargaron la misma versión del proyecto.

## Criterio de aceptación

- [ ] Dos navegadores muestran «Realtime conectado».
- [ ] A publica `order.created` y obtiene ACK del servidor.
- [ ] B recibe `order.created` en un callback.
- [ ] El pedido aparece en Cocina de B.
- [ ] B publica `order.status_changed` y obtiene ACK.
- [ ] A recibe el cambio y actualiza su pedido.
- [ ] La recarga elimina el estado efímero, como se espera.
