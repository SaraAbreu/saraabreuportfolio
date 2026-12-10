// Proyectos destacados de la home (sección «Proyectos web»).
//
// process: los tres bloques de «Cómo lo pensé».
//   mine     → Mi parte: qué hice yo exactamente.
//   impact   → Qué cambió: el resultado o la mejora concreta.
//   decision → La decisión difícil: qué decidí y por qué.
// Si un campo se deja vacío (''), ese bloque no se muestra.
// Si los tres están vacíos, la tarjeta no enseña el enlace «Cómo lo pensé».

const featuredProjects = [
  {
    id: 'qubia',
    title: 'Qubia',
    type: 'Producto · Plataforma SaaS',
    role: 'Producto + full stack',
    status: 'Live',
    pitch: 'Plataforma con 6 productos de IA para negocios: contenido para redes, CRM y atención de reservas, propiedades y huéspedes 24/7.',
    techs: ['Next.js', 'LLMs', 'n8n', 'SaaS'],
    live: 'https://qubia.es',
    image: '/images/projects/qubia.png',
    process: {
      mine: 'La arquitectura de la plataforma y cómo se presentan sus productos: qué ve cada negocio, en qué orden y cómo se conectan entre sí.',
      impact: 'Seis productos de IA para negocios (contenido para redes, CRM, atención de reservas, propiedades y huéspedes 24/7) reunidos en una sola plataforma, en lugar de herramientas sueltas.',
      decision: 'Decidir su estructura, qué mostrar y qué dejar fuera. Con seis productos, la tentación era enseñarlo todo a la vez. Elegí que cada negocio vea primero lo que necesita y descubra el resto después, aunque eso significara esconder funcionalidades en las que había mucho trabajo.',
    },
  },
  {
    id: 'qubia-craft',
    title: 'Qubia Craft',
    type: 'Producto · Contenido con IA',
    role: 'Producto + full stack',
    status: 'Live',
    pitch: 'Sube una foto y la IA escribe el texto con la voz de tu marca, la encuadra para Instagram y la publica o programa.',
    techs: ['Next.js', 'Grok', 'n8n', 'Meta Graph API'],
    live: 'https://q-craft.qubia.es',
    image: '/images/projects/qubia-craft.png',
    process: {
      mine: 'Diseño del producto y desarrollo orquestando a la IA: decidía qué construir, en qué orden y cómo encajaba cada parte.',
      impact: 'Convertir una foto en una publicación para Instagram, con el texto escrito en la voz de la marca, en menos de 2 minutos.',
      decision: 'Quitar, de momento, la generación de imágenes con IA. Funcionaba, pero cada imagen consumía tokens con coste real, y un producto pensado para pequeños negocios tiene que ser sostenible antes que espectacular.',
    },
  },
  {
    id: 'agora',
    title: 'Ágora Mujeres',
    type: 'Plataforma · App móvil',
    role: 'Diseño + full stack',
    status: 'En obras',
    pitch: 'App de bienestar emocional para mujeres con chat IA empático, diario y soporte en crisis. iOS, Android y Web.',
    techs: ['React Native', 'Expo', 'FastAPI', 'OpenAI', 'MongoDB', 'Stripe'],
    image: '/images/projects/agora.png',
    process: {
      mine: 'Diseño y desarrollo completo de la app (React Native, Expo y FastAPI), desde la interfaz hasta el backend.',
      impact: 'La rediseñé pensando en cómo está quien la abre en un día de dolor: más contraste, texto más grande y un modo «Día malo» que guarda el registro con un solo toque.',
      decision: 'Sacarla de producción cuando me dijeron que tenía muchos errores. Podía defenderla o rehacerla, y elegí rehacerla.',
    },
  },
  {
    id: 'bedj',
    title: 'BE DJ School',
    type: 'Web · Academia',
    role: 'UX/UI + frontend',
    status: 'Live',
    pitch: 'Web para academia de producción musical y DJing, con asistente IA para orientar a futuros alumnos.',
    techs: ['Next.js', 'Node.js', 'AI Integration'],
    live: 'https://proyecto-p-gina-web-be-dj-school.vercel.app/',
    code: 'https://github.com/SaraAbreu/Proyecto-p-gina-web-BE-DJ-SCHOOL',
    image: '/images/projects/bedj.png',
    process: {
      mine: 'UX/UI y frontend de la web de la academia, e integración de un asistente con IA para orientar a futuros alumnos.',
      impact: 'Quien visita la web resuelve sus dudas sin esperar a que alguien conteste.',
      decision: 'Dejar en pausa la parte que más ilusión me hacía, que la IA respondiera a los clientes por mensaje en lugar del dueño, para que no tuviera que estar pendiente del móvil. Necesitaba un servicio de pago (Twilio) y decidí no avanzar hasta que el proyecto lo justificara.',
    },
  },
];

export default featuredProjects;
