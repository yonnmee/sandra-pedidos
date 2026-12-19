# Sandra Empanadas · Página de pedidos

Página estática (HTML, CSS y JavaScript puro, sin dependencias ni compilación) para pedir empanadas en La Romana, RD. El pedido se envía por WhatsApp.

Responde siempre en español, con explicaciones cortas y sin tecnicismos.

## Reglas

- Todo el sitio vive en `pedir/`. No muevas ni crees archivos del sitio fuera de esa carpeta.
- Nombres de archivo siempre en minúsculas.
- **Redeploy automático.** Cuando la persona pide un cambio, pruébalo, súbelo a `main` y publícalo sin pedir confirmación. La página en vivo, https://cativias-sandra.vercel.app, se publica sola con cada cambio en `main` del repositorio `yonnmee/cativias-sandra`, no de este. Sube solo lo que se pidió y comprueba después la página en vivo.
- Este repositorio es `yonnmee/sandra-pedidos`. Sube los cambios de `pedir/` a los dos repositorios: si solo llegan a este, la página en vivo no se actualiza.
- No cambies precios, textos, horario ni teléfono si no te lo piden.
- En cambios de diseño, no toques la lógica de `pedir/app.js`.

## Archivos

- `pedir/index.html`: estructura, ventanas y textos.
- `pedir/styles.css`: diseño. Los colores y efectos están como variables en `:root`.
- `pedir/app.js`: productos, carrito, cuentas, administrador y mensaje de WhatsApp.

## Datos del negocio

- WhatsApp: `18098132962` (visible como 809-813-2962). Está en `NEGOCIO` de `app.js` y también escrito en `index.html`: si cambia, actualiza los dos.
- Horario: lunes a sábado de 8:00 a. m. a 6:00 p. m.; domingo de 8:00 a. m. a 3:00 p. m. Está en `NEGOCIO.horario` y en los textos del encabezado y del pie de `index.html`.
- Precios en RD$. Se cambian en `PRODUCTOS_POR_DEFECTO` de `app.js`.
- Los cambios del panel de administrador solo se guardan en ese navegador (`localStorage`); no cambian lo que ven los clientes. Un navegador con productos guardados desde el panel seguirá mostrando los suyos aunque cambie `app.js`.

## Diseño: Liquid Glass

Premium, minimalista, cálido, al estilo de una app de iPhone.

- Paleta (variables en `:root`): encabezado y pie `#B84327`, botones principales `#D94826` con texto `#FFFFFF`, acento verde `#2F6F4E` (abierto, WhatsApp, checks, precios), cerrado `#C94A38`, fondo `#FBF6EE`, tarjetas `#FFFFFF`, campos `#F4ECE1` con borde `#E2D5C3`, texto `#2B211B`, texto secundario `#6E5D52`.
- No uses los colores anteriores (oliva, mostaza, dorado).
- Cristal (desenfoque 20–24 px, saturación 150–170 %) en pestañas, barra inferior, ventanas y botones del encabezado. Encabezado de color liso; tarjetas blancas y campos crema.
- Bordes redondeados de 20–28 px y transiciones de 250–350 ms.
- Contraste mínimo de 4.5:1 en textos pequeños: texto blanco sobre el encabezado (nunca `#6E5D52` ahí) y texto oscuro sobre fondos claros. Excepción elegida por la persona: blanco sobre `#D94826` queda en 4.3:1; mantén ese texto en negrita.

## Antes de dar un cambio por terminado

- Revisa la página a 320, 375 y 1200 px de ancho: nada debe salirse ni cortarse.
- Comprueba que se pueda agregar un producto, abrir "Ver mi pedido" y que el enlace apunte a `wa.me/18098132962`. No envíes mensajes reales.
- Si algo no se pudo probar, dilo.
