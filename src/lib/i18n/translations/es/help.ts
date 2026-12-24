import type { HelpCopy } from "../../help";

const copy: HelpCopy = {
  badge: "Centro de ayuda y documentación",
  title: "¿Cómo podemos ayudarte hoy?",
  subtitle:
    "Encuentra guías rápidas y respuestas a las preguntas más habituales, o contacta directamente con nuestro equipo.",
  searchPlaceholder: "Busca un tema, una integración, los créditos...",
  clear: "Borrar",
  faqTitle: "Preguntas frecuentes",
  faqSubtitle: "Respuestas a las preguntas más habituales",
  filteredBy: "Filtrado por: {category}",
  showAll: "Mostrar todas",
  noResults: "No se han encontrado resultados",
  noResultsHint: "Prueba con otro término de búsqueda o explora las categorías de arriba.",
  contactTitle: "¿No has encontrado lo que buscabas?",
  contactText:
    "Escríbenos: respondemos en un día laborable a dudas de configuración, problemas técnicos o consultas comerciales.",
  contactCta: "Contactar con soporte",
  plansCta: "Ver los planes",
  categories: {
    "getting-started": {
      title: "Primeros pasos",
      desc: "Una guía rápida para empezar a usar AgentCloud y configurar tu espacio de trabajo.",
    },
    agents: {
      title: "Agentes de IA",
      desc: "Personalización, instrucciones, autonomía y gestión de los agentes.",
    },
    integrations: {
      title: "Integraciones",
      desc: "Conecta Shopify, Google, Slack, HubSpot y las demás herramientas compatibles.",
    },
    credits: {
      title: "Planes y créditos",
      desc: "Facturación, cambios de plan, consumo de créditos y gestión de la suscripción.",
    },
    api: {
      title: "API y desarrolladores",
      desc: "Qué está disponible hoy y cómo solicitar integraciones a medida.",
    },
    security: {
      title: "Seguridad y privacidad",
      desc: "Protección de datos, GDPR, gestión de accesos y cifrado.",
    },
  },
  faqs: [
    {
      category: "getting-started",
      q: "¿Qué es AgentCloud y cómo funciona?",
      a: "AgentCloud es una plataforma de agentes de IA listos para usar en ventas, atención al cliente, marketing y operaciones. Cada agente está especializado en tareas concretas y se conecta a las herramientas que ya usas, como Shopify, Gmail, Google Calendar, Slack y HubSpot.",
    },
    {
      category: "getting-started",
      q: "¿Cómo activo mi primer agente?",
      a: "Crea una cuenta, elige un agente del catálogo, conecta las integraciones que necesites y completa la configuración guiada. No hace falta escribir código: conectas tu tienda en unos 5 minutos y el agente queda operativo al momento.",
    },
    {
      category: "agents",
      q: "¿Cómo personalizo las instrucciones y la autonomía?",
      a: "Desde la página del agente y los ajustes puedes definir las instrucciones, el tono y la autonomía. Las acciones que modifican datos pueden requerir tu aprobación antes de ejecutarse.",
    },
    {
      category: "agents",
      q: "¿Puede analizar a mis competidores y encontrarme nuevos clientes?",
      a: "Sí. El Agente de Investigación estudia en la web a los competidores de tu nicho: precios, servicios y reseñas, con la fuente de cada dato. También puede buscar clientes potenciales y pequeños negocios del mismo nicho con los que colaborar, y te entrega la lista con las fuentes. Tú decides a quién contactar y envías el mensaje.",
    },
    {
      category: "integrations",
      q: "¿Cómo conecto Shopify o mi cuenta de Google?",
      a: "Ve a Integraciones, elige el proveedor y autoriza el acceso con OAuth. Cada conexión está cifrada y se puede revocar en un clic. La lista actualizada con el estado de cada integración está en la página Integraciones.",
    },
    {
      category: "credits",
      q: "¿Cómo funcionan los créditos?",
      a: "Los planes de pago incluyen una cantidad mensual de créditos; el plan Free es una prueba de 7 días con 1.000 créditos compartidos entre todos los agentes. Al terminar la prueba sigues en el plan Free con el asistente, 50 créditos al día. Desde el menú de la cuenta puedes ver los créditos restantes y pasar a un plan superior o comprar un paquete.",
    },
    {
      category: "security",
      q: "¿Están protegidos mis datos y mis conversaciones?",
      a: "Sí: el tráfico está cifrado, cada cuenta solo ve sus propios datos y las conexiones se pueden revocar. Los datos no se usan para entrenar modelos públicos. Encontrarás los detalles en la Política de privacidad y en los Términos.",
    },
    {
      category: "api",
      q: "¿Puedo integrar AgentCloud mediante API o webhooks?",
      a: "El acceso a la API y los webhooks aún no están disponibles para todo el mundo. Si necesitas una integración a medida, escríbenos desde el formulario de contacto: estudiaremos el caso contigo.",
    },
  ],
};

export default copy;
