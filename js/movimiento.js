// Movimiento de la página: las señales en 3D al bajar y el dibujo de hueso y dientes.
// Todo es un añadido. Sin JavaScript, sin 3D o con movimiento reducido, el contenido se ve completo.
(function () {
  var quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

  // Señales: la boca queda a la vista y cambia con la señal que se está leyendo
  var senales = document.getElementById('senales');
  var ahorro = (navigator.connection || {}).saveData;
  if (senales && window.WebGLRenderingContext && !ahorro) {
    var lista = senales.querySelector('ul'), casos = [].slice.call(lista.children);
    var caja = document.createElement('div');
    caja.className = 'boca';
    lista.before(caja);
    senales.classList.add('senales-3d');

    var cerca = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      cerca.disconnect();
      import('./mordida3d.js').then(function (m) {
        var mostrar = m.montar(caja, quieto), actual = -1;
        function elegir(i) {
          if (i === actual) return;
          actual = i;
          casos.forEach(function (c, n) { c.classList.toggle('actual', n === i); });
          mostrar(i, casos[i].querySelector('svg').getAttribute('aria-label'));
        }
        elegir(0);
        // La señal activa es la última cuyo inicio ya pasó la línea de lectura
        var pendiente = false;
        function revisar() {
          pendiente = false;
          var ancha = matchMedia('(min-width:901px)').matches;
          var linea = innerHeight * (ancha ? 0.55 : 0.78), n = 0;
          casos.forEach(function (c, i) { if (c.getBoundingClientRect().top < linea) n = i; });
          elegir(n);
        }
        addEventListener('scroll', function () { if (!pendiente) { pendiente = true; requestAnimationFrame(revisar); } }, { passive: true });
        revisar();
      }).catch(function () { caja.remove(); senales.classList.remove('senales-3d'); });
    }, { rootMargin: '600px' });
    cerca.observe(senales);
  }

  // Portada: botón para detener el aro, y los dientes acompañan un poco al puntero
  var escena = document.getElementById('escena');
  if (escena && !quieto) {
    var pausa = document.createElement('button');
    pausa.type = 'button';
    pausa.className = 'pausa';
    pausa.setAttribute('aria-label', 'Pausar la animación');
    pausa.addEventListener('click', function () {
      var detenida = escena.classList.toggle('en-pausa');
      pausa.setAttribute('aria-label', detenida ? 'Reanudar la animación' : 'Pausar la animación');
    });
    escena.append(pausa);
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      var portada = escena.closest('section');
      portada.addEventListener('pointermove', function (e) {
        if (escena.classList.contains('en-pausa')) return;
        escena.style.setProperty('--px', (e.clientX / innerWidth * 2 - 1).toFixed(2));
        escena.style.setProperty('--py', (e.clientY / innerHeight * 2 - 1).toFixed(2));
      });
    }
  }

  // Páginas de un solo tema: la misma boca, detenida en su caso
  document.querySelectorAll('[data-caso]').forEach(function (caja) {
    if (!window.WebGLRenderingContext || ahorro) return;
    addEventListener('load', function () {
      var plano = caja.querySelector('svg');
      import('./mordida3d.js').then(function (m) {
        m.montar(caja, quieto)(+caja.dataset.caso, plano.getAttribute('aria-label'));
        plano.remove();
      }).catch(function () {});
    });
  });

  // Listas que entran en fila. Solo se preparan las que aún no se ven, para que nada parpadee.
  if (!quieto && 'IntersectionObserver' in window) {
    var filas = new IntersectionObserver(function (e) {
      e.forEach(function (x) {
        if (!x.isIntersecting) return;
        x.target.classList.add('a-la-vista');
        filas.unobserve(x.target);
      });
    }, { rootMargin: '0px 0px -12% 0px' });
    document.querySelectorAll('.pasos, .funcion dl, .videos').forEach(function (f) {
      if (f.getBoundingClientRect().top < innerHeight) return;
      f.classList.add('en-fila');
      filas.observe(f);
    });
  }

  // Hueso y dientes: el dibujo se anima cuando entra en pantalla
  var dibujos = document.querySelectorAll('.comparar');
  if (dibujos.length && !quieto) {
    var ver = new IntersectionObserver(function (e) {
      e.forEach(function (x) { x.target.classList.toggle('antes', !x.isIntersecting); });
    }, { threshold: 0.6 });
    dibujos.forEach(function (d) { d.classList.add('antes'); ver.observe(d); });
  }
})();
