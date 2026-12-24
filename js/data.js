/* ==========================================================================
   GIOIA: Course Explorer & Cartoline d'Italia Data
   Natural Rioplatense Spanish (voseo) paired with authentic Italian phrases.
   Zero em-dashes, zero spaced en-dashes, zero fabricated contact details.
   ========================================================================== */

export const MODALITIES = {
  online: {
    id: 'online',
    label: 'Online en vivo',
    detail: 'Clases por videollamada desde cualquier lugar, con material digital y espacio real para hablar.',
    rhythmHint: 'Dos encuentros semanales en vivo o grupo intensivo semanal.',
  },
  presencial: {
    id: 'presencial',
    label: 'Presencial',
    detail: 'Encuentros en grupos reducidos en Villa del Rosario, Córdoba, con cuaderno, charla cara a cara y material impreso.',
    rhythmHint: 'Cursada presencial en aula con acompañamiento cercano cada semana.',
  },
};

export const LEVELS = [
  { id: 'principiante', label: 'Principiante (A1-A2)', shortLabel: 'Principiante' },
  { id: 'intermedio', label: 'Intermedio (B1-B2)', shortLabel: 'Intermedio' },
  { id: 'conversacion', label: 'Conversación', shortLabel: 'Conversación' },
];

export const LEVEL_LABELS = {
  principiante: 'Principiante (A1-A2)',
  intermedio: 'Intermedio (B1-B2)',
  conversacion: 'Conversación',
  'no-seguro': 'No estoy seguro, prefiero que me orienten',
};

export const COURSES = {
  principiante: {
    id: 'principiante',
    title: 'Primeros pasos en italiano',
    summary:
      'Para empezar desde cero o retomar con bases claras. Aprendés a presentarte, pedir en un bar, ubicarte en una ciudad y entender la música del idioma desde la primera clase.',
    rhythm: 'Ritmo gradual, con práctica oral guiada y actividades cortas entre encuentros.',
    focus: 'Pronunciación, vocabulario cotidiano, estructuras esenciales y escenas reales de viaje.',
    note: 'Ideal si es tu primer cuaderno de italiano.',
    phrases: [
      { it: 'Piacere di conoscerti!', es: 'Un gusto conocerte.' },
      { it: 'Vorrei un caffè macchiato.', es: 'Quisiera un café cortado.' },
      { it: 'Dov’è la stazione?', es: '¿Dónde queda la estación?' },
    ],
  },
  intermedio: {
    id: 'intermedio',
    title: 'Ganar soltura y contexto',
    summary:
      'Para quienes ya manejan lo básico y quieren expresarse con más naturalidad. Trabajamos tiempos pasados, opiniones, lecturas breves y expresiones típicas de distintas regiones.',
    rhythm: 'Equilibrio entre conversación, comprensión auditiva y gramática aplicada a situaciones reales.',
    focus: 'Relatar experiencias, debatir ideas simples, leer noticias o cuentos y ampliar giros idiomáticos.',
    note: 'Donde el italiano empieza a sentirse propio.',
    phrases: [
      { it: 'Secondo me, hai ragione.', es: 'Para mí, tenés razón.' },
      { it: 'Non vedo l’ora di partire!', es: '¡No veo la hora de salir de viaje!' },
      { it: 'Che bella sorpresa.', es: 'Qué linda sorpresa.' },
    ],
  },
  conversacion: {
    id: 'conversacion',
    title: 'Hablar sin traducir en la cabeza',
    summary:
      'Un taller pensado para mantener activo el idioma charlando sobre cine, gastronomía, actualidad, música y anécdotas de viaje, con devoluciones puntuales para pulir fluidez.',
    rhythm: 'Encuentros dinámicos centrados en el diálogo libre y el intercambio cultural.',
    focus: 'Entonación, modismos cotidianos, escucha de acentos italianos y seguridad al hablar.',
    note: 'Traé ganas de charlar y un café cerca.',
    phrases: [
      { it: 'Dai, raccontami tutto!', es: '¡Dale, contame todo!' },
      { it: 'A dirla tutta...', es: 'A decir verdad...' },
      { it: 'Mettiamoci d’accordo.', es: 'Pongámonos de acuerdo.' },
    ],
  },
};

