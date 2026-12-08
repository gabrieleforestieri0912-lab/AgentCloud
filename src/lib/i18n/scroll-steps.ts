/**
 * Testi della sezione scura a scorrimento della landing (`ScrollStepsSection`):
 * un titolo, un sottotitolo e cinque passi che si attivano scorrendo.
 *
 * Perché un modulo a parte: la sezione è nuova e non ha ancora un posto nei
 * dizionari JSON; tenere qui le cinque lingue evita di toccare i dizionari
 * per testi usati da un solo componente (stesso schema di `pricingCopy`).
 */
export type ScrollStep = { title: string; desc: string };

export type ScrollStepsCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  steps: [ScrollStep, ScrollStep, ScrollStep, ScrollStep, ScrollStep];
  /** Etichetta del progresso per i lettori di schermo: "Passo {n} di 5". */
  progress: string;
};

const IT: ScrollStepsCopy = {
  eyebrow: "Come lavora AgentCloud",
  title: "Un team di agenti, collegato a tutto il tuo lavoro",
  subtitle:
    "Dalle app che usi già ai risultati che vedi ogni giorno: cinque passi e i tuoi agenti sono al lavoro.",
  steps: [
    {
      title: "Collega i tuoi strumenti",
      desc: "Shopify, Gmail, Slack, Google Drive, Stripe e oltre 90 app si collegano in un clic, senza codice.",
    },
    {
      title: "Scegli i tuoi agenti",
      desc: "Supporto clienti, ordini, marketing, lead: attivi gli agenti che ti servono dal marketplace.",
    },
    {
      title: "Insegna come lavora la tua azienda",
      desc: "Documenti, listini e regole diventano la memoria degli agenti, che rispondono con le tue informazioni.",
    },
    {
      title: "Lasciali lavorare, 24 ore su 24",
      desc: "Gli agenti rispondono ai clienti, aggiornano i fogli e avvisano il team. Le azioni importanti le approvi tu.",
    },
    {
      title: "Misura i risultati",
      desc: "Report chiari su conversazioni, vendite recuperate e ore risparmiate, sempre aggiornati.",
    },
  ],
  progress: "Passo {n} di 5",
};

const EN: ScrollStepsCopy = {
  eyebrow: "How AgentCloud works",
  title: "One team of agents, connected to everything you use",
  subtitle:
    "From the apps you already use to the results you see every day: five steps and your agents are at work.",
  steps: [
    {
      title: "Connect your tools",
      desc: "Shopify, Gmail, Slack, Google Drive, Stripe and 90+ apps connect in one click, no code needed.",
    },
    {
      title: "Pick your agents",
      desc: "Customer support, orders, marketing, leads: switch on the agents you need from the marketplace.",
    },
    {
      title: "Teach them your business",
      desc: "Docs, price lists and rules become your agents' memory, so they answer with your own information.",
    },
    {
      title: "Let them work around the clock",
      desc: "Agents reply to customers, update your sheets and alert your team. You approve the actions that matter.",
    },
    {
      title: "Track the results",
      desc: "Clear reports on conversations, recovered sales and hours saved, always up to date.",
    },
  ],
  progress: "Step {n} of 5",
};

const ES: ScrollStepsCopy = {
  eyebrow: "Cómo trabaja AgentCloud",
  title: "Un equipo de agentes, conectado a todo tu trabajo",
  subtitle:
    "De las apps que ya usas a los resultados que ves cada día: cinco pasos y tus agentes están trabajando.",
  steps: [
    {
      title: "Conecta tus herramientas",
      desc: "Shopify, Gmail, Slack, Google Drive, Stripe y más de 90 apps se conectan en un clic, sin código.",
    },
    {
      title: "Elige tus agentes",
      desc: "Atención al cliente, pedidos, marketing, leads: activa los agentes que necesitas desde el marketplace.",
    },
    {
      title: "Enséñales cómo funciona tu negocio",
      desc: "Documentos, tarifas y reglas se convierten en la memoria de los agentes, que responden con tu información.",
    },
    {
      title: "Déjalos trabajar, día y noche",
      desc: "Los agentes responden a clientes, actualizan hojas y avisan al equipo. Tú apruebas las acciones importantes.",
    },
    {
      title: "Mide los resultados",
      desc: "Informes claros sobre conversaciones, ventas recuperadas y horas ahorradas, siempre actualizados.",
    },
  ],
  progress: "Paso {n} de 5",
};

const DE: ScrollStepsCopy = {
  eyebrow: "So arbeitet AgentCloud",
  title: "Ein Team aus Agenten, verbunden mit allem, was du nutzt",
  subtitle:
    "Von den Apps, die du schon nutzt, bis zu den Ergebnissen, die du täglich siehst: fünf Schritte und deine Agenten legen los.",
  steps: [
    {
      title: "Verbinde deine Tools",
      desc: "Shopify, Gmail, Slack, Google Drive, Stripe und über 90 Apps verbinden sich mit einem Klick, ohne Code.",
    },
    {
      title: "Wähle deine Agenten",
      desc: "Kundensupport, Bestellungen, Marketing, Leads: Aktiviere die Agenten, die du brauchst, im Marketplace.",
    },
    {
      title: "Bring ihnen dein Business bei",
      desc: "Dokumente, Preislisten und Regeln werden zum Gedächtnis der Agenten, die mit deinen Informationen antworten.",
    },
    {
      title: "Lass sie rund um die Uhr arbeiten",
      desc: "Agenten antworten Kunden, aktualisieren Tabellen und informieren dein Team. Wichtige Aktionen gibst du frei.",
    },
    {
      title: "Miss die Ergebnisse",
      desc: "Klare Berichte zu Gesprächen, zurückgewonnenen Verkäufen und gesparten Stunden, immer aktuell.",
    },
  ],
  progress: "Schritt {n} von 5",
};

const FR: ScrollStepsCopy = {
  eyebrow: "Comment travaille AgentCloud",
  title: "Une équipe d'agents, connectée à tout votre travail",
  subtitle:
    "Des apps que vous utilisez déjà aux résultats que vous voyez chaque jour : cinq étapes et vos agents sont au travail.",
  steps: [
    {
      title: "Connectez vos outils",
      desc: "Shopify, Gmail, Slack, Google Drive, Stripe et plus de 90 apps se connectent en un clic, sans code.",
    },
    {
      title: "Choisissez vos agents",
      desc: "Support client, commandes, marketing, leads : activez les agents dont vous avez besoin depuis le marketplace.",
    },
    {
      title: "Apprenez-leur votre activité",
      desc: "Documents, tarifs et règles deviennent la mémoire des agents, qui répondent avec vos propres informations.",
    },
    {
      title: "Laissez-les travailler jour et nuit",
      desc: "Les agents répondent aux clients, mettent à jour vos tableaux et alertent l'équipe. Vous validez les actions importantes.",
    },
    {
      title: "Mesurez les résultats",
      desc: "Des rapports clairs sur les conversations, les ventes récupérées et les heures gagnées, toujours à jour.",
    },
  ],
  progress: "Étape {n} sur 5",
};

const COPY: Record<string, ScrollStepsCopy> = { it: IT, en: EN, es: ES, de: DE, fr: FR };

export function scrollStepsCopy(locale: string): ScrollStepsCopy {
  return COPY[locale] ?? EN;
}
