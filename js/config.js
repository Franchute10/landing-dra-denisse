// Ajustes de la web. Es el único archivo que hay que tocar para cambiar dónde se guardan los contactos.
window.ORTOBALANCE = {
  whatsapp: '51902508768',

  // Sistema interno (Supabase). Con ambos valores puestos, el formulario guarda allí.
  // La clave es la pública ("publishable" o "anon"), nunca la de servicio.
  supabaseUrl: '',
  supabaseClave: '',

  // Hoja de Google actual. Solo se usa mientras supabaseUrl esté vacío.
  appsScriptUrl: 'https://script.google.com/macros/s/AKfycbzO4Z5S679vMAhKZ-LHd75E_hklR4dnCIL8M2BC-Dtr3TcE6Wbv3jyMtzEpBlIcRJr-Dw/exec',

  // Google Analytics, por ejemplo 'G-ABC123'. Vacío: no se mide ni se pregunta nada.
  analyticsId: '',

  // Debe coincidir con la versión que aparece en privacidad.html
  versionPolitica: '2026-12'
};
