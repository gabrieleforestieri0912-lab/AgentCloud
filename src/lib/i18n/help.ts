/**
 * Testi del Centro assistenza (/help): titoli, categorie e domande frequenti.
 *
 * Italiano e inglese sono qui; le altre lingue della piattaforma stanno in
 * `./translations/<lingua>/help.ts`. `category` è un identificativo, non un
 * testo: resta uguale in ogni lingua.
 */

import es from "./translations/es/help";
import de from "./translations/de/help";
import fr from "./translations/fr/help";
import zh from "./translations/zh/help";
import ja from "./translations/ja/help";
import ru from "./translations/ru/help";
import fi from "./translations/fi/help";
import ro from "./translations/ro/help";
import hu from "./translations/hu/help";
import ar from "./translations/ar/help";
import sk from "./translations/sk/help";
import pl from "./translations/pl/help";
import el from "./translations/el/help";

export type HelpCategoryId =
  | "getting-started"
  | "agents"
  | "integrations"
  | "credits"
  | "api"
  | "security";

export type HelpFaqItem = {
  q: string;
  a: string;
  category: HelpCategoryId;
};

export type HelpCopy = {
  badge: string;
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  clear: string;
  faqTitle: string;
  faqSubtitle: string;
  filteredBy: string;
  showAll: string;
  noResults: string;
  noResultsHint: string;
  contactTitle: string;
  contactText: string;
  contactCta: string;
  plansCta: string;
  categories: Record<HelpCategoryId, { title: string; desc: string }>;
  faqs: HelpFaqItem[];
};

const IT: HelpCopy = {
  badge: "Centro assistenza e documentazione",
  title: "Come possiamo aiutarti oggi?",
  subtitle:
    "Trova guide rapide, risposte alle domande più frequenti o contatta direttamente il nostro team.",
  searchPlaceholder: "Cerca un argomento, un'integrazione, i crediti...",
  clear: "Azzera",
  faqTitle: "Domande frequenti",
  faqSubtitle: "Le risposte alle domande più comuni",
  filteredBy: "Filtrato per: {category}",
  showAll: "Mostra tutte",
  noResults: "Nessun risultato trovato",
  noResultsHint: "Prova a cambiare termine di ricerca o esplora le categorie sopra.",
  contactTitle: "Non hai trovato quello che cerchi?",
  contactText:
    "Scrivici: ti rispondiamo entro un giorno lavorativo per configurazioni, problemi tecnici o domande commerciali.",
  contactCta: "Contatta il supporto",
  plansCta: "Vedi i piani",
  categories: {
    "getting-started": {
      title: "Primi passi",
      desc: "Guida rapida per iniziare a usare AgentCloud e configurare il tuo spazio di lavoro.",
    },
    agents: {
      title: "Agenti AI",
      desc: "Personalizzazione, istruzioni, autonomia e gestione degli agenti.",
    },
    integrations: {
      title: "Integrazioni",
      desc: "Connetti Shopify, Google, Slack, HubSpot e gli altri strumenti supportati.",
    },
    credits: {
      title: "Piani e crediti",
      desc: "Fatturazione, upgrade, consumo dei crediti e gestione dell'abbonamento.",
    },
    api: {
      title: "API e sviluppatori",
      desc: "Cosa è disponibile oggi e come richiedere integrazioni personalizzate.",
    },
    security: {
      title: "Sicurezza e privacy",
      desc: "Protezione dei dati, GDPR, gestione degli accessi e crittografia.",
    },
  },
  faqs: [
    {
      category: "getting-started",
      q: "Cos'è AgentCloud e come funziona?",
      a: "AgentCloud è una piattaforma di agenti AI pronti all'uso per vendite, assistenza clienti, marketing e operazioni. Ogni agente è specializzato in compiti specifici e si collega agli strumenti che già usi, come Shopify, Gmail, Google Calendar, Slack e HubSpot.",
    },
    {
      category: "getting-started",
      q: "Come attivo il mio primo agente?",
      a: "Crea un account, scegli un agente dal catalogo, collega le integrazioni che ti servono e completa la configurazione guidata. Non serve scrivere codice: colleghi lo store in circa 5 minuti e l'agente è subito operativo.",
    },
    {
      category: "agents",
      q: "Come personalizzo istruzioni e autonomia dell'agente?",
      a: "Dalla pagina dell'agente e dalle impostazioni puoi definire istruzioni, tono e livello di autonomia. Le azioni che modificano dati possono richiedere la tua approvazione prima di essere eseguite.",
    },
    {
      category: "agents",
      q: "Può analizzare i miei competitor e trovarmi nuovi clienti?",
      a: "Sì. L'Agente Ricerche studia i competitor della tua nicchia sul web: prezzi, servizi e recensioni, con le fonti di ogni dato. Può anche cercare clienti potenziali e piccole attività della stessa nicchia con cui collaborare, e ti consegna l'elenco con le fonti. Il contatto con loro lo decidi e lo invii tu.",
    },
    {
      category: "integrations",
      q: "Come collego Shopify o il mio account Google?",
      a: "Vai su Integrazioni, scegli il provider e autorizza l'accesso con OAuth. Ogni connessione è cifrata e revocabile in un click. L'elenco aggiornato con lo stato di ogni integrazione è nella pagina Integrazioni.",
    },
    {
      category: "credits",
      q: "Come funzionano i crediti?",
      a: "I piani a pagamento includono un monte crediti mensile; il piano Free è una prova di 7 giorni con 1.000 crediti condivisi tra tutti gli agenti. Finita la prova resti sul piano Free con l'assistente, 50 crediti al giorno. Dal menu account vedi i crediti residui e puoi passare a un piano superiore o acquistare un pacchetto.",
    },
    {
      category: "security",
      q: "I miei dati e le conversazioni sono protetti?",
      a: "Sì: il traffico è cifrato, ogni account vede solo i propri dati e le connessioni sono revocabili. I dati non vengono usati per addestrare modelli pubblici. I dettagli sono nella Privacy Policy e nei Termini.",
    },
    {
      category: "api",
      q: "Posso integrare AgentCloud tramite API o webhook?",
      a: "L'accesso API e i webhook non sono ancora disponibili per tutti. Se hai un'esigenza di integrazione personalizzata, scrivici dal form di contatto: valutiamo il caso insieme.",
    },
  ],
};