export const POSTCARDS = [
  {
    id: 'caffe',
    tabLabel: 'Il caffè',
    layout: 'photo',
    image: 'assets/cultura-espresso.png',
    imageWidth: 1152,
    imageHeight: 864,
    imageAlt:
      'Ilustración de una cafetera moka octagonal, una taza de espresso con rayas terracota, dos limones con hojas y un cuaderno kraft cerrado con lápiz sobre mesa de travertino',
    objectPosition: '50% 50%',
    phrase: 'Un caffè, per favore!',
    frontNote: 'En la barra, siempre de paso o sin apuro.',
    meaning: '¡Un café, por favor!',
    pronunciation: 'un ka-FÉ, per fa-VÓ-re',
    usage: 'Al entrar a un bar por la mañana o después del almuerzo.',
    context:
      'En Italia, decir "un caffè" significa pedir directamente un espresso. Si querés con leche más tarde, acordate: el cappuccino se suele tomar solo hasta media mañana.',
    example: 'Buongiorno! Un caffè al banco, grazie.',
  },
  {
    id: 'viaggio',
    tabLabel: 'In viaggio',
    layout: 'photo',
    image: 'assets/cartolina-viaggio.webp',
    imageWidth: 1024,
    imageHeight: 768,
    imageAlt:
      'Valija vintage de cuero marrón con esquineros de bronce, brújula abierta, cuaderno crema en blanco, anteojos de sol carey y ramita de olivo sobre un apoyo de piedra y lino rayado bajo luz cálida',
    objectPosition: '50% 50%',
    phrase: 'Da che parte si va?',
    frontNote: 'La mejor manera de conocer un barrio.',
    meaning: '¿Por qué lado se va?',
    pronunciation: 'da ke PÁR-te si va',
    usage: 'Cuando caminás sin mapa y querés pedir indicaciones con naturalidad.',
    context:
      'Preguntar el camino es una excusa perfecta para escuchar el ritmo local. En pueblos y ciudades, la gente suele sumar un consejo de dónde comer o qué plaza no perderte.',
    example: 'Scusi, per il centro, da che parte si va?',
  },
  {
    id: 'tavola',
    tabLabel: 'A tavola',
    layout: 'photo',
    image: 'assets/villa-tarde.png',
    imageWidth: 1024,
    imageHeight: 1024,
    imageAlt:
      'Ilustración de un patio soleado con mesa redonda de piedra, dos sillas de madera con asiento tejido, jarra de cerámica con rama de olivo, vasos, cítricos y cuadernos abiertos bajo olivos',
    objectPosition: '50% 62%',
    phrase: 'Si sta proprio bene qui!',
    frontNote: 'Sobremesa larga, como nos gusta también acá.',
    meaning: '¡Qué bien se está acá!',
    pronunciation: 'si sta PRÓ-prio BÉ-ne kuí',
    usage: 'En una cena larga, en un patio a la sombra o compartiendo una mesa.',
    context:
      'La palabra "proprio" intensifica el sentimiento con calidez. No describe solo el lugar: habla de ese clima de charla tranquila donde nadie mira el reloj.',
    example: 'Che pace in questo cortile, si sta proprio bene qui!',
  },
  {
    id: 'amici',
    tabLabel: 'Tra amici',
    layout: 'stamp',
    image: 'assets/stamp-italia.png',
    imageWidth: 864,
    imageHeight: 1152,
    imageAlt:
      'Estampilla ilustrada de un anfiteatro romano, una torre inclinada de terracota, cipreses y ramas de olivo bajo un sol dorado',
    objectPosition: '50% 50%',
    phrase: 'Ci sentiamo presto!',
    frontNote: 'Una promesa simple antes de despedirse.',
    meaning: '¡Nos hablamos pronto!',
    pronunciation: 'chi sen-TIÁ-mo PRÉS-to',
    usage: 'Al cerrar un encuentro, una llamada o una postal a alguien querido.',
    context:
      'En italiano cotidiano, "sentirsi" reemplaza muchas veces a "hablarse": literalmente significa "nos escuchamos" o "nos sentimos cerca". Muy parecido a nuestro "estamos hablando".',
    example: 'Grazie della chiacchierata, ci sentiamo presto!',
  },
];

export function getCourseView(modalityId, levelId) {
  const modality = MODALITIES[modalityId] || MODALITIES.online;
  const course = COURSES[levelId] || COURSES.principiante;
  return {
    modality,
    course,
    ctaLabel: 'Consultar por este grupo',
  };
}

export function getPostcardById(id) {
  return POSTCARDS.find((card) => card.id === id) || POSTCARDS[0];
}
