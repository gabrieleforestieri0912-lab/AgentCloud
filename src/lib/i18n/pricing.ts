import type { PlanBadge, PlanId } from "../pricing";

export type PricingCopy = {
  badge: string;
  titleA: string;
  titleB: string;
  subtitle: string;
  toggleMonthly: string;
  toggleAnnual: string;
  save: string;
  perMonth: string;
  billedAnnually: string;
  contactUs: string;
  planBadges: Record<PlanBadge, string>;
  planNames: Record<PlanId, string>;
  planDescriptions: Record<PlanId, string>;
  cta: Record<string, string>;
  features: Record<string, string>;
  comparisonTitle: string;
  comparisonSubtitle: string;
  comparisonPlanPrompt: string;
  comparisonFeatureColumn: string;
  comparisonIncluded: string;
  comparisonNotIncluded: string;
  comparisonLabels: Record<string, string>;
  comparisonDescriptions: Record<string, string>;
  comparisonValues: Record<string, string>;
  faqTitle: string;
  faq: { q: string; a: string }[];
  finalCtaTitle: string;
  finalCtaSubtitle: string;
  finalCtaPrimary: string;
  finalCtaSecondary: string;
  refundLink: string;
  reassurance: string[];
};

const IT: PricingCopy = {
  badge: "Piani",
  titleA: "Un piano per ogni",
  titleB: "fase del tuo business",
  subtitle:
    "Inizia gratis, cresci quando serve. Nessuna carta richiesta per il piano Free, disdici quando vuoi.",
  toggleMonthly: "Mensile",
  toggleAnnual: "Annuale",
  save: "Risparmi il 20%",
  perMonth: "/mese",
  billedAnnually: "fatturato annualmente",
  contactUs: "Contattaci",
  planBadges: {
    mostPopular: "Più popolare",
    bestValue: "Best value",
  },
  planNames: {
    free: "Free",
    basic: "Basic",
    pro: "Pro",
    max: "Max",
  },
  planDescriptions: {
    free: "Per provare AgentCloud con un agente e 5 messaggi gratuiti al giorno in totale.",
    basic: "Per iniziare a delegare le attività del tuo negozio con tre agenti.",
    pro: "Per usare tutti gli agenti core e aggiungere i canali WhatsApp e Instagram.",
    max: "Per gestire più negozi e canali, con SLA dedicato.",
  },
  cta: {
    startFree: "Inizia gratis",
    choosePlan: "Scegli il piano",
  },
  features: {
    freeMessages: "5 messaggi gratuiti al giorno in totale",
    agents1: "1 agente incluso",
    webChat: "Canale Web Chat",
    communitySupport: "Supporto community",
    agents3: "3 agenti a scelta del verticale",
    credits1000: "1.000 crediti al mese",
    emailChannel: "Canale Email",
    oneStore: "Collega 1 negozio",
    emailSupport: "Supporto via email",
    allCoreAgents: "Tutti gli agenti core",
    credits5000: "5.000 crediti al mese",
    whatsapp: "Canale WhatsApp",
    instagram: "Canale Instagram",
    prioritySupport: "Supporto prioritario",
    bothVerticals: "Più negozi e canali",
    credits20000: "20.000 crediti al mese",
    multiStore: "Negozi illimitati",
    autonomousAgents: "Agenti autonomi",
    dedicatedSla: "SLA dedicato",
  },
  comparisonTitle: "Confronta i piani",
  comparisonSubtitle:
    "Crediti, agenti, canali e supporto inclusi in ciascun piano.",
  comparisonPlanPrompt: "Seleziona un piano da confrontare",
  comparisonFeatureColumn: "Funzionalità",
  comparisonIncluded: "Incluso",
  comparisonNotIncluded: "Non incluso",
  comparisonLabels: {
    usage: "Messaggi gratuiti / crediti",
    agents: "Agenti inclusi",
    webChat: "Web Chat",
    email: "Email",
    whatsapp: "WhatsApp",
    instagram: "Instagram",
    stores: "Negozi collegabili",
    bothVerticals: "Più negozi e canali",
    autonomousAgents: "Agenti autonomi",
    support: "Supporto",
  },
  comparisonDescriptions: {
    usage: "5 messaggi totali al giorno nel Free; crediti mensili nei piani a pagamento.",
    agents: "Agenti utilizzabili nel verticale selezionato.",
    webChat: "Chat AgentCloud integrabile nel tuo sito.",
    email: "Gestione delle conversazioni via email.",
    whatsapp: "Canale WhatsApp.",
    instagram: "Canale Instagram.",
    stores: "Numero di negozi che puoi collegare.",
    bothVerticals: "Più negozi e canali nello stesso piano.",
    autonomousAgents: "Disponibili nel piano Max.",
    support: "Livello di assistenza incluso.",
  },
  comparisonValues: {
    allCore: "Tutti gli agenti core",
    unlimited: "Illimitati",
    community: "Community",
    email: "Email",
    priority: "Prioritario",
    dedicated: "SLA dedicato",
    daily: "al giorno",
    monthly: "al mese",
  },
  faqTitle: "Domande frequenti",
  faq: [
    {
      q: "Posso provare AgentCloud senza carta di credito?",
      a: "Sì. Il piano Free non richiede carta e resta attivo finché vuoi. Puoi passare a Basic, Pro o Max in qualsiasi momento.",
    },
    {
      q: "Come funziona il cambio di piano?",
      a: "Scegli il piano più adatto alle tue esigenze dalla sezione prezzi e completa il checkout.",
    },
    {
      q: "Posso disdire quando voglio?",
      a: "Sì. Disdici dalla dashboard: nessuna penale, il piano resta attivo fino alla fine del periodo già pagato.",
    },
    {
      q: "I dati dei miei clienti sono al sicuro?",
      a: "I token delle integrazioni sono cifrati, i dati restano isolati per account e non vengono usati per addestrare modelli.",
    },
    {
      q: "Offrite rimborsi?",
      a: "I rimborsi sono previsti nei casi indicati nella politica di rimborso (addebiti errati, malfunzionamenti o difetti del Servizio). Dopo l'attivazione l'abbonamento non è rimborsabile per semplice cambio di idea.",
    },
    {
      q: "Cosa succede se esaurisco i crediti?",
      a: "Puoi passare a un piano con più crediti mensili.",
    },
  ],
  finalCtaTitle: "Inizia a delegare oggi",
  finalCtaSubtitle:
    "Prova AgentCloud gratis con un agente e 5 messaggi al giorno in totale. Nessuna carta, nessun impegno.",
  finalCtaPrimary: "Inizia gratis",
  finalCtaSecondary: "Parla con noi",
  refundLink: "Leggi la politica di rimborso",
  reassurance: ["Nessuna carta richiesta", "Disdici quando vuoi", "Supporto in italiano"],
};

