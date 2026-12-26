# Web de OrtoBalance

Web estática, sin compilación ni dependencias. Para verla en tu computadora: `python3 -m http.server` y abre `http://localhost:8000`.

| Archivo | Qué contiene |
| --- | --- |
| `index.html` | Página principal: ortopedia maxilar para niños y formulario |
| `ortodoncia-surco-miraflores.html`, `estetica-dental-lima.html` | Servicios para adolescentes y adultos |
| `mordida-cruzada-ninos.html`, `mordida-abierta-ninos.html`, `expansor-de-paladar-ninos.html` | Guías para papás y mamás, una por búsqueda |
| `404.html`, `robots.txt`, `sitemap.xml`, `site.webmanifest` | Página de error y archivos para buscadores y navegadores |
| `privacidad.html` | Política de privacidad |
| `js/config.js` | WhatsApp y dónde se guardan los contactos |
| `js/menu.js` | Menú del celular |
| `js/arco.js` | Dibujo de los dientes según la edad |
| `js/dientes3d.js` | Motor 3D propio (5 KB comprimido) y formas de los dientes |
| `js/portada3d.js`, `js/mordida3d.js` | Escenas 3D de la portada y de las cuatro señales |
| `js/movimiento.js` | Movimiento al bajar por la página |
| `js/videos.js` | Lista de videos cortos. Se agrega una línea por video |
| `js/contactos.js` | Guardado de contactos y pedidos de cita |
| `js/formulario.js` | Formulario de evaluación |
| `js/respuestas.js` | Lo que contesta el asistente. Se edita sin tocar código |
| `js/asistente.js` | Asistente automático: dudas generales y pedidos de cita |
| `js/mapa.js` | Mapa con los colores de la marca (MapLibre y OpenFreeMap, sin clave) |

## Dónde se guardan los contactos

Con `entradaUrl` y `turnstileClave` puestos en `js/config.js`, el formulario guarda en el sistema interno. Los pedidos pasan por el Worker `ortobalance-entrada`, que descarta robots con Cloudflare Turnstile y limita los envíos por visitante. Mientras estén vacíos, usa el Apps Script de Google Sheets y el asistente no muestra horarios: toma el pedido y sigue por WhatsApp.

La página dice "Recibimos tu pedido" solo si la respuesta es `{"ok": true}`. En el Apps Script también se acepta `{"result": "success"}`. Con cualquier otra respuesta, pide enviar los datos por WhatsApp. El Apps Script publicado ya responde así (probado el 2026-12-22, la fila llega a la pestaña `Leads`). Si se cambia, `doPost` debe seguir terminando así:

```js
return ContentService.createTextOutput(JSON.stringify({ ok: true }))
  .setMimeType(ContentService.MimeType.JSON);
```

## Seguridad

Cada página lleva una política de contenido (`Content-Security-Policy`) que solo permite cargar programas y enviar datos a los servicios que usa la web. Si se agrega un servicio nuevo, hay que sumar su dirección ahí en todas las páginas o el navegador lo bloqueará. Por eso no se puede poner código dentro del HTML: va en un archivo de `js/`.

Al conectar el sistema interno:

```sh
sed -i 's|connect-src .self.|& https://DIRECCION-DEL-WORKER|' *.html
```

Y sumar a `privacidad.html` que Cloudflare comprueba que quien envía el formulario no sea un robot.

## Asistente

Es automático y responde con textos fijos, sin inteligencia artificial, para que nunca invente un diagnóstico, un precio o un horario. Con el sistema interno conectado ofrece los horarios libres y los aparta "por confirmar".

## Movimiento y 3D

Primero se ve un dibujo plano y el 3D llega cuando la página ya cargó. Si el equipo no tiene WebGL, tiene activado el ahorro de datos o falla algo, queda el dibujo plano. Con "reducir movimiento" activado, los cambios son inmediatos.

## Posicionamiento en Google

Cada página responde a una sola búsqueda, para que no compitan entre sí. La frase va en el título, el encabezado y la dirección.

| Página | Búsqueda |
| --- | --- |
| `index.html` | ortopedia maxilar en niños, Lima |
| `mordida-cruzada-ninos.html` | mordida cruzada niños |
| `mordida-abierta-ninos.html` | mordida abierta niños |
| `expansor-de-paladar-ninos.html` | expansor de paladar para niños |
| `ortodoncia-surco-miraflores.html` | ortodoncia en Surco, ortodoncia Miraflores |
| `estetica-dental-lima.html` | estética dental Lima, diseño de sonrisa |

Al agregar o quitar una página, actualiza `sitemap.xml` y el pie. Google solo lee `robots.txt` en la raíz de un dominio, así que el de este repo sirve recién con dominio propio. Mientras tanto, `sitemap.xml` se puede enviar desde Search Console.

## Al cambiar de dominio

```sh
sed -i 's|https://franchute10.github.io/landing-dra-denisse/|https://NUEVO-DOMINIO/|g' *.html sitemap.xml robots.txt
```

## Medición

Usa el código `G-…` de Google Analytics que está en `analyticsId`, dentro de `js/config.js`. Si se deja vacío, no mide ni pregunta nada. La web pregunta a cada visitante y solo carga Google si acepta. Cuenta visitas, aperturas del asistente (`abrir_asistente`), clics a WhatsApp (`clic_whatsapp`) y pedidos guardados (`generate_lead`), sin nombres, números ni textos.

Al publicar, registra también el sitio en Google Search Console y envía `sitemap.xml`.

## Antes de aceptar un cambio

1. Revísalo primero en un celular de 390 px, no en la computadora. Nada debe tapar un control.
2. Cada página dice con palabras literales qué se ofrece y en qué distritos.
3. Un solo botón principal por pantalla: "Pedir evaluación".
4. La medición sigue funcionando.
