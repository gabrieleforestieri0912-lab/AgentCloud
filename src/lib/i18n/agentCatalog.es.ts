/**
 * Overlay en español del catálogo de agentes (slug → campos de visualización
 * localizados).
 *
 * El contenido canónico vive en `src/lib/agents.ts` en inglés; estos datos lo
 * sobrescriben mediante `localizeAgent()` cuando el idioma activo es el
 * español. La insignia (badge) NO está aquí: es una propiedad canónica del
 * agente y la traduce `localizeBadge()` en `./agentCatalog.ts`.
 */
import type { AgentLocalization } from "./agentCatalog";

export const AGENT_LOCALIZATIONS_ES: Record<string, AgentLocalization> = {
  "email-manager": {
    name: "Agente de Gestión de Email",
    shortName: "Agente de Gestión de Email",
    category: "Negocio y operaciones",
    description:
      "Ordena tu bandeja, no pierdas nunca un compromiso importante y recibe un resumen diario.",
    longDescription:
      "El Gestor de Email pone orden en tu bandeja de entrada y mantiene bajo control cada compromiso. Clasifica los mensajes entrantes, etiqueta y archiva lo importante, redacta respuestas claras listas para aprobar y vigila plazos, reuniones y seguimientos escondidos en las conversaciones, convirtiéndolos en tareas con recordatorios. Resume el día en un breve digest, señala lo que requiere una decisión y da seguimiento a cada pendiente hasta cerrarlo. Conectado a Gmail, Google Calendar, Outlook y Slack, te ahorra horas de gestión de correo cada semana: responde a lo que importa y ningún compromiso importante se te escapa.",
    industry: "Fundadores, directivos y profesionales",
    tasks: [
      "Clasificación de la bandeja",
      "Borradores de respuesta",
      "Seguimiento de compromisos",
      "Resumen diario del email",
    ],
    workflow: [
      "Analiza la bandeja",
      "Clasifica y archiva",
      "Hace seguimiento de compromisos",
      "Entrega el resumen diario",
    ],
  },
  "business-manager": {
    name: "Agente de Gestión de Negocio",
    shortName: "Agente de Negocio",
    category: "Negocio y operaciones",
    description:
      "Un COO en el chat: informes, planificación y apoyo a la toma de decisiones.",
    longDescription:
      "El Gestor de Negocio actúa como jefe de gabinete para emprendedores y fundadores. Lee tus datos operativos, elabora informes ejecutivos, coordina el trabajo entre equipos y apoya la planificación y las decisiones. Conectado a Google Calendar, Gmail, Sheets y Slack, convierte hojas dispersas y actualizaciones de estado en una visión clara del negocio, para que los líderes tengan números y narrativa para decidir más rápido y hacer crecer la empresa sin dejar nada en el camino.",
    industry: "PYME y fundadores",
    tasks: [
      "Informes ejecutivos",
      "Análisis de datos operativos",
      "Coordinación transversal",
      "Recomendaciones estratégicas",
    ],
    workflow: [
      "Sincroniza Sheets + Calendar",
      "Analiza los KPI",
      "Crea el informe ejecutivo",
      "Propone acciones prioritarias",
    ],
  },
  "seo-agent": {
    name: "Agente de Contenido SEO",
    shortName: "Agente SEO",
    category: "Marketing y ventas",
    description:
      "Escribe artículos estructurados y optimizados para keywords que de verdad posicionan.",
    longDescription:
      "El agente de Contenido SEO investiga los temas, analiza por qué se posicionan los competidores y produce artículos completos y optimizados para las keywords. Planifica la arquitectura H1/H2, integra las palabras clave objetivo de forma natural y añade automáticamente meta descripciones y enlaces internos. Conectado a Google Analytics, Google Docs y Notion, ayuda al equipo de contenidos a publicar más, posicionar antes y convertir mejor, con cada pieza enfocada a una intención de búsqueda real.",
    industry: "Equipos de marketing de contenidos",
    tasks: [
      "Investigación de keywords",
      "Análisis de la competencia",
      "Redacción de artículos",
      "Optimización de metadatos",
    ],
    workflow: [
      "Busca las keywords",
      "Estudia a los competidores",
      "Redacta el artículo",
      "Optimiza los metadatos",
    ],
  },
  "personal-assistant": {
    name: "Agente de Organización Personal",
    shortName: "Agente de Organización",
    category: "Negocio y operaciones",
    description:
      "Planifica tu día, vacía tu lista de tareas y recupera horas cada semana.",
    longDescription:
      "El Asistente Personal organiza tu jornada como haría un gran ayudante. Planifica el calendario, gestiona las listas de tareas, resume notas y documentos, reserva tiempo para el trabajo profundo y sugiere de forma proactiva por dónde empezar. Conectado a Google Calendar, Gmail, Notion y Slack, mantiene en el buen rumbo a profesionales y emprendedores ocupados, ayudándote a recuperar varias horas a la semana al quitarte la gestión operativa del día a día.",
    industry: "Profesionales y emprendedores",
    tasks: [
      "Planificación del día",
      "Gestión de tareas",
      "Investigación y síntesis",
      "Borradores y documentos",
    ],
    workflow: [
      "Escucha la petición",
      "Organiza las tareas",
      "Ejecuta con las herramientas",
      "Propone los próximos pasos",
    ],
  },
  "calendar-booking": {
    name: "Agente de Reservas",
    shortName: "Agente de Reservas",
    category: "Negocio y operaciones",
    description:
      "Busca huecos libres, reserva reuniones y envía las invitaciones automáticamente.",
    longDescription:
      "El agente de Reservas gestiona la planificación de principio a fin. Busca la disponibilidad en los calendarios de los participantes, propone los mejores horarios, reserva la reunión, confirma a los asistentes y adjunta el enlace de la videollamada. Conectado a Google Calendar, Outlook y Slack, elimina el eterno intercambio de «¿cuándo te va bien?», un gran ahorro de tiempo para ventas consultivas, servicios y cualquier equipo que vive de llamadas programadas.",
    industry: "Equipos de agenda y reuniones",
    tasks: [
      "Búsqueda de disponibilidad",
      "Propuesta de horarios",
      "Reserva de eventos",
      "Enlaces de vídeo automáticos",
    ],
    workflow: [
      "Comprueba la disponibilidad",
      "Propone los horarios",
      "Confirma los detalles",
      "Reserva y confirma",
    ],
  },
  "lead-capture": {
    name: "Agente de Captación de Leads",
    shortName: "Agente de Leads",
    category: "Marketing y ventas",
    description:
      "Captura cada lead, enriquécelo y avisa a ventas en cuestión de segundos.",
    longDescription:
      "El agente de Captación de Leads no deja escapar ningún prospecto. Recoge los datos de formularios, chat y web, enriquece los contactos con información de la empresa y del contexto y avisa al equipo de ventas con una alerta en Slack y el siguiente paso recomendado. Conectado a Slack, HubSpot, Google Sheets y Google Forms, convierte tus fuentes de leads en un pipeline siempre activo, para que ventas reaccione al momento y ninguna solicitud entrante quede sin respuesta.",
    industry: "Ventas y generación de leads",
    tasks: [
      "Captura de leads",
      "Enriquecimiento de contactos",
      "Aviso al equipo de ventas",
      "Resumen del lead",
    ],
    workflow: [
      "Identifica el lead",
      "Valida los datos",
      "Enriquece el contacto",
      "Avisa a ventas",
    ],
  },
  "support-agent": {
    name: "Agente de Soporte",
    shortName: "Agente de Soporte",
    category: "Atención al cliente",
    description:
      "Responde a cada ticket 24/7 y escala solo lo que necesita a una persona.",
    longDescription:
      "El agente de Soporte resuelve los problemas de tus clientes las 24 horas. Entrenado sobre tu base de conocimiento, responde a los tickets en segundos, redacta respuestas precisas, clasifica cada problema y escala al equipo humano solo cuando el caso realmente lo requiere. Conectado a Gmail, Shopify y Slack, reduce drásticamente el tiempo de primera respuesta y el backlog de tickets, dándote un soporte rápido y constante sin aumentar la plantilla.",
    industry: "Equipos de atención al cliente",
    tasks: [
      "Respuestas 24/7",
      "Clasificación de tickets",
      "Borradores de respuesta",
      "Escalado de casos complejos",
    ],
    workflow: [
      "Lee el ticket",
      "Busca en la base de conocimiento",
      "Redacta la respuesta",
      "Escala si es necesario",
    ],
  },
  copywriter: {
    name: "Agente Copywriter",
    shortName: "Agente Copywriter",
    category: "Diseño y contenido",
    description:
      "Escribe textos que convierten en landing pages, anuncios y emails.",
    longDescription:
      "El agente Copywriter escribe las palabras que convierten visitantes en clientes. Produce copy adaptado a cada plataforma para landing pages, anuncios, emails y UI de producto, con varias variantes listas para los tests A/B. Integrado con Google Docs, Mailchimp y Notion, elimina la espera del freelance y los briefs: el equipo de marketing tiene copy alineado con la marca en minutos y la variedad de variantes necesaria para optimizar de verdad la conversión.",
    industry: "Equipos de marketing y producto",
    tasks: [
      "Copy para landing pages",
      "Copy para anuncios",
      "Copy para emails",
      "Microcopy de UI",
    ],
    workflow: [
      "Analiza la marca",
      "Define el tono",
      "Redacta las variantes",
      "Entrega para los tests",
    ],
  },
  "finance-manager": {
    name: "Agente de Finanzas",
    shortName: "Agente de Finanzas",
    category: "E-commerce y finanzas",
    description:
      "Controla facturas, gastos y cash flow sin el caos de las hojas de cálculo.",
    longDescription:
      "El Gestor Financiero mantiene en orden los números de tu empresa. Concilia ingresos y gastos, prepara facturas claras y recordatorios de pago listos para aprobar, y convierte los datos dispersos en un informe de cash flow en lenguaje sencillo: qué ha entrado, qué ha salido, qué vence y qué priorizar. Señala las anomalías en lugar de ocultarlas, se conecta a Google Drive, Excel y Slack, y nunca inventa cifras, para que fundadores y pequeños equipos tengan una visión financiera fiable en minutos en lugar del caos de las hojas de cálculo.",
    industry: "PYME y fundadores",
    tasks: [
      "Facturas y pagos",
      "Seguimiento de gastos",
      "Informe de cash flow",
      "Recordatorios de pago",
    ],
    workflow: [
      "Concilia los datos",
      "Sigue los gastos",
      "Prepara las facturas",
      "Informa del cash flow",
    ],
  },
  "shopify-agent": {
    name: "Agente Shopify",
    shortName: "Agente Shopify",
    category: "E-commerce y finanzas",
    description:
      "Busca productos, crea enlaces al carrito y consulta los pedidos de tu tienda.",
    longDescription:
      "El Agente Shopify gestiona el comercio conversacional de tu tienda. Busca en el catálogo, genera enlaces directos al carrito para variantes concretas, consulta el estado de los pedidos de forma segura con número de pedido y email, e informa de la disponibilidad en segundos. Conectado a tu tienda Shopify, a Slack y email, da al comprador la respuesta y el siguiente paso al instante, convirtiendo una pregunta sobre productos en un enlace de compra real en lugar de en una conversación sin salida.",
    industry: "Tiendas Shopify",
    tasks: [
      "Búsqueda de productos",
      "Enlaces al carrito",
      "Estado de pedidos",
      "Seguridad de los datos",
    ],
    workflow: [
      "Analiza los best sellers",
      "Sugiere los productos",
      "Genera el checkout rápido",
      "Envía la confirmación al cliente",
    ],
  },
  // ─── Nuevos agentes del catálogo ampliado (10 disponibles + 5 próximamente) ──
  "quote-agent": {
    name: "Agente de Presupuestos",
    shortName: "Agente de Presupuestos",
    category: "E-commerce y finanzas",
    description:
      "Recoge requisitos en el chat, calcula subtotal, IVA y descuentos y envía presupuestos formales por email.",
    longDescription:
      "El Agente de Presupuestos guía a los clientes potenciales en la definición de los servicios solicitados, genera al instante una estimación transparente con el cálculo de impuestos y, a petición del usuario, envía una propuesta formal por email con un resumen adjunto.",
    industry: "PYME, artesanos, talleres y agencias",
    tasks: [
      "Recogida de requisitos del proyecto",
      "Cálculo detallado de subtotal e IVA",
      "Aplicación de descuentos personalizados",
      "Envío del presupuesto formal por email",
    ],
    workflow: [
      "Recoge las partidas",
      "Calcula el total y los impuestos",
      "Muestra la vista previa al cliente",
      "Envía la propuesta por email",
    ],
  },
  "reviews-agent": {
    name: "Agente de Reseñas",
    shortName: "Agente de Reseñas",
    category: "Atención al cliente",
    description:
      "Lee las reseñas que pegas o subes, detecta el sentimiento y prepara respuestas personalizadas y empáticas.",
    longDescription:
      "El Agente de Reseñas protege y potencia la reputación de tu negocio. Analiza las reseñas que le das, detecta las críticas recurrentes y redacta respuestas amables y precisas para que las publiques tú. La conexión directa con Google Business Profile llegará próximamente.",
    industry: "Restaurantes, hoteles, tiendas y negocios locales",
    tasks: [
      "Análisis de reseñas",
      "Análisis del sentimiento del cliente",
      "Borradores de respuesta personalizados",
      "Gestión rápida de críticas",
    ],
    workflow: [
      "Lee las reseñas compartidas",
      "Analiza el tono y la valoración",
      "Redacta una respuesta profesional",
      "Te entrega la respuesta para publicar",
    ],
  },
  "hr-recruiter": {
    name: "Agente de RRHH",
    shortName: "Agente de RRHH",
    category: "Negocio y operaciones",
    description:
      "Automatiza la selección de personal: screening de CV, pre-cualificación de candidatos y organización de entrevistas.",
    longDescription:
      "El Agente de RRHH acelera el proceso de contratación de tu empresa. Revisa los currículums recibidos comparándolos con los requisitos del puesto, formula preguntas de pre-cualificación y programa las primeras entrevistas en Calendar.",
    industry: "PYME en crecimiento, agencias y departamentos de RRHH",
    tasks: [
      "Screening automático de CV",
      "Comparación de competencias y descripción del puesto",
      "Comunicación y feedback con candidatos",
      "Programación de entrevistas",
    ],
    workflow: [
      "Recibe las candidaturas",
      "Extrae las competencias clave",
      "Puntúa la adecuación",
      "Programa la primera entrevista",
    ],
  },
  "social-media-agent": {
    name: "Agente de Redes Sociales",
    shortName: "Agente de Redes Sociales",
    category: "Diseño y contenido",
    description:
      "Planifica el calendario editorial, crea captions atractivas, sugiere hashtags y analiza tendencias.",
    longDescription:
      "El Agente de Redes Sociales es tu copywriter y planner dedicado para Instagram, LinkedIn, TikTok y Facebook. Propone ideas de posts basadas en las tendencias del momento, escribe textos atractivos con hashtags dirigidos y organiza el plan editorial semanal.",
    industry: "Marcas, tiendas, agencias y creadores de contenido",
    tasks: [
      "Planes editoriales semanales",
      "Copy para posts de Instagram y LinkedIn",
      "Investigación de hashtags y tendencias del sector",
      "Adaptación de formatos por canal",
    ],
    workflow: [
      "Detecta los temas de tendencia",
      "Redacta textos con llamada a la acción",
      "Selecciona los mejores hashtags",
      "Programa en el calendario social",
    ],
  },
  "inventory-logistics": {
    name: "Agente de Inventario y Logística",
    shortName: "Agente de Logística",
    category: "E-commerce y finanzas",
    description:
      "Monitoriza el stock del almacén, alerta sobre productos con poco inventario y hace seguimiento de los envíos de proveedores.",
    longDescription:
      "El Agente de Inventario y Logística evita roturas de stock y retrasos en las entregas. Comprueba los niveles de almacén en tiempo real, calcula el mejor momento de reposición y hace seguimiento de los envíos en tránsito, señalando los problemas con antelación.",
    industry: "E-commerce, minoristas y almacenes físicos",
    tasks: [
      "Control de los niveles de stock",
      "Alertas automáticas de stock bajo",
      "Previsión de volúmenes de reposición",
      "Seguimiento del estado de los envíos",
    ],
    workflow: [
      "Comprueba el stock actual",
      "Calcula la velocidad de venta",
      "Alerta sobre artículos críticos",
      "Redacta el pedido al proveedor",
    ],
  },
  "webdev-agent": {
    name: "Agente de Desarrollo Web",
    shortName: "Agente de Desarrollo Web",
    category: "Desarrollo",
    description:
      "Explora tu código, planifica, edita archivos y entrega los cambios como pull request en GitHub.",
    longDescription:
      "El Agente de Desarrollo Web es un compañero de programación para tu proyecto web. Vincula un repositorio de GitHub desde el chat y lee el README y el código real, propone un plan breve, hace cambios pequeños y focalizados en una rama dedicada, ejecuta el lint, el build y los tests del proyecto, y abre un pull request con una descripción clara. Apruebas cada escritura antes de que toque tu código: nada llega a la rama principal sin revisión. ¿Sin repositorio vinculado? Igual revisa código, explica errores y redacta funciones, fragmentos y planes de refactorización en el chat.",
    industry: "Fundadores en solitario, makers independientes y equipos pequeños sin desarrolladores dedicados",
    tasks: [
      "Exploración del código y planes de implementación breves",
      "Cambios focalizados en una rama dedicada",
      "Lint, type-check, build y tests antes de entregar",
      "Pull request con qué, por qué, cómo probarlo y riesgos",
    ],
    workflow: [
      "Vincula el repositorio y describe el cambio",
      "El agente explora el código y propone un plan",
      "Los cambios aterrizan en una rama de feature, confirmación a confirmación",
      "El agente verifica y abre el pull request",
    ],
  },
  "order-shipping-manager": {
    name: "Agente de Pedidos y Envíos",
    shortName: "Agente de Pedidos y Envíos",
    category: "E-commerce y finanzas",
    industry: "Tiendas online, marcas e-commerce y marketplaces",
    description:
      "Sigue los pedidos y envíos de tu tienda, señala los retrasos y prepara las actualizaciones de seguimiento para tus clientes.",
    longDescription:
      "El Control de Pedidos y Envíos sigue cada compra desde el checkout hasta la entrega. Lee de Shopify o WooCommerce el estado de los pedidos, la preparación y los números de seguimiento, detecta los pedidos retrasados o parados y prepara para tus clientes actualizaciones claras, enviadas solo después de tu aprobación.",
    tasks: [
      "Estado de pedidos y preparación de un vistazo",
      "Números y enlaces de seguimiento de tu tienda",
      "Avisos sobre pedidos retrasados o sin preparar",
      "Emails de actualización a clientes, enviados tras tu aprobación",
    ],
    workflow: [
      "Lee los pedidos de la tienda",
      "Comprueba preparación y seguimiento",
      "Señala los pedidos retrasados o parados",
      "Prepara las actualizaciones para tu aprobación",
    ],
  },
  "cart-recovery-agent": {
    name: "Agente de Marketing y Recuperación de Carritos",
    shortName: "Agente de Marketing",
    category: "Marketing y ventas",
    industry: "Marcas e-commerce, tiendas DTC y retailers online",
    description:
      "Encuentra los checkouts abandonados de tu tienda, crea códigos de descuento y enlaces al carrito personales y envía los emails de recuperación tras tu aprobación.",
    longDescription:
      "El Asistente de Marketing convierte los checkouts abandonados en ventas. Lee de Shopify los checkouts sin completar, crea para cada cliente un código de descuento y un enlace al carrito personales y prepara los emails de recuperación, enviados desde tu Gmail. Apruebas todo el grupo con un clic, y el panel cuenta los carritos recuperados con sus códigos.",
    tasks: [
      "Checkouts abandonados leídos de tu tienda Shopify",
      "Códigos de descuento y enlaces al carrito personales",
      "Emails de recuperación desde tu Gmail, aprobados con un clic",
      "Recuento de carritos recuperados con sus códigos de descuento",
    ],
    workflow: [
      "Lee los checkouts abandonados",
      "Crea código de descuento y enlace al carrito por cliente",
      "Envía los emails de recuperación tras tu aprobación",
      "Cuenta los carritos recuperados",
    ],
  },
  "network-marketing": {
    name: "Agente de Network Marketing",
    shortName: "Agente de Network Marketing",
    category: "Marketing y ventas",
    industry: "Vendedores directos, network marketers y líderes de equipo",
    description: "Tu asistente para contactos, seguimientos, presentaciones y equipo: más conversaciones reales, cero spam y siempre conforme a las normas.",
    longDescription: "El Agente de Network Marketing es el coach y asistente operativo de vendedores directos independientes y líderes de equipo. Organiza la lista de contactos con recordatorios de seguimiento, redacta mensajes personalizados (siempre con tu aprobación), agenda presentaciones, gestiona clientes y pedidos recurrentes, acompaña a los nuevos distribuidores con planes de 30/60/90 días y revisa cada borrador: sin promesas de ingresos, sin afirmaciones de salud, sin spam.",
    tasks: [
      "Lista de contactos y pipeline con recordatorios",
      "Borradores de contacto y seguimiento (con aprobación)",
      "Invitaciones y reservas de presentaciones",
      "Incorporación y coaching de nuevos distribuidores",
    ],
    workflow: [
      "Crea la lista de contactos",
      "Redacta mensajes conformes",
      "Agenda la presentación",
      "Haz seguimiento y haz crecer el equipo",
    ],
  },
  "email-agent": {
    name: "Agente de Email",
    shortName: "Agente de Email",
    category: "Negocio y operaciones",
    industry: "Cualquier empresa desbordada por el email",
    description: "Lee, clasifica y gestiona el email operativo: respuestas con IA, borradores y escalado de lo importante.",
    longDescription: "El Agente de Email lleva tu bandeja a cero sin trabajo repetitivo. Clasifica cada mensaje entrante, genera respuestas para las solicitudes habituales, extrae peticiones y tareas, prepara borradores listos para enviar y escala solo el correo importante que necesita una decisión humana. Conectado a Gmail y Outlook, aprende tu tono y tus prioridades semana tras semana.",
    tasks: [
      "Clasificación automática del email",
      "Respuestas generadas con IA",
      "Extracción de solicitudes y tareas",
      "Borradores y escalado inteligente",
    ],
    workflow: [
      "Lee el correo entrante",
      "Clasifica por intención",
      "Redacta o responde automáticamente",
      "Escala lo importante",
    ],
  },
  "whatsapp-agent": {
    name: "Agente de WhatsApp",
    shortName: "Agente de WhatsApp",
    category: "Atención al cliente",
    industry: "Negocios locales, clínicas, tiendas y servicios",
    description: "Gestiona las conversaciones de WhatsApp automáticamente: responde, califica leads y reserva citas.",
    longDescription: "El Agente de WhatsApp atiende a tus clientes donde ya están. Responde al instante a las preguntas frecuentes, califica los nuevos leads con seguimientos naturales, recoge los datos que necesita tu equipo, reserva citas en tu calendario y pasa la conversación a una persona cuando hace falta, guardando cada lead en tu CRM.",
    tasks: [
      "Respuestas inmediatas a clientes",
      "Calificación de leads en el chat",
      "Reserva de citas",
      "Traspaso a un operador humano",
    ],
    workflow: [
      "Responde al primer mensaje",
      "Entiende la necesidad",
      "Reserva o recoge los datos",
      "Traspasa o guarda en el CRM",
    ],
  },
  "invoice-agent": {
    name: "Agente de Facturas",
    shortName: "Agente de Facturas",
    category: "E-commerce y finanzas",
    industry: "Autónomos, pymes y agencias",
    description: "Automatiza todo el ciclo de facturación: generación, extracción de datos, envío y recordatorios de impago.",
    longDescription: "El Agente de Facturas cierra el ciclo del trabajo hecho al dinero cobrado. Genera facturas claras a partir de tus documentos, revisa totales y datos fiscales, las envía a los clientes, sigue el estado de pago y reclama las facturas vencidas con recordatorios automáticos y amables, para que nada se escape y la tesorería esté sana.",
    tasks: [
      "Generación de facturas",
      "Extracción de datos de documentos",
      "Envío y seguimiento al cliente",
      "Recordatorios de pagos vencidos",
    ],
    workflow: [
      "Extrae los datos de facturación",
      "Genera la factura",
      "Envíala al cliente",
      "Sigue el pago y recuerda",
    ],
  },
  "analytics-agent": {
    name: "Agente de Análisis de Datos",
    shortName: "Agente de Análisis de Datos",
    category: "IA y datos",
    industry: "E-commerce, equipos de marketing y fundadores",
    description: "Convierte los datos de la empresa en decisiones: informes de KPI, anomalías y recomendaciones claras.",
    longDescription: "El Agente de Análisis de Datos vigila tus números por ti. Conectado a Google Analytics, Sheets, Shopify y tu CRM, prepara informes diarios y semanales con KPI, cambios de tendencia y anomalías, explicados con palabras sencillas y con próximos pasos concretos. Tu resumen del lunes se escribe solo.",
    tasks: [
      "Informes de KPI diarios y semanales",
      "Detección de anomalías y tendencias",
      "Comparación entre periodos",
      "Recomendaciones en lenguaje claro",
    ],
    workflow: [
      "Sincroniza las fuentes de datos",
      "Calcula KPI y variaciones",
      "Señala las anomalías",
      "Redacta el resumen",
    ],
  },
  "crm-agent": {
    name: "Agente de CRM",
    shortName: "Agente de CRM",
    category: "Marketing y ventas",
    industry: "Equipos comerciales y agencias",
    description: "Mantiene tu CRM al día por sí solo: leads, contactos, oportunidades y sugerencias de seguimiento.",
    longDescription: "El Agente de CRM acaba con los pipelines parados. Crea leads desde cada canal, actualiza contactos y oportunidades a medida que avanzan, puntúa y asigna los leads al comercial adecuado, registra cada actividad y te avisa de los leads dormidos con seguimientos sugeridos. Combinado con el Agente de Captación de Leads, el pipeline funciona solo.",
    tasks: [
      "Creación y asignación de leads",
      "Actualización de contactos y oportunidades",
      "Registro de actividades",
      "Sugerencias para leads inactivos",
    ],
    workflow: [
      "Captura cada señal",
      "Actualiza los registros",
      "Puntúa y asigna",
      "Sugiere el siguiente paso",
    ],
  },
  "document-agent": {
    name: "Agente de Documentos",
    shortName: "Agente de Documentos",
    category: "IA y datos",
    industry: "Agencias, estudios y pymes que trabajan con contratos",
    description: "Entiende cualquier documento: lee PDF, extrae datos, resume y responde preguntas.",
    longDescription: "El Agente de Documentos lee por ti presupuestos, contratos, facturas y manuales. Sube cualquier PDF y obtén datos estructurados, comparaciones lado a lado, resúmenes claros y respuestas basadas en el documento; después convierte el resultado en un nuevo documento listo para enviar.",
    tasks: [
      "Lectura y resumen de PDF",
      "Extracción de datos estructurados",
      "Comparación de documentos",
      "Preguntas y respuestas sobre tus archivos",
    ],
    workflow: [
      "Sube el documento",
      "Extrae los datos clave",
      "Resume y compara",
      "Genera el resultado",
    ],
  },
  "research-agent": {
    name: "Agente de Investigación",
    shortName: "Agente de Investigación",
    category: "IA y datos",
    industry: "Fundadores, marketers y analistas",
    description: "Investiga lo que necesites automáticamente: busca, compara y verifica con informes con fuentes.",
    longDescription: "El Agente de Investigación hace el trabajo de fondo por ti. Pídele los principales competidores de un mercado: busca en la web, abre y lee las fuentes, extrae precios, servicios y reseñas, lo compara todo, verifica los datos y entrega un informe estructurado con fuentes, listo para tu próxima decisión.",
    tasks: [
      "Investigación de competidores en la web",
      "Comparación de precios y reseñas",
      "Verificación de fuentes",
      "Informes estructurados con citas",
    ],
    workflow: [
      "Busca en la web",
      "Abre y lee las fuentes",
      "Compara y verifica",
      "Entrega el informe",
    ],
  },
  "web-store-architect": {
    name: "Agente de Web y Tienda",
    shortName: "Agente de Web y Tienda",
    category: "Diseño y contenido",
    description:
      "Crea tu landing page o tu tienda a partir del brief: diseño moderno, textos escritos para tus clientes, checkout y captación de contactos ya conectados.",
    longDescription:
      "El Arquitecto Web y Tienda convierte el brief del proyecto y tu kit de marca en un sitio que convierte. Compone las páginas con una biblioteca de secciones cuidadas (hero, beneficios, reseñas, productos, FAQ, captación de contactos), escribe los textos para tu cliente ideal y aplica tu paleta y tono. El checkout pasa por Shopify, WooCommerce o un enlace de pago y los nuevos contactos llegan a los demás agentes del proyecto. Pide cambios en el chat y exporta el sitio cuando quieras.",
    industry: "Marcas, tiendas y negocios de servicios que necesitan un sitio que venda",
    tasks: ["Landing pages y tiendas creadas desde tu brief", "Textos para hero, beneficios, fichas de producto y FAQ", "Checkout y captación de contactos conectados al proyecto", "Cambios en el chat, con todas las versiones guardadas"],
    workflow: ["Describe el proyecto o parte de tu brief", "El agente propone estructura, textos y estilo", "Pide cambios en el chat y compara versiones", "Exporta el sitio o publícalo"],
  },
};
