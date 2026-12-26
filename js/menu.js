// Cierra el menú del celular al elegir una sección
document.querySelectorAll('.menu a').forEach(function (a) {
  a.addEventListener('click', function () { a.closest('details').open = false; });
});
