// Guardado de contactos y citas. Lo usan el formulario y el asistente.
window.OrtoContactos = (function () {
  var cfg = window.ORTOBALANCE;
  var url = new URLSearchParams(location.search);
  var SEDES = { miraflores: 'Miraflores', surco: 'Surco', cualquiera: 'Miraflores o Surco' };

  function celular(v) {
    var n = v.replace(/\D/g, '').replace(/^(00)?51(?=9\d{8}$)/, '');
    return /^9\d{8}$/.test(n) ? n : null;
  }

  // Completa lo que escribió la persona con los campos que espera el sistema
  function preparar(p) {
    return {
      nombre: p.nombre.trim(),
      telefono: '+51' + celular(p.telefono),
      edad_nino: p.edad === null ? null : Number(p.edad),
      consultorio: p.consultorio,
      servicio: p.edad === null ? 'ortodoncia_estetica' : 'ortopedia',
      consentimiento: true,
      consentimiento_version: cfg.versionPolitica,
      consentimiento_en: new Date().toISOString(),
      pagina: location.origin + location.pathname,
      utm_source: url.get('utm_source') || '',
      utm_medium: url.get('utm_medium') || '',
      utm_campaign: url.get('utm_campaign') || '',
      website: p.website || ''
    };
  }

  function pedir(destino, cabeceras, cuerpo) {
    var corte = new AbortController();
    var reloj = setTimeout(function () { corte.abort(); }, 15000);
    return fetch(destino, { method: 'POST', headers: cabeceras, body: JSON.stringify(cuerpo), signal: corte.signal })
      .then(function (r) { return r.ok ? r.json() : {}; })
      .catch(function () { return {}; })
      .then(function (r) { clearTimeout(reloj); return r || {}; });
  }

  function rpc(funcion, p, verificacion) {
    return pedir(cfg.entradaUrl.replace(/\/$/, '') + '/' + funcion,
      { 'Content-Type': 'application/json' }, { p: p, verificacion: verificacion });
  }

  // Verificación de Cloudflare: casi siempre es invisible. Se descarga recién al enviar.
  var turnstileListo;
  function cargarTurnstile() {
    turnstileListo = turnstileListo || new Promise(function (listo, falla) {
      var s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.onload = listo;
      s.onerror = function () { turnstileListo = null; s.remove(); falla(); };
      document.head.appendChild(s);
    });
    return turnstileListo;
  }

  // Cada verificación sirve para un solo envío. Sin respuesta en 60 segundos, sigue sin ella y la salida es WhatsApp
  function verificar() {
    return cargarTurnstile().then(function () {
      return new Promise(function (listo) {
        var caja = document.createElement('div');
        caja.className = 'verificacion';
        document.body.appendChild(caja);
        var id, reloj = setTimeout(function () { cerrar(''); }, 60000);
        function cerrar(v) {
          clearTimeout(reloj);
          setTimeout(function () { if (id) turnstile.remove(id); caja.remove(); });
          listo(v);
        }
        id = turnstile.render(caja, {
          sitekey: cfg.turnstileClave, appearance: 'interaction-only', language: 'es',
          callback: cerrar, 'error-callback': function () { cerrar(''); return true; }
        });
      });
    }).catch(function () { return ''; });
  }

  function enviar(funcion, p) {
    return verificar().then(function (v) { return v ? rpc(funcion, p, v) : {}; });
  }

  // Resuelve con true solo si el servidor confirma el guardado
  function guardar(d) {
    if (cfg.entradaUrl) return enviar('registrar_contacto', d).then(function (r) { return r.ok === true; });
    if (d.website) return Promise.resolve(false);
    // Hoja de Google actual: conserva los nombres de columna que ya usa
    return pedir(cfg.appsScriptUrl, { 'Content-Type': 'text/plain;charset=utf-8' }, {
      padre: d.nombre, nino: '', edad: d.edad_nino === null ? 'Adulto' : d.edad_nino + ' años', tel: d.telefono,
      sede: SEDES[d.consultorio], previo: '',
      motivo: 'Autorizó el uso de datos (política ' + d.consentimiento_version + ')',
      fuente: 'Web OrtoBalance' + (d.utm_source ? ' / ' + d.utm_source : '')
    }).then(function (r) {
      return r.ok === true || /^(ok|success)$/i.test(r.result || r.status || '');
    });
  }

  // Horarios libres. Lista vacía si el sistema aún no está conectado o no responde
  function horarios(consultorio) {
    if (!cfg.entradaUrl) return Promise.resolve([]);
    return rpc('horarios_disponibles', { consultorio: consultorio, dias: 21 })
      .then(function (r) { return r.ok === true && r.horarios || []; });
  }

  // Resuelve con 'apartado', 'ocupado', 'limite' o 'error'
  function solicitarCita(d, horarioId) {
    return enviar('solicitar_cita', Object.assign({ horario_id: horarioId }, d))
      .then(function (r) { return r.ok === true ? 'apartado' : r.motivo || 'error'; });
  }

  function whatsapp(texto) {
    return 'https://wa.me/' + cfg.whatsapp + '?text=' + encodeURIComponent(texto);
  }

  function mensaje(d, extra) {
    return 'Hola, OrtoBalance. Soy ' + d.nombre + ' y quiero pedir una evaluación ' +
      (d.edad_nino === null ? 'para mí' : 'para mi hijo o hija de ' + d.edad_nino + (d.edad_nino === 1 ? ' año' : ' años')) +
      ' en ' + SEDES[d.consultorio] + '.' + (extra ? ' ' + extra : '');
  }

  function medir() {
    if (typeof gtag === 'function') gtag('event', 'generate_lead');
    if (typeof fbq === 'function') fbq('track', 'Lead');
  }

  return {
    SEDES: SEDES, celular: celular, preparar: preparar, guardar: guardar, horarios: horarios,
    solicitarCita: solicitarCita, whatsapp: whatsapp, mensaje: mensaje, medir: medir
  };
})();
