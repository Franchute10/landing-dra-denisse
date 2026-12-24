// Respuestas del asistente. Para cambiar lo que contesta, edita solo este archivo.
// "claves": comienzos de palabra, sin tildes. Una clave con espacios busca la frase completa.
// Gana el tema con más claves encontradas; si empatan, el que está primero.
window.ORTO_RESPUESTAS = [
  {
    id: 'urgencia', urgente: true,
    claves: ['urgen', 'emergen', 'sangr', 'golpe', 'hincha', 'fiebre', 'accident', 'se rompio', 'se cayo', 'dolor fuerte', 'mucho dolor', 'no puede respirar'],
    texto: 'Esto no debe esperar una respuesta por chat. Si hay dificultad para respirar, hinchazón que crece en la cara o el cuello, o sangrado que no para, ve a emergencias o llama al SAMU, 106. Si es un golpe en un diente o un dolor fuerte, busca atención dental hoy mismo y escríbenos por WhatsApp.',
    whatsapp: true
  },
  {
    id: 'cambio', claves: ['cancel', 'reprogram', 'cambiar mi cita', 'cambiar la cita', 'mover mi cita', 'ya tengo cita', 'mi cita'],
    texto: 'Para cambiar o cancelar una cita, escríbenos por WhatsApp con tu nombre y la fecha que tenías.', whatsapp: true
  },
  {
    id: 'horarios', boton: 'Horarios',
    claves: ['horario', 'hora', 'atienden', 'abren', 'cierran', 'sabado', 'domingo', 'feriado', 'que dias', 'disponib'],
    texto: 'Denisse atiende solo con cita, en días y horas que cambian cada semana según el consultorio.', accion: 'horarios'
  },
  {
    id: 'ubicacion', boton: 'Dónde atienden',
    claves: ['donde', 'direccion', 'ubic', 'llegar', 'mapa', 'surco', 'miraflores', 'consultorio', 'sede', 'local', 'san borja'],
    texto: 'Atiende con cita previa en Surco, calle Monte Rosa 270, y en Miraflores, calle Alcanfores 142. Si vienes de San Borja, elige el que te quede mejor.'
  },
  {
    id: 'precio', claves: ['precio', 'costo', 'cuesta', 'cuanto cuesta', 'cuanto cobr', 'cuanto sale', 'cuanto vale', 'tarifa', 'pagar', 'pago', 'cuotas', 'tarjeta', 'seguro', 'yape', 'plin'],
    texto: 'El costo depende de lo que necesite cada paciente, así que se da después de la evaluación. Por WhatsApp te informan cuánto cuesta la evaluación y cómo puedes pagar.', whatsapp: true
  },
  {
    id: 'cita', claves: ['cita', 'una cita', 'pedir cita', 'sacar cita', 'agend', 'reserv', 'turno', 'evaluacion', 'consulta', 'quiero ir'], accion: 'cita'
  },
  {
    id: 'edad', boton: 'A qué edad llevarlo',
    claves: ['edad', 'que edad', 'cuando llevar', 'primera revision', 'primera vez', 'muy chiqui', 'muy pequen', 'muy grande', 'es tarde'],
    texto: 'Alrededor de los 6 o 7 años, cuando salen las primeras muelas permanentes. Si notas una mordida cruzada antes, no hace falta esperar. Si ya es mayor, igual se puede evaluar qué opciones tiene.'
  },
  {
    id: 'dolor', claves: ['duele', 'dolor', 'molest', 'incomod'],
    texto: 'Con los aparatos lo habitual es sentir presión o una molestia leve los primeros días. Si ya usa uno y tiene dolor fuerte, avísanos por WhatsApp para revisarlo.', whatsapp: true
  },
  {
    id: 'ortopedia', boton: 'Qué es la ortopedia maxilar',
    claves: ['ortopedia', 'ofm', 'maxilar', 'que es', 'diferencia', 'paladar', 'expansor', 'aparato', 'mandibula'],
    texto: 'La ortopedia funcional de los maxilares usa aparatos para orientar el crecimiento del paladar y de la mandíbula. La ortodoncia ordena los dientes. Algunos niños necesitan una, otros la otra, y otros ambas en momentos distintos.'
  },
  {
    id: 'mordida', claves: ['mordida', 'muerde', 'cruzada', 'salidos', 'no cierra', 'no junta', 'chuec', 'torcid', 'apina', 'desviad', 'diente'],
    texto: 'Por chat no se puede saber qué tiene ni si necesita tratamiento. En la evaluación, Denisse revisa la mordida, el recambio de dientes y el perfil, y te dice si conviene tratar, esperar o solo controlar.', accion: 'ofrecer'
  },
  {
    id: 'respira', claves: ['ronca', 'ronquid', 'respira', 'boca abierta', 'duerme', 'apnea'],
    texto: 'Roncar o respirar casi siempre por la boca puede tener varias causas. Conviene que lo vea el pediatra o el otorrino, y que en la evaluación dental se revise también el paladar y la mordida.', accion: 'ofrecer'
  },
  {
    id: 'cirugia', claves: ['cirugia', 'operar', 'operacion', 'evita', 'garanti', 'resultado', 'funciona'],
    texto: 'No se puede asegurar un resultado ni que se evite una cirugía. Tratar a tiempo puede corregir ciertos problemas de crecimiento, pero cada caso evoluciona distinto. En la evaluación te explican qué se puede esperar en el tuyo.'
  },
  {
    id: 'duracion', boton: 'Cuánto dura', claves: ['cuanto dura', 'cuanto tiempo', 'duracion', 'meses', 'demora', 'cada cuanto'],
    texto: 'Depende del problema, de la edad y de cuánto se use el aparato. Muchos tratamientos toman entre 12 y 18 meses en su fase activa. Después de la evaluación recibes un estimado.'
  },
  {
    id: 'brackets', claves: ['bracket', 'brackes', 'braket', 'frenillo', 'ortodoncia', 'alinead', 'invisalign', 'zafiro', 'adulto', 'para mi'],
    texto: 'Sí, Denisse también hace ortodoncia para adolescentes y adultos. Qué tipo de aparato conviene se decide en la evaluación.', accion: 'ofrecer'
  },
  {
    id: 'estetica', claves: ['estetica', 'blanque', 'carilla', 'color', 'manchas', 'sonrisa', 'resina'],
    texto: 'Denisse atiende estética dental. Primero revisa que las encías y la mordida estén bien, y luego te dice qué opciones tienes. Por WhatsApp puedes preguntar por un tratamiento en particular.', whatsapp: true
  },
  {
    id: 'doctora', boton: 'Quién es la doctora', claves: ['doctora', 'denisse', 'quien', 'experiencia', 'cop', 'colegiatura', 'estudio', 'certific'],
    texto: 'La Dra. Denisse Zagaceta es cirujano dentista, COP 23931, con más de 20 años de experiencia. Se dedica a la ortodoncia y la estética dental, y está certificada en ortopedia funcional de los maxilares.'
  },
  {
    id: 'datos', claves: ['mis datos', 'privacidad', 'borrar', 'eliminar'],
    texto: 'Lo que preguntas aquí no se guarda. Solo guardamos tus datos si pides una cita y lo autorizas. Para corregirlos o borrarlos, escríbenos por WhatsApp.', whatsapp: true
  },
  {
    id: 'persona', claves: ['persona', 'humano', 'asesor', 'alguien', 'llamar', 'telefono', 'whatsapp', 'numero'],
    texto: 'Claro. Escríbenos por WhatsApp al 902 508 768.', whatsapp: true
  },
  { id: 'gracias', claves: ['gracias', 'listo', 'chau', 'adios'], texto: 'De nada. Si necesitas algo más, aquí estoy.' },
  { id: 'saludo', claves: ['hola', 'buenas', 'buenos dias', 'buen dia'], texto: 'Hola. ¿En qué te ayudo?', accion: 'menu' }
];
