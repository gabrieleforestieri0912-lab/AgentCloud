import type { ComparisonGroup, PlanBadge, PlanId } from "../pricing";
import es from "./translations/es/pricing";
import de from "./translations/de/pricing";
import fr from "./translations/fr/pricing";
import zh from "./translations/zh/pricing";
import ja from "./translations/ja/pricing";
import ru from "./translations/ru/pricing";
import fi from "./translations/fi/pricing";
import ro from "./translations/ro/pricing";
import hu from "./translations/hu/pricing";
import ar from "./translations/ar/pricing";
import sk from "./translations/sk/pricing";
import pl from "./translations/pl/pricing";
import el from "./translations/el/pricing";

export type PricingCopy = {
  badge: string;
  titleA: string;
  titleB: string;
  subtitle: string;
  creditsExplanation: string;
  toggleMonthly: string;
  toggleAnnual: string;
  save: string;
  perMonth: string;
  billedAnnually: string;
  contactUs: string;
  planBadges: Record<PlanBadge, string>;
  /** "Tutto di {plan}, più:" — {plan} è il nome del piano incluso. */
  everythingIn: string;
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
  comparisonGroups: Record<ComparisonGroup, string>;
  comparisonLabels: Record<string, string>;
  comparisonDescriptions: Record<string, string>;
  comparisonValues: Record<string, string>;
  compareAllLink: string;
  pageTitle: string;
  pageSubtitle: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  finalCtaTitle: string;
  finalCtaSubtitle: string;
  finalCtaPrimary: string;
  finalCtaSecondary: string;
  refundLink: string;
  cancelAnytimeOneClick: string;
  reassurance: string[];
  /** Selettore dei 3 agenti del Basic, prima del checkout. */
  basicPicker: {
    title: string;
    subtitle: string;
    /** {n} scelti su {max}. */
    selected: string;
    continue: string;
    cancel: string;
  };
};

