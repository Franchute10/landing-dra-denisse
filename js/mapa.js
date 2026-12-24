// Mapa de los consultorios con los colores de OrtoBalance (MapLibre + OpenFreeMap).
// La librería se descarga solo cuando la persona se acerca a esta parte de la página.
(function () {
  var caja = document.getElementById('mapa');
  if (!caja) return;

  var LUGARES = [
    { id: 'surco', nombre: 'Surco', punto: [-76.9900509, -12.1122126] },
    { id: 'miraflores', nombre: 'Miraflores', punto: [-77.0279154, -12.1209783] }
  ];

  function lineas(id, clases, color, ancho) {
    return {
      id: id, type: 'line', source: 'calles', 'source-layer': 'transportation',
      filter: ['match', ['get', 'class'], clases, true, false],
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: { 'line-color': color, 'line-width': ['interpolate', ['exponential', 1.5], ['zoom'], 10, ancho[0], 17, ancho[1]] }
    };
  }
  function area(id, capa, color, filtro) {
    var l = { id: id, type: 'fill', source: 'calles', 'source-layer': capa, paint: { 'fill-color': color } };
    if (filtro) l.filter = filtro;
    return l;
  }
  var nombre = ['coalesce', ['get', 'name:es'], ['get', 'name']];

  var ESTILO = {
    version: 8,
    glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    sources: { calles: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' } },
    layers: [
      { id: 'fondo', type: 'background', paint: { 'background-color': '#EEEAF8' } },
      area('verde', 'landcover', '#CFE6DC', ['match', ['get', 'class'], ['grass', 'wood'], true, false]),
      area('parques', 'park', '#CFE6DC'),
      area('agua', 'water', '#B9CBEB'),
      Object.assign(area('edificios', 'building', '#E2DBF3'), { minzoom: 15 }),
      lineas('calles-chicas', ['minor', 'service', 'tertiary'], '#FFFFFF', [0.3, 11]),
      lineas('avenidas', ['secondary', 'primary'], '#FFFFFF', [1.4, 18]),
      lineas('vias-rapidas', ['trunk', 'motorway'], '#C9BCE8', [2, 22]),
      {
        id: 'nombres-calles', type: 'symbol', source: 'calles', 'source-layer': 'transportation_name', minzoom: 13,
        layout: { 'symbol-placement': 'line', 'text-field': nombre, 'text-font': ['Noto Sans Regular'], 'text-size': 12 },
        paint: { 'text-color': '#5B4C86', 'text-halo-color': '#FFFFFF', 'text-halo-width': 1.5 }
      },
      {
        id: 'nombres-zonas', type: 'symbol', source: 'calles', 'source-layer': 'place', maxzoom: 15,
        filter: ['match', ['get', 'class'], ['city', 'town', 'suburb', 'village'], true, false],
        layout: { 'text-field': nombre, 'text-font': ['Noto Sans Bold'], 'text-size': 14, 'text-max-width': 8 },
        paint: { 'text-color': '#46307F', 'text-halo-color': '#EEEAF8', 'text-halo-width': 2 }
      }
    ]
  };

  function abrir() {
    var css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = 'vendor/maplibre/maplibre-gl.css';
    document.head.appendChild(css);

    import('../vendor/maplibre/maplibre-gl.mjs').then(function (ml) {
      caja.hidden = false;
      var limites = LUGARES.reduce(function (b, l) { return b.extend(l.punto); }, new ml.LngLatBounds());
      var mapa = new ml.Map({
        container: caja, style: ESTILO, bounds: limites, fitBoundsOptions: { padding: 90 },
        cooperativeGestures: true, attributionControl: { compact: false },
        locale: {
          'CooperativeGesturesHandler.WindowsHelpText': 'Usa Ctrl y la rueda para acercar el mapa',
          'CooperativeGesturesHandler.MacHelpText': 'Usa ⌘ y la rueda para acercar el mapa',
          'CooperativeGesturesHandler.MobileHelpText': 'Usa dos dedos para mover el mapa',
          'NavigationControl.ZoomIn': 'Acercar', 'NavigationControl.ZoomOut': 'Alejar', 'Map.Title': 'Mapa'
        }
      });
      mapa.addControl(new ml.NavigationControl({ showCompass: false }));

      // Si las calles no llegan a cargar, se oculta el mapa vacío
      var listo = false;
      mapa.once('load', function () { listo = true; });
      mapa.on('error', function (e) {
        if (listo || e.sourceId !== 'calles') return;
        caja.hidden = true;
        document.querySelectorAll('[data-lugar]').forEach(function (b) { b.hidden = true; });
      });
      var quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

      LUGARES.forEach(function (l) {
        function acercar() {
          mapa[quieto ? 'jumpTo' : 'flyTo']({ center: l.punto, zoom: 16 });
        }
        var pin = document.createElement('button');
        pin.type = 'button';
        pin.className = 'pin';
        pin.innerHTML = '<img src="img/marca.svg" alt="" width="30" height="30"><span></span>';
        pin.lastChild.textContent = l.nombre;
        pin.setAttribute('aria-label', 'Acercar el mapa a ' + l.nombre);
        pin.addEventListener('click', acercar);
        new ml.Marker({ element: pin, anchor: 'bottom-left' }).setLngLat(l.punto).addTo(mapa);

        var boton = document.querySelector('[data-lugar="' + l.id + '"]');
        boton.hidden = false;
        boton.addEventListener('click', acercar);
      });
    }).catch(function () { caja.hidden = true; });
  }

  // Sin mapa quedan las direcciones y sus enlaces, que funcionan igual
  var ojo = new IntersectionObserver(function (e) {
    if (e[0].isIntersecting) { ojo.disconnect(); abrir(); }
  }, { rootMargin: '500px' });
  ojo.observe(document.getElementById('consultorios'));
})();
