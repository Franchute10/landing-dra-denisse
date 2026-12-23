// Pedido de evaluación. Solo se confirma cuando el servidor responde que el contacto quedó guardado.
(function () {
  var cfg = window.ORTOBALANCE;
  var form = document.getElementById('form-evaluacion');
  if (!form) return;

  var campoEdad = document.getElementById('campo-edad');
  var resultado = document.getElementById('resultado');
  var url = new URLSearchParams(location.search);

  function paraNino() { return form.para.value === 'nino'; }
  function ajustar() { campoEdad.hidden = !paraNino(); }
  if (url.get('para') === 'adulto') form.para.value = 'adulto';
  form.addEventListener('change', ajustar);
  ajustar();

  function celular(v) {
    var n = v.replace(/\D/g, '').replace(/^(00)?51(?=9\d{8}$)/, '');
    return /^9\d{8}$/.test(n) ? n : null;
  }

  function error(id, texto) {
    var campo = document.getElementById(id), p = document.getElementById(id + '-error');
    p.textContent = texto || '';
    p.hidden = !texto;
    if (texto) campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid');
    return texto ? campo : null;
  }

  function revisar() {
    var malos = [
      error('nombre', form.nombre.value.trim() ? '' : 'Escribe tu nombre.'),
      error('telefono', celular(form.telefono.value) ? '' : 'Escribe un celular peruano de 9 dígitos que empiece con 9.'),
      error('edad', !paraNino() || form.edad.value ? '' : 'Elige la edad.'),
      error('sede', form.sede.value ? '' : 'Elige dónde prefieres la cita.'),
      error('consentimiento', form.consentimiento.checked ? '' : 'Necesitamos tu autorización para guardar tus datos y escribirte.')
    ].filter(Boolean);
    if (malos.length) malos[0].focus();
    return !malos.length;
  }

  function datos() {
    return {
      nombre: form.nombre.value.trim(),
      telefono: '+51' + celular(form.telefono.value),
      edad_nino: paraNino() ? Number(form.edad.value) : null,
      consultorio: form.sede.value,
      servicio: paraNino() ? 'ortopedia' : 'ortodoncia_estetica',
      consentimiento: true,
      consentimiento_version: cfg.versionPolitica,
      consentimiento_en: new Date().toISOString(),
      pagina: location.origin + location.pathname,
      utm_source: url.get('utm_source') || '',
      utm_medium: url.get('utm_medium') || '',
      utm_campaign: url.get('utm_campaign') || '',
      website: form.website.value
    };
  }

  function pedir(destino, opciones) {
    var corte = new AbortController();
    var reloj = setTimeout(function () { corte.abort(); }, 15000);
    opciones.method = 'POST';
    opciones.signal = corte.signal;
    return fetch(destino, opciones).then(function (r) {
      return r.ok ? r.json() : {};
    }).finally(function () { clearTimeout(reloj); });
  }

  // Devuelve true solo si el servidor confirma el guardado
  function guardar(d) {
    if (cfg.supabaseUrl) {
      return pedir(cfg.supabaseUrl.replace(/\/$/, '') + '/rest/v1/rpc/registrar_contacto', {
        headers: { 'Content-Type': 'application/json', apikey: cfg.supabaseClave },
        body: JSON.stringify({ p: d })
      }).then(function (r) { return !!r && r.ok === true; });
    }
    if (d.website) return Promise.resolve(false);
    // Hoja de Google actual: conserva los nombres de columna que ya usa
    return pedir(cfg.appsScriptUrl, {
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        padre: d.nombre, nino: '', edad: d.edad_nino === null ? 'Adulto' : d.edad_nino + ' años', tel: d.telefono,
        sede: SEDES[d.consultorio], previo: '',
        motivo: 'Autorizó el uso de datos (política ' + d.consentimiento_version + ')',
        fuente: 'Web OrtoBalance' + (d.utm_source ? ' / ' + d.utm_source : '')
      })
    }).then(function (r) {
      return !!r && (r.ok === true || /^(ok|success)$/i.test(r.result || r.status || ''));
    });
  }

  var SEDES = { miraflores: 'Miraflores', surco: 'Surco', cualquiera: 'Miraflores o Surco' };

  function enlaceWhatsApp(d) {
    var quien = d.edad_nino !== null ? 'para mi hijo o hija de ' + d.edad_nino + ' años' : 'para mí';
    return 'https://wa.me/' + cfg.whatsapp + '?text=' + encodeURIComponent(
      'Hola, OrtoBalance. Soy ' + d.nombre + ' y quiero pedir una evaluación ' + quien + ' en ' + SEDES[d.consultorio] + '.');
  }

  function mostrar(guardado, d) {
    document.getElementById('resultado-titulo').textContent = guardado ? 'Recibimos tu pedido' : 'Falta un paso: envíalo por WhatsApp';
    document.getElementById('resultado-texto').textContent = guardado
      ? 'Te escribiremos por WhatsApp al ' + d.telefono.replace(/^\+51(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3') + ' para acordar fecha y hora. Si prefieres adelantarte, escríbenos ahora.'
      : 'No pudimos confirmar que tu pedido se guardara. El mensaje ya está escrito con tus datos, solo tienes que enviarlo.';
    var a = document.getElementById('resultado-wa');
    a.href = enlaceWhatsApp(d);
    a.textContent = guardado ? 'Escribir por WhatsApp' : 'Enviar por WhatsApp';
    document.getElementById('corregir').hidden = guardado;
    form.hidden = true;
    resultado.hidden = false;
    resultado.focus();
    if (guardado) {
      if (typeof gtag === 'function') gtag('event', 'generate_lead');
      if (typeof fbq === 'function') fbq('track', 'Lead');
    }
  }

  document.getElementById('corregir').addEventListener('click', function () {
    resultado.hidden = true;
    form.hidden = false;
    form.nombre.focus();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!revisar()) return;
    var boton = form.querySelector('button[type=submit]'), d = datos();
    boton.disabled = true;
    boton.textContent = 'Enviando tu pedido';
    guardar(d).catch(function () { return false; }).then(function (ok) {
      boton.disabled = false;
      boton.textContent = 'Pedir evaluación';
      mostrar(ok, d);
    });
  });
})();
