# Web de OrtoBalance

Web estática, sin compilación ni dependencias. Para verla en tu computadora: `python3 -m http.server` y abre `http://localhost:8000`.

| Archivo | Qué contiene |
| --- | --- |
| `index.html` | Página principal: ortopedia maxilar para niños y formulario |
| `ortodoncia-y-estetica.html` | Servicios para adolescentes y adultos |
| `privacidad.html` | Política de privacidad |
| `js/config.js` | WhatsApp y dónde se guardan los contactos |
| `js/arco.js` | Dibujo de los dientes según la edad |
| `js/contactos.js` | Guardado de contactos y pedidos de cita |
| `js/formulario.js` | Formulario de evaluación |
| `js/respuestas.js` | Lo que contesta el asistente. Se edita sin tocar código |
| `js/asistente.js` | Asistente automático: dudas generales y pedidos de cita |
| `js/mapa.js` | Mapa con los colores de la marca (MapLibre y OpenFreeMap, sin clave) |

## Dónde se guardan los contactos

Con `supabaseUrl` y `supabaseClave` puestos en `js/config.js`, el formulario guarda en el sistema interno. Mientras estén vacíos, usa el Apps Script de Google Sheets y el asistente no muestra horarios: toma el pedido y sigue por WhatsApp.

La página dice "Recibimos tu pedido" solo si la respuesta es `{"ok": true}`. En el Apps Script también se acepta `{"result": "success"}`. Con cualquier otra respuesta, pide enviar los datos por WhatsApp. El Apps Script publicado ya responde así (probado el 2026-12-22, la fila llega a la pestaña `Leads`). Si se cambia, `doPost` debe seguir terminando así:

```js
return ContentService.createTextOutput(JSON.stringify({ ok: true }))
  .setMimeType(ContentService.MimeType.JSON);
```

## Asistente

Es automático y responde con textos fijos, sin inteligencia artificial, para que nunca invente un diagnóstico, un precio o un horario. Con el sistema interno conectado ofrece los horarios libres y los aparta "por confirmar".

## Al cambiar de dominio

Reemplaza `https://franchute10.github.io/landing-dra-denisse/` en los tres HTML (enlace canónico, imagen para compartir y datos estructurados).

## Medición

No hay ninguna activa. Si se añade Google Analytics o Meta Pixel, el formulario ya les avisa de cada contacto guardado. Antes hay que actualizar la sección Cookies de `privacidad.html` y pedir consentimiento.
