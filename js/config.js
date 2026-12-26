// Ajustes de la web. Es el único archivo que hay que tocar para cambiar dónde se guardan los contactos.
window.ORTOBALANCE = {
  whatsapp: '51902508768',

  // Sistema interno. Con ambos valores puestos, la web guarda allí, pasando por el filtro contra robots.
  // entradaUrl: dirección del Worker "ortobalance-entrada". turnstileClave: la "site key", que es pública.
  // Al llenarlos, agrega entradaUrl a connect-src en la política de contenido de cada página (ver README).
  entradaUrl: '',
  turnstileClave: '',

  // Hoja de Google actual. Solo se usa mientras entradaUrl esté vacío.
  appsScriptUrl: 'https://script.google.com/macros/s/AKfycbzO4Z5S679vMAhKZ-LHd75E_hklR4dnCIL8M2BC-Dtr3TcE6Wbv3jyMtzEpBlIcRJr-Dw/exec',

  // Código de Google Analytics. Vacío: no se mide ni se pregunta nada.
  analyticsId: 'G-JYGC6TQ6R8',

  // Debe coincidir con la versión que aparece en privacidad.html
  versionPolitica: '2026-12'
};