const EN: PricingCopy = {
  badge: "Pricing",
  titleA: "A plan for every",
  titleB: "stage of your business",
  subtitle:
    "Start free, upgrade when you need to. No card required for the Free plan, cancel anytime.",
  toggleMonthly: "Monthly",
  toggleAnnual: "Annual",
  save: "Save 20%",
  perMonth: "/month",
  billedAnnually: "billed annually",
  contactUs: "Contact us",
  planBadges: {
    mostPopular: "Most popular",
    bestValue: "Best value",
  },
  planNames: {
    free: "Free",
    basic: "Basic",
    pro: "Pro",
    max: "Max",
  },
  planDescriptions: {
    free: "Try AgentCloud with one agent and 5 free messages per day total.",
    basic: "Start delegating store tasks with three agents.",
    pro: "Use all core agents and add WhatsApp and Instagram channels.",
    max: "Manage multiple stores and channels, with a dedicated SLA.",
  },
  cta: {
    startFree: "Start free",
    choosePlan: "Choose plan",
  },
  features: {
    freeMessages: "5 free messages per day total",
    agents1: "1 included agent",
    webChat: "Web Chat channel",
    communitySupport: "Community support",
    agents3: "3 agents of your choice in one vertical",
    credits1000: "1,000 credits per month",
    emailChannel: "Email channel",
    oneStore: "Connect 1 store",
    emailSupport: "Email support",
    allCoreAgents: "All core agents",
    credits5000: "5,000 credits per month",
    whatsapp: "WhatsApp channel",
    instagram: "Instagram channel",
    prioritySupport: "Priority support",
    bothVerticals: "Multiple stores and channels",
    credits20000: "20,000 credits per month",
    multiStore: "Unlimited stores",
    autonomousAgents: "Autonomous agents",
    dedicatedSla: "Dedicated SLA",
  },
  comparisonTitle: "Compare plans",
  comparisonSubtitle:
    "See the credits, agents, channels, and support included with each plan.",
  comparisonPlanPrompt: "Choose a plan to compare",
  comparisonFeatureColumn: "Feature",
  comparisonIncluded: "Included",
  comparisonNotIncluded: "Not included",
  comparisonLabels: {
    usage: "Free messages / credits",
    agents: "Included agents",
    webChat: "Web Chat",
    email: "Email",
    whatsapp: "WhatsApp",
    instagram: "Instagram",
    stores: "Connected stores",
    bothVerticals: "Multiple stores and channels",
    autonomousAgents: "Autonomous agents",
    support: "Support",
  },
  comparisonDescriptions: {
    usage: "5 messages per day total on Free; monthly credits on paid plans.",
    agents: "Agents available in the selected vertical.",
    webChat: "AgentCloud chat that you can embed on your website.",
    email: "Manage conversations over email.",
    whatsapp: "WhatsApp channel.",
    instagram: "Instagram channel.",
    stores: "Number of stores you can connect.",
    bothVerticals: "More stores and channels in the same plan.",
    autonomousAgents: "Available on the Max plan.",
    support: "Support level included.",
  },
  comparisonValues: {
    allCore: "All core agents",
    unlimited: "Unlimited",
    community: "Community",
    email: "Email",
    priority: "Priority",
    dedicated: "Dedicated SLA",
    daily: "per day",
    monthly: "per month",
  },
  faqTitle: "Frequently asked questions",
  faq: [
    {
      q: "Can I try AgentCloud without a credit card?",
      a: "Yes. The Free plan requires no card and stays active as long as you want. You can move to Basic, Pro, or Max at any time.",
    },
    {
      q: "How does changing plans work?",
      a: "Choose the plan that fits your needs from the pricing section and complete checkout.",
    },
    {
      q: "Can I cancel anytime?",
      a: "Yes. Cancel from the dashboard: no penalties, your plan stays active until the end of the period you already paid.",
    },
    {
      q: "Are my customers' data safe?",
      a: "Integration tokens are encrypted, data stays isolated per account and is never used to train models.",
    },
    {
      q: "Do you offer refunds?",
      a: "Refunds are available in the cases described in the refund policy (incorrect charges, malfunctions or defects in the Service). Once activated, a subscription is not refundable for a simple change of mind.",
    },
    {
      q: "What happens if I run out of credits?",
      a: "You can move to a plan with more monthly credits.",
    },
  ],
  finalCtaTitle: "Start delegating today",
  finalCtaSubtitle:
    "Try AgentCloud free with one agent and 5 messages per day total. No card, no commitment.",
  finalCtaPrimary: "Start free",
  finalCtaSecondary: "Talk to us",
  refundLink: "Read the refund policy",
  reassurance: ["No card required", "Cancel anytime", "Support in English"],
};

export function pricingCopy(locale: string): PricingCopy {
  if (locale === "it") return IT;
  return EN;
}
