// Arco dental superior según la edad. Medidas en milímetros y edades promedio de erupción.
(function () {
  var svg = document.getElementById('arco');
  if (!svg) return;

  // Del centro hacia atrás: [ancho, fondo] permanente, [ancho, fondo] de leche, edad en que sale el permanente
  var PIEZAS = [
    { p: [8.5, 7], l: [6.5, 5.2], edad: 7 },
    { p: [6.6, 6.2], l: [5.2, 5], edad: 8 },
    { p: [7.6, 8], l: [7, 6.8], edad: 11 },
    { p: [7, 9.2], l: [7.2, 8.6], edad: 10, muela: true },
    { p: [6.8, 9.2], l: [8.8, 9.8], edad: 11, muela: true },
    { p: [10.2, 11], edad: 6, muela: true },
    { p: [9.8, 11], edad: 12, muela: true }
  ];

  var NOTAS = {
    4: 'Solo tiene dientes de leche. Una mordida cruzada ya puede verse a esta edad, y conviene revisarla aunque esos dientes se vayan a caer.',
    6: 'Sale la primera muela permanente, detrás de las de leche. No reemplaza a ningún diente, por eso muchas familias no la notan.',
    7: 'Cambian los dientes del centro. La Asociación Americana de Ortodoncistas recomienda una primera revisión a más tardar a esta edad.',
    8: 'Cambian los dientes de al lado. Con dientes de leche y permanentes juntos ya se aprecia si falta espacio o si muerde al revés.',
    9: 'El recambio hace una pausa. Es un buen momento para revisar el ancho del paladar antes de que salgan los colmillos.',
    10: 'Empiezan a salir las premolares, que reemplazan a las muelas de leche. Quedan pocos dientes de leche por cambiar.',
    11: 'Salen los colmillos. Son de los últimos en llegar y, si no hay espacio, pueden quedar fuera de su lugar.',
    12: 'Sale la segunda muela y casi todos los dientes ya son permanentes. Muchos niños entran en el estirón, una etapa que interesa cuando la mandíbula está atrás.',
    13: 'La dentadura permanente está completa, salvo las muelas del juicio. Todavía puede haber crecimiento, y Denisse revisa si corresponde ortopedia, ortodoncia o ambas.'
  };

  var NS = 'http://www.w3.org/2000/svg';
  var capa = document.getElementById('dientes');
  var rango = document.getElementById('edad-arco');
  var dibujados = {};

  function nota(edad) {
    while (!NOTAS[edad]) edad--;
    return NOTAS[edad];
  }

  function corona(w, f, muela) {
    // Rectángulo muy redondeado, centrado en 0,0
    var x = w / 2 - 0.25, y = f / 2, k = muela ? 0.62 : 0.78;
    return 'M0 ' + -y + 'C' + x * k + ' ' + -y + ' ' + x + ' ' + -y * k + ' ' + x + ' 0' +
      'C' + x + ' ' + y * k + ' ' + x * k + ' ' + y + ' 0 ' + y +
      'C' + -x * k + ' ' + y + ' ' + -x + ' ' + y * k + ' ' + -x + ' 0' +
      'C' + -x + ' ' + -y * k + ' ' + -x * k + ' ' + -y + ' 0 ' + -y + 'Z';
  }

  function trazo(clase, d) {
    var p = document.createElementNS(NS, 'path');
    p.setAttribute('class', clase);
    p.setAttribute('d', d);
    return p;
  }

  function crear(clave, w, f, muela) {
    var ext = document.createElementNS(NS, 'g');
    var int = document.createElementNS(NS, 'g');
    int.appendChild(trazo('corona', corona(w, f, muela)));
    if (muela) int.appendChild(trazo('surco', 'M' + -w * 0.24 + ' 0H' + w * 0.24 + 'M0 ' + -f * 0.24 + 'V' + f * 0.24));
    ext.appendChild(int);
    capa.appendChild(ext);
    dibujados[clave] = ext;
    return ext;
  }

  var tres = null; // la versión 3D, cuando está lista

  function pintar(edad) {
    if (tres) { tres.poner(edad); textos(edad); return; }
    var avance = Math.min(1, (edad - 4) / 9);
    var a = 23 + 5 * avance, b = 33 + 9 * avance;
    var vistos = {};

    // Recorre el arco en pasos cortos para colocar cada diente por su ancho real
    function punto(largo) {
      var t = 0, s = 0, x = 0, y = 0, dt = 0.004;
      while (s < largo && t < 2.2) {
        t += dt;
        var nx = a * Math.sin(t), ny = b * (1 - Math.cos(t));
        if (t > Math.PI / 2) nx = a + (t - Math.PI / 2) * 0.6;
        s += Math.hypot(nx - x, ny - y);
        x = nx; y = ny;
      }
      var dx = t > Math.PI / 2 ? 0.6 : a * Math.cos(t);
      return { x: x, y: y, g: Math.atan2(b * Math.sin(t), dx) * 180 / Math.PI };
    }

    var s = 0;
    PIEZAS.forEach(function (d, i) {
      var perm = edad >= d.edad;
      if (!perm && !d.l) return;
      var m = perm ? d.p : d.l;
      var c = punto(s + m[0] / 2);
      s += m[0];
      [1, -1].forEach(function (lado) {
        var clave = (perm ? 'p' : 'l') + i + lado;
        var g = dibujados[clave] || crear(clave, m[0], m[1], d.muela);
        vistos[clave] = true;
        g.setAttribute('class', 'diente' + (perm ? ' permanente' : '') + (edad === d.edad ? ' nuevo' : ''));
        g.style.transform = 'translate(' + (lado * c.x).toFixed(2) + 'px,' + c.y.toFixed(2) + 'px) rotate(' + (lado * c.g).toFixed(1) + 'deg)';
      });
    });
    Object.keys(dibujados).forEach(function (k) {
      if (!vistos[k]) { dibujados[k].remove(); delete dibujados[k]; }
    });

    var fin = punto(s);
    document.getElementById('paladar').setAttribute('d',
      'M' + -fin.x + ' ' + fin.y + 'C' + -a * 1.02 + ' ' + b * 0.2 + ' ' + -a * 0.55 + ' 1 0 1C' + a * 0.55 + ' 1 ' + a * 1.02 + ' ' + b * 0.2 + ' ' + fin.x + ' ' + fin.y + 'Z');
    var centro = fin.y * 0.66;
    var lectura = document.getElementById('lectura');
    document.getElementById('sutura').setAttribute('d', 'M0 6V' + (centro - 4.5));
    lectura.style.top = (centro + 5) / 52 * 100 + '%'; // 5 y 52 salen del viewBox del dibujo
    textos(edad);
  }

  function textos(edad, sinNota) {
    document.getElementById('lectura').textContent = edad + ' años';
    rango.setAttribute('aria-valuetext', edad + ' años');
    if (!sinNota) document.getElementById('nota-edad').textContent = nota(edad);
  }

  var tocado = false;
  rango.addEventListener('input', function () { tocado = true; pintar(+rango.value); });
  document.getElementById('pedir-edad').addEventListener('click', function () {
    var campo = document.getElementById('edad');
    if (campo) campo.value = rango.value;
  });
  pintar(+rango.value);

  // El dibujo plano se ve de inmediato. El 3D llega después, sin frenar la carga de la página.
  function subirA3D() {
    var figura = svg.closest('figure'), lectura = document.getElementById('lectura');
    var quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
    import('./portada3d.js').then(function (m) {
      tres = m.montar(figura, {
        piezas: PIEZAS, quieto: quieto,
        alPintar: function (p) { lectura.style.left = (p[0] * 100 - 50).toFixed(2) + '%'; lectura.style.top = (p[1] * 100).toFixed(2) + '%'; }
      });
      figura.classList.add('con-3d');
      if (quieto || tocado) return pintar(+rango.value);
      // Presentación: crece de los 4 años a la edad inicial, salvo que la persona mueva el control
      var fin = +rango.value, edad = 4;
      (function crecer() {
        if (tocado) return;
        rango.value = edad;
        tres.poner(edad); textos(edad, true);
        if (edad++ < fin) setTimeout(crecer, edad === 5 ? 900 : 650);
      })();
    }).catch(function () { tres = null; figura.classList.remove('con-3d'); });
  }
  var conexion = navigator.connection || {};
  if (window.WebGLRenderingContext && !conexion.saveData) {
    // Se arma al acercarse a la sección, para que la foto de la portada cargue sola
    if ('IntersectionObserver' in window) {
      var ojo = new IntersectionObserver(function (e) {
        if (e[e.length - 1].isIntersecting) { ojo.disconnect(); subirA3D(); }
      }, { rootMargin: '200px' });
      ojo.observe(svg);
    } else addEventListener('load', subirA3D);
  }
})();
