// Formulario de evaluación. Solo confirma cuando el contacto quedó guardado.
(function () {
  var C = window.OrtoContactos;
  var form = document.getElementById('form-evaluacion');
  if (!form) return;

  var campoEdad = document.getElementById('campo-edad');
  var resultado = document.getElementById('resultado');

  function paraNino() { return form.para.value === 'nino'; }
  function ajustar() { campoEdad.hidden = !paraNino(); }
  if (new URLSearchParams(location.search).get('para') === 'adulto') form.para.value = 'adulto';
  form.addEventListener('change', ajustar);
  ajustar();

  function error(id, texto) {
    var campo = document.getElementById(id), p = document.getElementById(id + '-error');
    p.textContent = texto || '';
    p.hidden = !texto;
    if (texto) campo.setAttribute('aria-invalid', 'true'); else campo.removeAttribute('aria-invalid');
    return texto ? campo : null;
  }

  function revisar() {
    var malos = [
      error('nombre', form.nombre.value.trim().length > 1 ? '' : 'Escribe tu nombre, con dos letras o más.'),
      error('telefono', C.celular(form.telefono.value) ? '' : 'Escribe un celular peruano de 9 dígitos que empiece con 9.'),
      error('edad', !paraNino() || form.edad.value ? '' : 'Elige la edad.'),
      error('sede', form.sede.value ? '' : 'Elige dónde prefieres la cita.'),
      error('consentimiento', form.consentimiento.checked ? '' : 'Necesitamos tu autorización para guardar tus datos y escribirte.')
    ].filter(Boolean);
    if (malos.length) malos[0].focus();
    return !malos.length;
  }

  function mostrar(guardado, d) {
    var numero = d.telefono.replace(/^\+51(\d{3})(\d{3})(\d{3})$/, '$1 $2 $3');
    document.getElementById('resultado-titulo').textContent = guardado ? 'Recibimos tu pedido' : 'Falta un paso: envíalo por WhatsApp';
    document.getElementById('resultado-texto').textContent = guardado
      ? 'Te escribiremos por WhatsApp al ' + numero + ' para acordar fecha y hora. Si prefieres adelantarte, escríbenos ahora.'
      : 'No pudimos confirmar que tu pedido se guardara. El mensaje ya está escrito con tus datos, solo tienes que enviarlo.';
    var a = document.getElementById('resultado-wa');
    a.href = C.whatsapp(C.mensaje(d));
    a.textContent = guardado ? 'Escribir por WhatsApp' : 'Enviar por WhatsApp';
    document.getElementById('corregir').hidden = guardado;
    form.hidden = true;
    resultado.hidden = false;
    resultado.focus();
    if (guardado) C.medir();
  }

  document.getElementById('corregir').addEventListener('click', function () {
    resultado.hidden = true;
    form.hidden = false;
    form.nombre.focus();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!revisar()) return;
    var boton = form.querySelector('button[type=submit]');
    var d = C.preparar({
      nombre: form.nombre.value, telefono: form.telefono.value, edad: paraNino() ? form.edad.value : null,
      consultorio: form.sede.value, website: form.website.value
    });
    boton.disabled = true;
    boton.textContent = 'Enviando tu pedido';
    C.guardar(d).then(function (ok) {
      boton.disabled = false;
      boton.textContent = 'Pedir evaluación';
      mostrar(ok, d);
    });
  });
})();
