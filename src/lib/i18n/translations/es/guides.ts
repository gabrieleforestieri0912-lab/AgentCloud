import type { IntegrationGuide } from "../../../integrations/guides";

const GOOGLE_UNVERIFIED = "Si Google muestra «aplicación no verificada»: haz clic en Configuración avanzada → Ir a AgentCloud (Advanced → Go to AgentCloud) para continuar de forma segura.";

const copy: Record<string, IntegrationGuide> = {
  shopify: {
    provider: "shopify",
    whatItDoes: "Conecta tu tienda: el agente lee los productos, crea carritos y consulta los pedidos.",
    time: "2 min",
    steps: [
      { title: "Prepara", desc: "Ten a mano la dirección de tu tienda: p. ej. tu-tienda.myshopify.com. Debes ser administrador de la tienda." },
      { title: "Conecta", desc: "Haz clic en Conectar → introduce el dominio → autoriza en Shopify (un clic)." },
      { title: "Pruébalo", desc: "Vuelve aquí: verás Conectado. Pide al agente: busca un producto o crea un carrito." },
    ],
    needHelp: "Si ves un error, comprueba el dominio y que la app AgentCloud esté aprobada.",
  },
  github: {
    provider: "github",
    whatItDoes: "Conecta GitHub: el agente lee repositorios, PR e issues.",
    time: "1 min",
    steps: [
      { title: "Prepara", desc: "Necesitas una cuenta de GitHub. Inicia sesión en github.com antes de conectar." },
      { title: "Conecta", desc: "Haz clic en Conectar → autoriza AgentCloud en GitHub → vuelve aquí." },
      { title: "Pruébalo", desc: "Conectado. Pide: muéstrame mis repositorios o crea una issue." },
    ],
  },
  clickup: {
    provider: "clickup",
    whatItDoes: "Conecta ClickUp: el agente crea tareas y organiza tus proyectos.",
    time: "2 min",
    steps: [
      { title: "Prepara", desc: "Necesitas una cuenta de ClickUp: también sirve el plan Free. Inicia sesión antes en clickup.com." },
      { title: "Conecta", desc: "Haz clic en Conectar → elige el Workspace que quieres autorizar → vuelve aquí." },
      { title: "Pruébalo", desc: "Conectado. Pide: crea una tarea de prueba en mi espacio." },
    ],
  },
  asana: {
    provider: "asana",
    whatItDoes: "Conecta Asana: el agente crea tareas y actualiza proyectos.",
    time: "2 min",
    steps: [
      { title: "Prepara", desc: "Necesitas una cuenta de Asana. Inicia sesión antes en app.asana.com." },
      { title: "Conecta", desc: "Haz clic en Conectar → autoriza AgentCloud en Asana → vuelve aquí." },
      { title: "Pruébalo", desc: "Conectado. Pide: crea una tarea de prueba en mi proyecto." },
    ],
  },
  gmail: {
    provider: "gmail",
    whatItDoes: "Conecta tu email: el agente lee, clasifica y redacta borradores de respuesta.",
    time: "1 min",
    steps: [
      { title: "Prepara", desc: "Usa tu cuenta de Google. No hay que copiar ninguna contraseña." },
      { title: "Conecta", desc: "Haz clic en Conectar Google → permite Gmail y Calendar (pantalla de Google)." },
      { title: "Pruébalo", desc: "Verás el email conectado. Pide: clasifica los emails de hoy." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googlecalendar: {
    provider: "googlecalendar",
    whatItDoes: "Conecta tu calendario: el agente agenda reuniones y consulta la disponibilidad.",
    time: "1 min",
    steps: [
      { title: "Prepara", desc: "La misma cuenta de Google que Gmail. Basta con una cuenta." },
      { title: "Conecta", desc: "Haz clic en Conectar Google → permite el acceso al calendario." },
      { title: "Pruébalo", desc: "Conectado. Prueba: añade un evento mañana a las 15:00." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  hubspot: {
    provider: "hubspot",
    whatItDoes: "Conecta tu CRM: el agente lee y crea contactos.",
    time: "2 min",
    steps: [
      { title: "Prepara", desc: "Necesitas una cuenta de HubSpot (sirve la gratuita). Inicia sesión antes." },
      { title: "Conecta", desc: "Haz clic en Conectar → elige la cuenta de HubSpot → autoriza." },
      { title: "Pruébalo", desc: "Conectado. Pide a Lead Capture: crea un contacto de prueba." },
    ],
  },
  notion: {
    provider: "notion",
    whatItDoes: "Conecta tus páginas de Notion: el agente lee, crea y actualiza documentos.",
    time: "2 min",
    steps: [
      { title: "Prepara", desc: "Abre Notion y ten listo tu espacio de trabajo." },
      { title: "Conecta", desc: "Haz clic en Conectar → selecciona las páginas que quieres compartir → permite el acceso." },
      { title: "Pruébalo", desc: "Conectado. Pide: crea una nota en Notion con el resumen de hoy." },
    ],
    needHelp: "Si no ves ninguna página, compártelas con la integración AgentCloud en Notion.",
  },
  googlesheets: {
    provider: "googlesheets",
    whatItDoes: "Conecta Google Sheets: el agente lee, escribe y crea informes.",
    time: "1 min",
    steps: [
      { title: "Prepara", desc: "Una cuenta de Google. No hay que subir archivos." },
      { title: "Conecta", desc: "Haz clic en Conectar → permite Sheets (hojas de cálculo) en Google." },
      { title: "Pruébalo", desc: "Conectado. Prueba: lee la última fila de mi hoja de ventas." },
    ],
  },
  slack: {
    provider: "slack",
    whatItDoes: "Conecta Slack: el agente envía notificaciones a tu equipo.",
    time: "2 min",
    steps: [
      { title: "Prepara", desc: "Debes ser administrador o tener permiso para añadir apps en Slack." },
      { title: "Conecta", desc: "Haz clic en Conectar → elige el espacio de trabajo → autoriza el bot." },
      { title: "Pruébalo", desc: "Conectado. Pide: avisa al equipo en Slack del nuevo lead." },
    ],
  },
  googledrive: {
    provider: "googledrive",
    whatItDoes: "Conecta Google Drive: el agente encuentra tus archivos y lee su contenido.",
    time: "1 min",
    steps: [
      { title: "Prepara", desc: "Una cuenta de Google. No hay que subir archivos." },
      { title: "Conecta", desc: "Haz clic en Conectar → autoriza Google Drive. Verás dos permisos: leer archivos y crear archivos." },
      { title: "Pruébalo", desc: "Conectado. Pide: busca mi documento de presupuesto y resúmelo." },
    ],
    needHelp: "Si un archivo no aparece, comprueba que no esté en la papelera y que el agente tenga permiso de lectura.",
  },
  airtable: {
    provider: "airtable",
    whatItDoes: "Conecta Airtable: el agente lee tus bases, tablas y registros.",
    time: "2 min",
    steps: [
      { title: "Prepara", desc: "Una cuenta de Airtable. Debes compartir al menos una base con la integración." },
      { title: "Conecta", desc: "Haz clic en Conectar → autoriza en Airtable → elige las bases que quieres compartir." },
      { title: "Pruébalo", desc: "Conectado. Pide: ¿cuántas tablas tiene mi base CRM? Y luego: muéstrame los registros con Estado: Abierto." },
    ],
    needHelp: "Si una base no aparece, recuerda que debe estar compartida con la integración: abre la base → Compartir (Share) → añade la integración.",
  },
  trello: {
    provider: "trello",
    whatItDoes: "Conecta Trello: el agente lee tus tableros y tarjetas, con sus fechas de vencimiento.",
    time: "1 min",
    steps: [
      { title: "Prepara", desc: "Una cuenta de Trello. No hay nada que preparar: solo autorizar." },
      { title: "Conecta", desc: "Haz clic en Conectar → autoriza en Trello → Permitir (Allow). La conexión dura 30 días." },
      { title: "Pruébalo", desc: "Conectado. Pide: ¿qué tableros tengo? Y luego: muéstrame las tarjetas que vencen esta semana." },
    ],
    needHelp: "El token de Trello caduca a los 30 días y no se renueva solo: cuando el agente te avise de que la conexión ha caducado, vuelve a hacer clic en Conectar.",
  },
  woocommerce: {
    provider: "woocommerce",
    whatItDoes: "Conecta WooCommerce: el agente lee los productos, pedidos y clientes de tu tienda.",
    time: "3 min",
    steps: [
      {
        title: "Prepara",
        desc: "Dos comprobaciones; sin ellas no arranca. 1) Ajustes → Enlaces permanentes (Settings → Permalinks): elige cualquier opción que no sea «Simple» (Plain); de lo contrario, la dirección de autorización no existe y WooCommerce responde 404. 2) Aprueba como Administrador o Gestor de la tienda: con un rol inferior, WooCommerce dice «no tienes permiso» y no muestra nada.",
      },
      {
        title: "Conecta",
        desc: "Pega abajo SOLO el dominio de tu tienda (https://tu-tienda.com, sin /wp-admin) y pulsa el botón. Irás a WooCommerce, donde verás «AgentCloud quiere conectarse a tu tienda» con permisos de solo lectura: comprueba que debajo aparece el dominio www.agentcloud.agency y pulsa Aprobar (Approve). Aquí no escribes ninguna clave: WooCommerce genera las credenciales y nos las envía después de la aprobación.",
      },
      { title: "Pruébalo", desc: "Conectado. Pide: ¿qué pedidos se están procesando? Y luego: muéstrame los productos agotados. Si la tarjeta se queda en «Aprobación recibida», recarga: las credenciales llegan en una petición aparte." },
    ],
    needHelp: "Si no aparece la pantalla de autorización: comprueba los enlaces permanentes (Ajustes → Enlaces permanentes (Settings → Permalinks), no «Simple» (Plain)) y el rol de quien aprueba (hace falta Administrador o Gestor de la tienda). Si la aprobación se completa pero la tarjeta sigue pendiente, las credenciales aún no han llegado: recarga la página.",
  },
  mailchimp: {
    provider: "mailchimp",
    whatItDoes: "Conecta Mailchimp: el agente lee tus audiencias, estadísticas y campañas.",
    time: "2 min",
    steps: [
      {
        title: "Prepara",
        desc: "En Mailchimp abre Account → Extras → OAuth2 → registra una integración. Copia la API Key y el Client Secret.",
      },
      { title: "Conecta", desc: "Haz clic en Conectar → autoriza en Mailchimp. No necesitas un plan de pago." },
      { title: "Pruébalo", desc: "Conectado. Pide: ¿cuántas personas hay en mi audiencia? Y luego: ¿qué tal fue la última campaña?" },
    ],
    needHelp: "Si una audiencia no aparece, la integración OAuth2 necesita permisos Read-Write. Contactos solo con consentimiento explícito; programar y enviar campañas siempre requiere aprobación en el chat y se bloquea si el control de cumplimiento está en rojo.",
  },
  googledocs: {
    provider: "googledocs",
    whatItDoes: "Conecta Google Docs: el agente crea documentos y añade contenido y tablas.",
    time: "1 min",
    steps: [
      { title: "Prepara", desc: "Necesitas una cuenta de Google. No hay que subir archivos." },
      { title: "Conecta", desc: "Haz clic en Conectar → permite Docs (solo los archivos creados por la app y los que tú abras). Sin acceso a todo tu Drive." },
      { title: "Pruébalo", desc: "Conectado. Pide: crea un documento con el informe de hoy. Desde el chat también puedes guardar un archivo con «Guardar en Google Docs»." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleforms: {
    provider: "googleforms",
    whatItDoes: "Conecta Google Forms: el agente crea formularios de captación, añade preguntas y lee las respuestas.",
    time: "1 min",
    steps: [
      { title: "Prepara", desc: "Necesitas una cuenta de Google. Piensa en el título y las preguntas del formulario." },
      { title: "Conecta", desc: "Haz clic en Conectar → permite Formularios y Respuestas (solo lectura para las respuestas)." },
      { title: "Pruébalo", desc: "Conectado. Pide: crea un formulario de contacto con nombre, email y mensaje. Todos los formularios incluyen el aviso de privacidad." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleanalytics: {
    provider: "googleanalytics",
    whatItDoes: "Conecta Google Analytics: el agente lee el tráfico, las páginas más vistas y las conversiones (solo lectura).",
    time: "2 min",
    steps: [
      { title: "Prepara", desc: "Necesitas una cuenta de Google con acceso a una propiedad de GA4. Abre analytics.google.com para comprobarlo." },
      { title: "Conecta", desc: "Haz clic en Conectar → permite la lectura de los datos de Analytics (solo lectura, sin cambios)." },
      { title: "Pruébalo", desc: "Conectado. Pide: ¿qué propiedades puedes ver? Y luego: ¿cómo ha ido el tráfico en los últimos 28 días?" },
    ],
    needHelp: "Si no ves ninguna propiedad, la cuenta de Google conectada necesita acceso a la propiedad en GA4 (Administrar → Gestión de accesos (Admin → Access management)). Solo se muestran datos agregados.",
  },
  microsoftoutlook: {
    provider: "microsoftoutlook",
    whatItDoes: "Conecta Outlook: el agente lee el email, redacta borradores de respuesta y gestiona tu calendario de Microsoft.",
    time: "2 min",
    steps: [
      { title: "Prepara", desc: "Necesitas una cuenta de Microsoft (también sirve una gratuita de outlook.com). Inicia sesión en outlook.com antes de conectar." },
      { title: "Conecta", desc: "Haz clic en Conectar → inicia sesión con Microsoft → permite Correo y Calendario (solo estos, sin archivos). Puedes conectarlo aunque ya uses Microsoft 365 para documentos: son dos consentimientos distintos." },
      { title: "Pruébalo", desc: "Conectado. Pide: ¿tengo emails sin leer? Y luego: crea un evento mañana a las 15:00. Para enviar emails siempre se pide tu aprobación en el chat." },
    ],
    needHelp: "Si ves un error de permisos, conecta Microsoft Outlook desde esta página (Microsoft 365 para archivos no basta). Si Microsoft pide el consentimiento del administrador, es un requisito de tu organización: consulta con tu administrador de TI.",
  },
};

export default copy;
