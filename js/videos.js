// Videos cortos de la portada. Para agregar uno, copia sus archivos en videos/<nombre>/ y suma una línea aquí.
// Solo se baja la portada; el video se descarga cuando la persona lo toca.
window.ORTO_VIDEOS = [
  { carpeta: 'que-es-ortopedia-funcional', titulo: 'Qué es la ortopedia funcional', texto: 'En qué se diferencia de la ortodoncia y qué tipos de aparatos usa.', segundos: 37, subtitulos: false, fecha: '2026-12-23' },
  { carpeta: 'por-que-revisar-temprano', titulo: 'Por qué revisar la mordida temprano', texto: 'Qué se puede ver a los 6 o 7 años, y por qué revisar no siempre es tratar.', segundos: 33, subtitulos: false, fecha: '2026-12-23' },
  { carpeta: 'no-es-solo-estetica', titulo: 'No es solo estética: importa cómo muerde', texto: 'Por qué unos dientes derechos también pueden necesitar una revisión de la mordida.', segundos: 39, subtitulos: false, fecha: '2026-12-23' }
];
(function () {
  var lista = document.getElementById('videos'), videos = window.ORTO_VIDEOS;
  if (!lista || !videos.length) return;

  videos.forEach(function (v) {
    var base = 'videos/' + v.carpeta + '/', li = document.createElement('li');
    var tiempo = v.segundos < 60 ? v.segundos + ' s' : Math.floor(v.segundos / 60) + ':' + ('0' + v.segundos % 60).slice(-2) + ' min';
    li.innerHTML = '<button class="video" type="button"><img alt="" width="540" height="960" decoding="async" loading="lazy"><span class="tocar"></span></button><h3></h3>';
    var boton = li.firstChild;
    boton.querySelector('img').src = base + 'portada.webp';
    boton.querySelector('.tocar').textContent = 'Ver, ' + tiempo;
    boton.setAttribute('aria-label', 'Ver el video: ' + v.titulo + ', ' + tiempo);
    li.querySelector('h3').textContent = v.titulo;
    boton.addEventListener('click', function () {
      lista.querySelectorAll('video').forEach(function (o) { o.pause(); });
      var caja = document.createElement('div'), video = document.createElement('video');
      caja.className = 'video';
      video.controls = true; video.playsInline = true; video.poster = base + 'portada.webp'; video.src = base + 'video.mp4';
      video.setAttribute('aria-label', v.titulo);
      if (v.subtitulos) video.innerHTML = '<track kind="captions" srclang="es" label="Español" default>';
      if (v.subtitulos) video.firstChild.src = base + 'subtitulos.vtt';
      caja.appendChild(video);
      boton.replaceWith(caja);
      video.focus();
      video.play().catch(function () {});
    });
    lista.appendChild(li);
  });
  lista.hidden = false;

  var datos = document.createElement('script'), raiz = document.querySelector('link[rel=canonical]').href;
  datos.type = 'application/ld+json';
  datos.textContent = JSON.stringify(videos.map(function (v) {
    var base = raiz + 'videos/' + v.carpeta + '/';
    return { '@context': 'https://schema.org', '@type': 'VideoObject', name: v.titulo, description: v.texto, thumbnailUrl: base + 'portada.webp', contentUrl: base + 'video.mp4', uploadDate: v.fecha, duration: 'PT' + v.segundos + 'S', inLanguage: 'es-PE' };
  }));
  document.head.appendChild(datos);
})();
