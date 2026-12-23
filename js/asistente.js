// Asistente automático: responde dudas generales con js/respuestas.js y toma pedidos de cita.
// No diagnostica y no guarda la conversación.
(function () {
  var C = window.OrtoContactos, TEMAS = window.ORTO_RESPUESTAS;
  var abrir = document.getElementById('abrir-chat');
  var panel = document.getElementById('chat');
  var lista = document.getElementById('chat-mensajes');
  var form = document.getElementById('chat-form');
  var texto = document.getElementById('chat-texto');
  var paso = null;   // función que recibe la siguiente respuesta escrita, o null si se espera una pregunta
  var cita = null;
  var iniciado = false;
  abrir.hidden = false;

  // En celular, el botón se aparta mientras se usa el control de edad o el formulario, para no taparlos
  if ('IntersectionObserver' in window) {
    var visibles = new Set();
    var observador = new IntersectionObserver(function (cambios) {
      cambios.forEach(function (c) { visibles[c.isIntersecting ? 'add' : 'delete'](c.target); });
      abrir.classList.toggle('apartado', visibles.size > 0);
    });
    document.querySelectorAll('.edades, #contacto').forEach(function (el) { observador.observe(el); });
  }

  function burbuja(quien, contenido) {
    var li = document.createElement('li');
    li.className = quien;
    li.textContent = contenido;
    lista.appendChild(li);
    lista.scrollTop = lista.scrollHeight;
    return li;
  }
  function bot(t) { return burbuja('bot', t); }

  // En pantallas táctiles no se enfoca el campo, para que el teclado no tape la conversación
  function enfocar() {
    (matchMedia('(pointer:coarse)').matches ? panel : texto).focus({ preventScroll: true });
  }

  function quitarOpciones() {
    lista.querySelectorAll('.chat-opciones').forEach(function (o) { o.remove(); });
  }

  // [texto, función] o [texto, 'https://...']
  function opciones(items) {
    quitarOpciones();
    var li = document.createElement('li');
    li.className = 'chat-opciones';
    items.forEach(function (it) {
      var el = document.createElement(typeof it[1] === 'string' ? 'a' : 'button');
      el.textContent = it[0];
      if (typeof it[1] === 'string') {
        el.href = it[1];
        el.target = '_blank';
        el.rel = 'noopener';
      } else {
        el.type = 'button';
        el.addEventListener('click', function () {
          quitarOpciones();
          burbuja('yo', it[0]);
          it[1]();
          enfocar();
        });
      }
      li.appendChild(el);
    });
    lista.appendChild(li);
    lista.scrollTop = lista.scrollHeight;
  }

  function linkWhatsApp(mensaje) {
    return ['Escribir por WhatsApp', C.whatsapp(mensaje || 'Hola, OrtoBalance. Tengo una consulta.')];
  }

  function menu() {
    opciones([['Pedir cita', empezarCita]].concat(
      TEMAS.filter(function (t) { return t.boton; }).map(function (t) {
        return [t.boton, function () { responder(t); }];
      })));
  }

  // Preguntas

  function normalizar(t) {
    return ' ' + t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  }

  function buscar(pregunta) {
    var p = normalizar(pregunta), mejor = null, puntos = 0;
    for (var i = 0; i < TEMAS.length; i++) {
      var n = TEMAS[i].claves.reduce(function (s, c) {
        return s + (p.indexOf(' ' + c) >= 0 ? (c.indexOf(' ') > 0 ? 2 : 1) : 0);
      }, 0);
      if (n && TEMAS[i].urgente) return TEMAS[i];
      if (n > puntos) { puntos = n; mejor = TEMAS[i]; }
    }
    return mejor;
  }

  function responder(tema) {
    if (!tema) {
      bot('Eso no lo puedo responder bien por aquí. Escríbelo por WhatsApp y te contesta una persona.');
      opciones([linkWhatsApp(), ['Pedir cita', empezarCita], ['Ver otras preguntas', menu]]);
      return;
    }
    if (tema.texto) bot(tema.texto);
    if (tema.accion === 'cita') return empezarCita();
    if (tema.accion === 'horarios') return verHorarios();
    if (tema.accion === 'menu') return menu();
    var o = [];
    if (tema.whatsapp) o.push(linkWhatsApp());
    if (!tema.urgente) o.push(['Pedir cita', empezarCita], ['Otra pregunta', menu]);
    opciones(o);
  }

  // Horarios y cita

  function fecha(iso) {
    var t = new Date(iso).toLocaleString('es-PE', {
      timeZone: 'America/Lima', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit', hour12: true
    });
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  function etiqueta(h) { return fecha(h.inicio) + ', ' + C.SEDES[h.consultorio]; }

  function verHorarios() {
    var espera = bot('Reviso los horarios libres.');
    C.horarios('cualquiera').then(function (hs) {
      if (!hs.length) {
        espera.textContent = 'Deja tu pedido y te escribimos por WhatsApp con las fechas libres.';
        return opciones([['Pedir cita', empezarCita], linkWhatsApp('Hola, OrtoBalance. ¿Qué horarios tienen libres?'), ['Otra pregunta', menu]]);
      }
      espera.textContent = 'Estos son los próximos horarios libres. Elige uno para pedirlo.';
      mostrarHorarios(hs, 0, function (h) { empezarCita(h); });
    });
  }

  function mostrarHorarios(hs, desde, elegir) {
    var o = hs.slice(desde, desde + 5).map(function (h) {
      return [etiqueta(h), function () { elegir(h); }];
    });
    if (hs.length > desde + 5) o.push(['Ver más horarios', function () { mostrarHorarios(hs, desde + 5, elegir); }]);
    o.push(['Ninguno me queda bien', function () { elegir(null); }]);
    opciones(o);
  }

  function preguntar(t, alResponder) { bot(t); paso = alResponder; }

  function empezarCita(horario) {
    cita = { horario: horario || null, consultorio: horario ? horario.consultorio : null };
    bot('¿Para quién es la cita?');
    opciones([['Mi hijo o hija', pedirEdad], ['Para mí', function () { cita.edad = null; pedirSede(); }]]);
  }

  function pedirEdad() {
    preguntar('¿Cuántos años tiene?', function (r) {
      var m = r.match(/\d+/), n = m ? Number(m[0]) : 0;
      if (n < 1 || n > 17) return bot('Escribe la edad en años, con un número del 1 al 17.');
      paso = null;
      cita.edad = n;
      pedirSede();
    });
  }

  function pedirSede() {
    if (cita.consultorio) return pedirNombre();
    bot('¿Dónde prefieres la cita?');
    opciones([['surco', 'Surco'], ['miraflores', 'Miraflores'], ['cualquiera', 'Cualquiera de los dos']].map(function (s) {
      return [s[1], function () { cita.consultorio = s[0]; pedirHorario(); }];
    }));
  }

  function pedirHorario() {
    C.horarios(cita.consultorio).then(function (hs) {
      if (!hs.length) return pedirNombre();
      bot('Elige un horario.');
      mostrarHorarios(hs, 0, function (h) {
        cita.horario = h;
        if (cita.datos) enviar(); else pedirNombre();
      });
    });
  }

  function pedirNombre() {
    preguntar('¿Cuál es tu nombre?', function (r) {
      if (r.length < 2) return bot('Escribe tu nombre, con dos letras o más.');
      cita.nombre = r.slice(0, 100);
      preguntar('¿A qué número de WhatsApp te escribimos?', function (r) {
        if (!C.celular(r)) return bot('Escribe un celular peruano de 9 dígitos que empiece con 9.');
        paso = null;
        cita.telefono = r;
        pedirPermiso();
      });
    });
  }

  function pedirPermiso() {
    var li = bot('Para coordinar la cita necesito guardar tu nombre, tu WhatsApp, el distrito' +
      (cita.edad === null ? '' : ' y la edad de tu hijo o hija') + '. ¿Eres mayor de edad y lo autorizas? ');
    var a = document.createElement('a');
    a.href = 'privacidad.html';
    a.target = '_blank';
    a.textContent = 'Política de privacidad';
    li.appendChild(a);
    opciones([['Sí, autorizo', function () { cita.datos = C.preparar(cita); enviar(); }], ['No, gracias', function () {
      cita = null;
      bot('De acuerdo, no guardé nada. Si prefieres, escríbenos por WhatsApp.');
      opciones([linkWhatsApp(), ['Otra pregunta', menu]]);
    }]]);
  }

  function terminar(mensaje, extra) {
    var link = linkWhatsApp(C.mensaje(cita.datos, extra));
    bot(mensaje);
    cita = null;
    opciones([link, ['Otra pregunta', menu]]);
  }

  function enviar() {
    var espera = bot('Enviando tu pedido.');
    if (cita.horario) cita.datos.consultorio = cita.horario.consultorio;
    var h = cita.horario, cuando = h ? 'Horario: ' + etiqueta(h) + '.' : '';
    if (!h) {
      // Si ya se intentó con un horario, el contacto quedó guardado y no se repite
      (cita.guardado ? Promise.resolve(true) : C.guardar(cita.datos)).then(function (ok) {
        espera.remove();
        if (ok) C.medir();
        terminar(ok ? 'Recibimos tu pedido. Te escribiremos por WhatsApp para acordar fecha y hora.'
          : 'No pude confirmar que tu pedido se guardara. Envíalo por WhatsApp, el mensaje ya está escrito.');
      });
      return;
    }
    C.solicitarCita(cita.datos, h.id).then(function (r) {
      espera.remove();
      if (r === 'apartado') {
        C.medir();
        return terminar('Horario solicitado: ' + etiqueta(h) + '. Todavía no está confirmado, te escribiremos por WhatsApp para confirmarlo.', cuando);
      }
      if (r === 'ocupado') {
        cita.guardado = true;
        cita.horario = null;
        bot('Ese horario se acaba de ocupar.');
        return C.horarios(cita.consultorio).then(function (hs) {
          if (!hs.length) return enviar();
          mostrarHorarios(hs, 0, function (n) { cita.horario = n; enviar(); });
        });
      }
      if (r === 'limite') return terminar('Ya tenemos tus datos, pero no puedo apartar otro horario por aquí. Escríbenos por WhatsApp y lo vemos.', cuando);
      terminar('No pude confirmar que tu pedido se guardara. Envíalo por WhatsApp, el mensaje ya está escrito.', cuando);
    });
  }

  // Ventana

  function mostrar(si) {
    panel.hidden = !si;
    abrir.hidden = si;
    abrir.setAttribute('aria-expanded', si);
    if (!si) return abrir.focus();
    if (!iniciado) {
      iniciado = true;
      bot('Hola, soy el asistente automático de OrtoBalance. Respondo dudas generales y te ayudo a pedir una cita. No reemplazo una consulta.');
      menu();
    }
    enfocar();
  }
  abrir.addEventListener('click', function () { mostrar(true); });
  document.getElementById('cerrar-chat').addEventListener('click', function () { mostrar(false); });
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') mostrar(false); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var t = texto.value.trim();
    if (!t) return;
    texto.value = '';
    burbuja('yo', t);
    var tema = buscar(t);
    // Una urgencia o un pedido de salir interrumpe la cita
    if (paso && !(tema && tema.urgente) && !/^ (cancelar|salir|menu) $/.test(normalizar(t))) return paso(t);
    if (paso) {
      paso = null;
      cita = null;
      if (!tema || !tema.urgente) { quitarOpciones(); bot('Listo, dejé el pedido. ¿Qué más necesitas?'); return menu(); }
    }
    quitarOpciones();
    responder(tema);
  });
})();
