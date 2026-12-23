// Medición de visitas con Google Analytics. Solo actúa si js/config.js tiene analyticsId,
// y no descarga nada de Google hasta que la persona acepta.
(function () {
  var ID = (window.ORTOBALANCE || {}).analyticsId;
  if (!ID) return;
  var CLAVE = 'orto-medicion';

  function leer() { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } }
  function anotar(v) { try { localStorage.setItem(CLAVE, v); } catch (e) { /* sin almacenamiento se vuelve a preguntar */ } }

  function activar() {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(s);
  }

  // Solo se cuenta que ocurrió, nunca lo que la persona escribió
  document.addEventListener('click', function (e) {
    if (!window.gtag) return;
    var el = e.target.closest('a[href*="wa.me/"], #abrir-chat');
    if (el) gtag('event', el.id === 'abrir-chat' ? 'abrir_asistente' : 'clic_whatsapp');
  });

  function preguntar() {
    var aviso = document.createElement('section');
    aviso.className = 'aviso-medicion';
    aviso.setAttribute('aria-label', 'Medición de visitas');
    aviso.innerHTML = '<p>¿Nos permites contar tu visita con Google Analytics? Nos ayuda a mejorar la web. <a href="privacidad.html#cookies">Qué se mide</a></p>' +
      '<div><button type="button" class="boton contorno" data-v="no">No, gracias</button><button type="button" class="boton contorno" data-v="si">Sí, acepto</button></div>';
    aviso.addEventListener('click', function (e) {
      var v = e.target.dataset.v;
      if (!v) return;
      anotar(v);
      aviso.remove();
      document.body.classList.remove('con-aviso');
      if (v === 'si') activar();
    });
    document.body.appendChild(aviso);
    document.body.classList.add('con-aviso');
  }

  var cambiar = document.getElementById('cambiar-medicion');
  if (cambiar) {
    cambiar.hidden = false;
    cambiar.addEventListener('click', function () {
      try { localStorage.removeItem(CLAVE); } catch (e) { /* nada que borrar */ }
      document.cookie.split(';').forEach(function (c) {
        var n = c.split('=')[0].trim();
        if (n.indexOf('_ga') !== 0) return;
        ['', ';domain=' + location.hostname, ';domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
          document.cookie = n + '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/' + d;
        });
      });
      location.reload();
    });
  }

  if (leer() === 'si') activar();
  else if (leer() !== 'no') preguntar();
})();
