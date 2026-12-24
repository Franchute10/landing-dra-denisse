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
    var portada = escena.closest('section'), pausa = document.createElement('button');
    pausa.type = 'button';
    pausa.className = 'pausa';
    pausa.setAttribute('aria-label', 'Pausar la animación');
    pausa.addEventListener('click', function () {
      var detenida = portada.classList.toggle('en-pausa');
      pausa.setAttribute('aria-label', detenida ? 'Reanudar la animación' : 'Pausar la animación');
    });
    escena.append(pausa);
    if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
      portada.addEventListener('pointermove', function (e) {
        if (portada.classList.contains('en-pausa')) return;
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

  // Titulares: cada palabra sube desde su línea al aparecer
  if (!quieto && 'IntersectionObserver' in window) {
    var titulos = new IntersectionObserver(function (e) {
      e.forEach(function (x) {
        // Vuelve a esperar solo cuando salió por abajo, así se repite al volver a bajar
        if (!x.isIntersecting && x.boundingClientRect.top < innerHeight) return;
        x.target.classList.toggle('espera', !x.isIntersecting);
        x.target.classList.toggle('sube', x.isIntersecting);
      });
    }, { rootMargin: '0px 0px -14% 0px' });
    document.querySelectorAll('.seccion:not(#contenido) h2, .ventana h2').forEach(function (t) {
      if (t.getBoundingClientRect().top < innerHeight) return;
      var palabras = t.textContent.trim().split(/\s+/);
      t.textContent = '';
      palabras.forEach(function (w, n) {
        var caja = document.createElement('span'), dentro = document.createElement('span');
        caja.className = 'pal';
        dentro.style.setProperty('--n', n);
        dentro.textContent = w;
        caja.append(dentro);
        t.append(n ? ' ' : '', caja);
      });
      t.classList.add('espera');
      titulos.observe(t);
    });
  }

  // Avance: cada bloque recibe en --v cuánto se recorrió (0 a 1) y el CSS decide qué hacer con eso
  if (!quieto) {
    var alto = innerHeight, bloques = [];
    var entra = function (r) { return (alto - r.top) / (alto * 0.75); };
    var cruza = function (r) { return (alto - r.top) / (alto + r.height); };
    var medir = function (selector, propiedad, funcion) {
      document.querySelectorAll(selector).forEach(function (el) { bloques.push({ el: el, medir: funcion, prop: propiedad, v: -1 }); });
    };
    // --v: cuánto entró la sección. --c: cuánto cruzó la pantalla. --a: cuánto se abrió la foto.
    medir('main>.seccion:not(.portada), .que-es, .doctora', '--v', entra);
    medir('.marco, .videos', '--v', cruza);
    medir('.seccion:not(#contenido) h2, .banda', '--c', cruza);
    medir('.firma', '--v', function (r) { return (alto - r.top) / (r.height * 1.1); });
    document.querySelectorAll('.apertura').forEach(function (caja) {
      bloques.push({ el: caja.firstElementChild, caja: caja, prop: '--a', v: -1, medir: function (r) { return (alto * 0.45 - r.top) / (alto * 1.2); } });
    });

    // Párrafos que se encienden palabra por palabra. Los enlaces y demás etiquetas quedan enteros.
    var lecturas = [].map.call(document.querySelectorAll('.seccion:not(#contenido) .entrada, .doctora .par p, .caso p, .familias blockquote, .funcion dd, .pasos p'), function (p) {
      p.innerHTML = p.innerHTML.trim().split(/\s+/).map(function (w) { return '<span>' + w + '</span>'; }).join(' ');
      p.classList.add('lee');
      return { el: p, partes: [].slice.call(p.children), n: -1 };
    });

    var frase = document.getElementById('frase'), palabras = [], figuras = [];
    if (frase) {
      document.documentElement.classList.add('con-avance');
      palabras = [].slice.call(frase.querySelectorAll('.parte span'));
      figuras = [].slice.call(frase.querySelectorAll('figure'));
      figuras.forEach(function (f) { f.classList.add('antes'); });
    }
    var mitad = frase ? frase.querySelector('.parte').children.length : 0;

    var pendiente = false;
    var avanzar = function () {
      pendiente = false;
      // Primero se mide todo y después se escribe, para no forzar cálculos repetidos
      var medidas = bloques.map(function (b) { return (b.caja || b.el).getBoundingClientRect(); });
      var renglones = lecturas.map(function (l) { return l.el.getBoundingClientRect(); });
      var f = frase && frase.getBoundingClientRect();
      bloques.forEach(function (b, i) {
        var r = medidas[i];
        if (r.bottom < -alto || r.top > alto * 2) return;
        var v = Math.max(0, Math.min(1, b.medir(r))).toFixed(3);
        if (v !== b.v) b.el.style.setProperty(b.prop, b.v = v);
      });
      lecturas.forEach(function (l, i) {
        var r = renglones[i];
        if (r.bottom < -alto || r.top > alto * 2) return;
        var n = Math.round(Math.max(0, Math.min(1, (alto - r.top) / (alto * 0.2 + r.height))) * l.partes.length);
        if (n === l.n) return;
        l.n = n;
        l.partes.forEach(function (p, k) { p.classList.toggle('leida', k < n); });
      });
      if (f && f.top < alto && f.bottom > -alto) {
        var leidas = Math.round((alto * 0.35 - f.top) / (f.height - alto * 0.8) * palabras.length);
        palabras.forEach(function (p, i) { p.classList.toggle('leida', i < leidas); });
        figuras.forEach(function (g, i) {
          var suya = i ? leidas > mitad + 1 : leidas > 2;
          g.classList.toggle('antes', !suya);
          g.classList.toggle('turno', suya);
        });
      }
    };
    var pedir = function () { if (!pendiente) { pendiente = true; requestAnimationFrame(avanzar); } };
    addEventListener('scroll', pedir, { passive: true });
    addEventListener('resize', function () { alto = innerHeight; pedir(); });
    avanzar();
  }

  // Hueso y dientes: el dibujo se anima cuando entra en pantalla
  var dibujos = document.querySelectorAll('.lado .comparar');
  if (dibujos.length && !quieto) {
    var ver = new IntersectionObserver(function (e) {
      e.forEach(function (x) { x.target.classList.toggle('antes', !x.isIntersecting); });
    }, { threshold: 0.6 });
    dibujos.forEach(function (d) { d.classList.add('antes'); ver.observe(d); });
  }
})();