const IT: PricingCopy = {
  badge: "Piani",
  titleA: "Un piano per ogni",
  titleB: "fase del tuo business",
  subtitle:
    "Inizia gratis con 7 giorni di prova completa, cresci quando serve. Nessuna carta richiesta, disdici quando vuoi.",
  creditsExplanation:
    "1 credito = 1 messaggio dell'agente (esempio: 1.000 crediti ≈ 1.000 risposte ai clienti).",
  toggleMonthly: "Mensile",
  toggleAnnual: "Annuale",
  save: "-20%",
  perMonth: "/mese",
  billedAnnually: "fatturato annualmente",
  contactUs: "Contattaci",
  planBadges: {
    recommended: "Consigliato",
  },
  everythingIn: "Tutto di {plan}, più:",
  planNames: {
    free: "Free",
    basic: "Basic",
    pro: "Pro",
    max: "Max",
  },
  planDescriptions: {
    free: "Prova tutto per 7 giorni, senza carta.",
    basic: "Per iniziare con tre agenti.",
    pro: "Tutti gli agenti, su tutti i canali.",
    max: "Per chi gestisce più negozi.",
  },
  cta: {
    startFree: "Inizia gratis",
    choosePlan: "Scegli il piano",
  },
  features: {
    trial7Days: "7 giorni di prova",
    freeAfterTrial: "Poi l'assistente gratis, 50 crediti al giorno",
    allFeaturesIncluded: "Tutte le funzioni",
    noCardRequired: "Nessuna carta richiesta",
    cancelAnytime: "Disdici quando vuoi in 1 click",
    freeMessages: "1.000 crediti",
    agents1: "1 agente incluso",
    webChat: "Canale Web Chat",
    communitySupport: "Supporto community",
    agents3: "3 agenti a scelta",
    webChatAndEmail: "Chat sul sito ed email",
    allAgents: "Tutti gli agenti",
    whatsappAndInstagram: "WhatsApp e Instagram (in arrivo)",
    dedicatedSupport: "Assistenza dedicata",
    credits1000: "1.000 crediti al mese",
    emailChannel: "Canale Email",
    oneStore: "1 negozio",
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
  comparisonGroups: {
    usage: "Uso",
    channels: "Canali e negozi",
    tools: "Strumenti inclusi",
    billing: "Fatturazione e supporto",
  },
  comparisonLabels: {
    usage: "Prova / crediti mensili",
    brain: "Business Brain",
    approvals: "Approvazioni",
    schedules: "Attività programmate",
    connections: "Collegamenti alle tue app",
    runs: "Storico attività e costi",
    annual: "Pagamento annuale",
    cancel: "Disdetta",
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
    usage: "7 giorni di prova completa nel Free; crediti mensili nei piani a pagamento.",
    agents: "Agenti utilizzabili nel verticale selezionato.",
    webChat: "Chat AgentCloud integrabile nel tuo sito.",
    email: "Gestione delle conversazioni via email.",
    whatsapp: "Canale WhatsApp.",
    instagram: "Canale Instagram.",
    stores: "Numero di negozi che puoi collegare.",
    bothVerticals: "Più negozi e canali nello stesso piano.",
    autonomousAgents: "Lavorano da soli su più passaggi, senza che tu avvii ogni richiesta.",
    support: "Livello di assistenza incluso.",
    brain: "Le informazioni sulla tua attività che gli agenti usano in ogni risposta.",
    approvals: "Le azioni verso clienti e altre app aspettano il tuo ok.",
    schedules: "Gli agenti lavorano da soli a giorni e orari fissi.",
    connections: "Gmail, Shopify, Google Calendar e le altre app che usi.",
    runs: "Cosa ha fatto ogni agente e quanti crediti ha usato.",
    annual: "Paghi una volta l'anno e risparmi rispetto al mensile.",
    cancel: "Il piano resta attivo fino alla fine del periodo pagato.",
  },
  comparisonValues: {
    comingSoon: "In arrivo",
    trial7Days: "1.000 crediti in 7 giorni",
    allCore: "Tutti gli agenti core",
    unlimited: "Illimitati",
    community: "Community",
    email: "Email",
    priority: "Prioritario",
    dedicated: "Assistenza dedicata",
    daily: "al giorno",
    monthly: "al mese",
    notApplicable: "—",
    annualDiscount: "-20%",
    nothingToCancel: "Niente da disdire",
    oneClick: "In 1 click",
  },
  compareAllLink: "Confronta tutti i piani",
  pageTitle: "Prezzi degli agenti AI: piani e crediti",
  pageSubtitle:
    "Prova tutto gratis per 7 giorni, poi scegli quanti crediti e canali ti servono. Nessuna carta per iniziare.",
  faqTitle: "Domande frequenti",
  faq: [
    {
      q: "Posso provare AgentCloud senza carta di credito?",
      a: "Sì. Il piano Free offre 7 giorni di prova completa senza carta di credito, con 1.000 crediti e tutte le funzionalità. Puoi passare a Basic, Pro o Max in qualsiasi momento.",
    },
    {
      q: "Cosa succede quando finisce la prova?",
      a: "Il tuo account passa al piano Free e resta attivo: chat, dati e impostazioni restano disponibili e continui a scrivere all'assistente, 50 crediti al giorno. Per usare gli altri agenti scegli un piano. Non ci sono addebiti automatici, perché la prova non chiede la carta.",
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
      a: "I token delle integrazioni sono cifrati, i dati restano isolati per account e non li usiamo per addestrare modelli.",
    },
    {
      q: "Offrite rimborsi?",
      a: "Sì. Hai 14 giorni dal primo acquisto per ripensarci: ti rimborsiamo per intero, senza chiederti un motivo. Dopo, rimborsiamo addebiti errati, disservizi e difetti, come indicato nella politica di rimborso.",
    },
    {
      q: "Cosa succede se esaurisco i crediti?",
      a: "Gli agenti si fermano fino al rinnovo: niente addebiti extra. Se ti servono prima, passa a un piano con più crediti mensili.",
    },
  ],
  finalCtaTitle: "Inizia a delegare oggi",
  finalCtaSubtitle:
    "Prova AgentCloud gratis per 7 giorni con tutte le funzionalità incluse. Nessuna carta, nessun impegno.",
  finalCtaPrimary: "Inizia gratis",
  finalCtaSecondary: "Parla con noi",
  refundLink: "Leggi la politica di rimborso",
  cancelAnytimeOneClick: "Disdici quando vuoi in 1 click",
  reassurance: ["Nessuna carta richiesta", "Disdici quando vuoi", "Supporto in italiano"],
  basicPicker: {
    title: "Scegli i tuoi 3 agenti",
    subtitle: "Il piano Basic include 3 agenti a scelta. Puoi passare a Pro quando vuoi per averli tutti.",
    selected: "{n} di {max} scelti",
    continue: "Continua al pagamento",
    cancel: "Annulla",
  },
};

const EN: PricingCopy = {
  badge: "Pricing",
  titleA: "A plan for every",
  titleB: "stage of your business",
  subtitle:
    "Start free with a 7-day full trial, upgrade when you need to. No card required, cancel anytime.",
  creditsExplanation:
    "1 credit = 1 agent message (example: 1,000 credits ≈ 1,000 customer replies).",
  toggleMonthly: "Monthly",
  toggleAnnual: "Annual",
  save: "-20%",
  perMonth: "/month",
  billedAnnually: "billed annually",
  contactUs: "Contact us",
  planBadges: {
    recommended: "Recommended",
  },
  everythingIn: "Everything in {plan}, plus:",
  planNames: {
    free: "Free",
    basic: "Basic",
    pro: "Pro",
    max: "Max",
  },
  planDescriptions: {
    free: "Try everything for 7 days, no card.",
    basic: "Get started with three agents.",
    pro: "Every agent, on every channel.",
    max: "For running several stores.",
  },
  cta: {
    startFree: "Start free",
    choosePlan: "Choose plan",
  },
  features: {
    trial7Days: "7-day trial",
    freeAfterTrial: "Then the assistant for free, 50 credits a day",
    allFeaturesIncluded: "Every feature",
    noCardRequired: "No card required",
    cancelAnytime: "Cancel anytime in 1 click",
    freeMessages: "1,000 credits",
    agents1: "1 included agent",
    webChat: "Web Chat channel",
    communitySupport: "Community support",
    agents3: "3 agents of your choice",
    webChatAndEmail: "Website chat and email",
    allAgents: "All agents",
    whatsappAndInstagram: "WhatsApp and Instagram (coming soon)",
    dedicatedSupport: "Dedicated support",
    credits1000: "1,000 credits per month",
    emailChannel: "Email channel",
    oneStore: "1 store",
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
  comparisonGroups: {
    usage: "Usage",
    channels: "Channels and stores",
    tools: "Included tools",
    billing: "Billing and support",
  },
  comparisonLabels: {
    usage: "Trial / monthly credits",
    brain: "Business Brain",
    approvals: "Approvals",
    schedules: "Scheduled tasks",
    connections: "Connections to your apps",
    runs: "Activity history and costs",
    annual: "Annual billing",
    cancel: "Cancellation",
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
    usage: "7-day full trial on Free; monthly credits on paid plans.",
    agents: "Agents available in the selected vertical.",
    webChat: "AgentCloud chat that you can embed on your website.",
    email: "Manage conversations over email.",
    whatsapp: "WhatsApp channel.",
    instagram: "Instagram channel.",
    stores: "Number of stores you can connect.",
    bothVerticals: "More stores and channels in the same plan.",
    autonomousAgents: "They work through several steps on their own, without you starting each request.",
    support: "Support level included.",
    brain: "The details about your business that agents use in every reply.",
    approvals: "Actions that reach customers or other apps wait for your OK.",
    schedules: "Agents work on their own on set days and times.",
    connections: "Gmail, Shopify, Google Calendar and the other apps you use.",
    runs: "What each agent did and how many credits it used.",
    annual: "Pay once a year and save compared to monthly.",
    cancel: "Your plan stays active until the end of the paid period.",
  },
  comparisonValues: {
    comingSoon: "Coming soon",
    trial7Days: "1,000 credits over 7 days",
    allCore: "All core agents",
    unlimited: "Unlimited",
    community: "Community",
    email: "Email",
    priority: "Priority",
    dedicated: "Dedicated support",
    daily: "per day",
    monthly: "per month",
    notApplicable: "—",
    annualDiscount: "-20%",
    nothingToCancel: "Nothing to cancel",
    oneClick: "In 1 click",
  },
  compareAllLink: "Compare all plans",
  pageTitle: "AI agent pricing: plans and credits",
  pageSubtitle:
    "Try everything free for 7 days, then pick the credits and channels you need. No card to start.",
  faqTitle: "Frequently asked questions",
  faq: [
    {
      q: "Can I try AgentCloud without a credit card?",
      a: "Yes. The Free plan gives you a 7-day full trial with 1,000 credits and every feature, no credit card required. You can upgrade to Basic, Pro, or Max anytime.",
    },
    {
      q: "What happens when the trial ends?",
      a: "Your account moves to the Free plan and stays active: chats, data and settings remain available and you can keep messaging the assistant, 50 credits a day. To use the other agents, choose a plan. There are no automatic charges, because the trial doesn't ask for a card.",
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
      a: "Integration tokens are encrypted, data stays isolated per account and we never use it to train models.",
    },
    {
      q: "Do you offer refunds?",
      a: "Yes. You have 14 days from your first purchase to change your mind: we refund you in full, no questions asked. After that, we refund incorrect charges, outages and defects, as set out in the refund policy.",
    },
    {
      q: "What happens if I run out of credits?",
      a: "The agents pause until your plan renews: no extra charges. If you need them sooner, move to a plan with more monthly credits.",
    },
  ],
  finalCtaTitle: "Start delegating today",
  finalCtaSubtitle:
    "Try AgentCloud free for 7 days with all features included. No card, no commitment.",
  finalCtaPrimary: "Start free",
  finalCtaSecondary: "Talk to us",
  refundLink: "Refund policy",
  cancelAnytimeOneClick: "Cancel anytime in 1 click",
  reassurance: ["No card required", "Cancel anytime", "Support in English"],
  basicPicker: {
    title: "Pick your 3 agents",
    subtitle: "The Basic plan includes 3 agents of your choice. Move to Pro anytime to get them all.",
    selected: "{n} of {max} selected",
    continue: "Continue to payment",
    cancel: "Cancel",
  },
};

const COPY: Record<string, PricingCopy> = {
  it: IT,
  en: EN,
  es,
  de,
  fr,
  zh,
  ja,
  ru,
  fi,
  ro,
  hu,
  ar,
  sk,
  pl,
  el,
};

export function pricingCopy(locale: string): PricingCopy {
  return COPY[locale] ?? EN;
}