const EN: HelpCopy = {
  badge: "Help center and documentation",
  title: "How can we help you today?",
  subtitle:
    "Find quick guides, answers to common questions, or contact our team directly.",
  searchPlaceholder: "Search a topic, an integration, credits...",
  clear: "Clear",
  faqTitle: "Frequently asked questions",
  faqSubtitle: "Answers to the most common questions",
  filteredBy: "Filtered by: {category}",
  showAll: "Show all",
  noResults: "No results found",
  noResultsHint: "Try a different search term or browse the categories above.",
  contactTitle: "Didn't find what you were looking for?",
  contactText:
    "Write to us: we reply within one business day for setup, technical issues or commercial questions.",
  contactCta: "Contact support",
  plansCta: "See plans",
  categories: {
    "getting-started": {
      title: "Getting started",
      desc: "A quick guide to start using AgentCloud and set up your workspace.",
    },
    agents: {
      title: "AI agents",
      desc: "Customization, instructions, autonomy and agent management.",
    },
    integrations: {
      title: "Integrations",
      desc: "Connect Shopify, Google, Slack, HubSpot and the other supported tools.",
    },
    credits: {
      title: "Plans and credits",
      desc: "Billing, upgrades, credit usage and subscription management.",
    },
    api: {
      title: "API and developers",
      desc: "What is available today and how to request custom integrations.",
    },
    security: {
      title: "Security and privacy",
      desc: "Data protection, GDPR, access management and encryption.",
    },
  },
  faqs: [
    {
      category: "getting-started",
      q: "What is AgentCloud and how does it work?",
      a: "AgentCloud is a platform of ready-to-use AI agents for sales, customer support, marketing and operations. Each agent is specialized for specific tasks and connects to the tools you already use, such as Shopify, Gmail, Google Calendar, Slack and HubSpot.",
    },
    {
      category: "getting-started",
      q: "How do I activate my first agent?",
      a: "Create an account, pick an agent from the catalog, connect the integrations you need and complete the guided setup. No code is required: you connect your store in about 5 minutes and the agent is live right away.",
    },
    {
      category: "agents",
      q: "How do I customize instructions and autonomy?",
      a: "From the agent page and settings you can define instructions, tone and autonomy. Actions that change data can require your approval before they run.",
    },
    {
      category: "agents",
      q: "Can it analyze my competitors and find me new customers?",
      a: "Yes. The Research Agent studies the competitors in your niche on the web: prices, services and reviews, with the source for every figure. It can also look for potential customers and small businesses in the same niche to work with, and hands you the list with sources. You decide who to contact and you send the message yourself.",
    },
    {
      category: "integrations",
      q: "How do I connect Shopify or my Google account?",
      a: "Go to Integrations, choose the provider and authorize access with OAuth. Every connection is encrypted and can be revoked in one click. The current list and status is on the Integrations page.",
    },
    {
      category: "credits",
      q: "How do credits work?",
      a: "Paid plans include a monthly credit allowance; the Free plan is a 7-day trial with 1,000 credits shared across all agents. After the trial you stay on the Free plan with the assistant, 50 credits a day. From the account menu you can see remaining credits and move to a higher plan or buy a pack.",
    },
    {
      category: "security",
      q: "Are my data and conversations protected?",
      a: "Yes: traffic is encrypted, each account only sees its own data and connections can be revoked. Data is not used to train public models. Details are in the Privacy Policy and Terms.",
    },
    {
      category: "api",
      q: "Can I integrate AgentCloud through APIs or webhooks?",
      a: "API access and webhooks are not yet available to everyone. If you need a custom integration, contact us through the form: we will review it with you.",
    },
  ],
};

const COPY: Record<string, HelpCopy> = {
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

export function helpCopy(locale: string): HelpCopy {
  return COPY[locale] ?? EN;
}
