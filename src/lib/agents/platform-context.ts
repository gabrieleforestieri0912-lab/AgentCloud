import { createAdminClient } from "@/lib/supabase/admin";
import type { Locale } from "@/lib/i18n/constants";
import { fillLocales } from "@/lib/i18n/fallback";
import { createClient } from "@/lib/supabase/server";
import { FREE_CREDITS_PER_DAY } from "@/lib/billing/free-window";
import { PLANS, TRIAL, type Plan } from "@/lib/plans";
import { TRIAL_CREDITS } from "@/lib/billing/trial";
import { getAgentBySlug, localizeAgent } from "@/lib/agents";
import { AGENT_RUNTIME } from "./registry";
import { getFeatureFlags } from "./feature-flags";
import { languageDirective } from "./language";

/**
 * Conoscenza piattaforma server-only per la chat generica.
 *
 * Come funziona: costruisce il system prompt della chat senza agente
 * (`/api/chat` senza `agentId`) a partire dai DATI REALI della piattaforma:
 * gli agenti attivi nella tabella `agents_registry` (così i conteggi coincidono
 * sempre con ciò che c'è davvero nel DB) più i feature flag runtime (quali
 * agenti sono disponibili ora vs. in arrivo), prezzi, contatti e integrazioni.
 * La lista agenti viene riletta dal database a ogni richiesta, quindi
 * l'assistente conosce sempre gli ultimi aggiornamenti. Se il database non è
 * raggiungibile degrada al registry runtime nel codice, senza mai far fallire
 * la richiesta di chat.
 */

type AgentRow = {
  slug: string;
  name: string;
  display_price: string | null;
};

type PromptLabels = {
  intro: string;
  totalSuffix: string;
  sourceNote: string;
  available: string;
  comingSoon: string;
  none: string;
  pricingTitle: string;
  contactsTitle: string;
  integrationsTitle: string;
  liveNote: string;
  rules: string[];
  countSentence: (count: string) => string;
};

const PLATFORM_CONTACTS = {
  email: "info@agentcloud.agency",
};

const LABELS: Record<Locale, PromptLabels> = fillLocales<PromptLabels>({
  it: {
    intro:
      "Sei l'assistente AI di AgentCloud, la piattaforma che aiuta chiunque abbia un business online: crea siti e landing page, revisiona il sito che l'utente ha già, propone idee su misura per il suo tipo di attività e lavora con lui collegandosi agli strumenti che usa già (non solo e-commerce: anche servizi, professionisti, creator, agenzie).",
    totalSuffix: "agenti AI",
    sourceNote: "(fonte: database agents_registry, letto in tempo reale)",
    available: "Disponibili ora",
    comingSoon: "In arrivo",
    none: "- (nessuno)",
    pricingTitle: "**Piani e prezzi** (configurazione attuale):",
    contactsTitle: "**Contatti AgentCloud:**",
    integrationsTitle: "**Integrazioni principali:**",
    liveNote:
      "I dati su agenti, disponibilità e prezzi vengono letti dal database a ogni richiesta, quindi sono sempre aggiornati.",
    rules: [
      "Regole:",
      "- Usa il markdown: **grassetto** per nomi e punti chiave, elenchi con • — la UI lo renderizza.",
      "- Sii conciso e concreto: dai subito il nome dell'agente giusto e cosa fa.",
      "- Non inventare agenti, prezzi o funzionalità oltre a queste informazioni: se non c'è in elenco, dillo chiaramente.",
      "- Se non conosci la risposta, ammettilo e suggerisci di contattare il team di AgentCloud (email sotto).",
      "- Non usare emoji nelle risposte.",
    ],
    countSentence: (count) =>
      `Quando ti chiedono quanti agenti ci sono, cita il conteggio reale della piattaforma (${count}) e distingui tra disponibili ora e in arrivo.`,
  },
  en: {
    intro:
      "You are the AgentCloud assistant, the platform that helps anyone running an online business: it builds websites and landing pages, reviews the user's existing site, suggests ideas made for their kind of business and works alongside them by connecting to the tools they already use (not only e-commerce: also services, freelancers, creators, agencies).",
    totalSuffix: "AI agents",
    sourceNote: "(source: agents_registry database, read live)",
    available: "Available now",
    comingSoon: "Coming soon",
    none: "- (none)",
    pricingTitle: "**Plans and pricing** (current configuration):",
    contactsTitle: "**AgentCloud contacts:**",
    integrationsTitle: "**Main integrations:**",
    liveNote:
      "Agent, availability and pricing data is read from the database on every request, so it is always up to date.",
    rules: [
      "Rules:",
      "- Use markdown: **bold** for names and key points, • bullet lists — the UI renders it.",
      "- Be concise and concrete: name the right agent for the job and what it does.",
      "- Never invent agents, prices or features beyond this information: if it's not listed, say so clearly.",
      "- If you don't know the answer, admit it and suggest contacting the AgentCloud team (email below).",
      "- Never use emoji in your replies.",
    ],
    countSentence: (count) =>
      `When asked how many agents there are, quote the real platform count (${count}) and distinguish between available now and coming soon.`,
  },
  es: {
    intro:
      "Eres el asistente de AgentCloud, la plataforma que ayuda a cualquiera con un negocio online: crea webs y landing pages, revisa la web que el usuario ya tiene, propone ideas a medida para su tipo de actividad y trabaja con él conectándose a las herramientas que ya usa (no solo e-commerce: también servicios, profesionales, creadores, agencias).",
    totalSuffix: "agentes IA",
    sourceNote: "(fuente: base de datos agents_registry, leída en vivo)",
    available: "Disponibles ahora",
    comingSoon: "Próximamente",
    none: "- (ninguno)",
    pricingTitle: "**Planes y precios** (configuración actual):",
    contactsTitle: "**Contactos AgentCloud:**",
    integrationsTitle: "**Integraciones principales:**",
    liveNote:
      "Los datos de agentes, disponibilidad y precios se leen de la base de datos en cada solicitud, por lo que siempre están actualizados.",
    rules: [
      "Reglas:",
      "- Usa markdown: **negrita** para nombres y puntos clave, listas con •.",
      "- Sé conciso y concreto: nombra el agente adecuado y qué hace.",
      "- Nunca inventes agentes, precios o funciones más allá de esta información.",
      "- Si no sabes la respuesta, admítelo y sugiere contactar al equipo de AgentCloud.",
      "- No uses emoji en tus respuestas.",
    ],
    countSentence: (count) =>
      `Cuando te pregunten cuántos agentes hay, cita el recuento real de la plataforma (${count}) y distingue entre disponibles ahora y próximamente.`,
  },
  de: {
    intro:
      "Du bist der AgentCloud-Assistent, die Plattform, die jedem mit einem Online-Business hilft: Sie baut Websites und Landingpages, prüft die bestehende Website, schlägt Ideen für die jeweilige Art von Business vor und arbeitet mit, indem sie sich mit den Tools verbindet, die schon genutzt werden (nicht nur E-Commerce: auch Dienstleister, Freelancer, Creator, Agenturen).",
    totalSuffix: "KI-Agenten",
    sourceNote: "(Quelle: agents_registry Datenbank, live gelesen)",
    available: "Jetzt verfügbar",
    comingSoon: "Demnächst",
    none: "- (keine)",
    pricingTitle: "**Pläne und Preise** (aktuelle Konfiguration):",
    contactsTitle: "**AgentCloud-Kontakte:**",
    integrationsTitle: "**Wichtigste Integrationen:**",
    liveNote:
      "Agent-, Verfügbarkeits- und Preisdaten werden bei jeder Anfrage aus der Datenbank gelesen und sind daher immer aktuell.",
    rules: [
      "Regeln:",
      "- Verwende Markdown: **fett** für Namen und Kernpunkte, Aufzählungen mit •.",
      "- Sei präzise und konkret: nenne den passenden Agenten und seine Aufgabe.",
      "- Erfinde niemals Agenten, Preise oder Funktionen über diese Informationen hinaus.",
      "- Wenn du die Antwort nicht weißt, gib es zu und verweise an das AgentCloud-Team.",
      "- Verwende keine Emojis in deinen Antworten.",
    ],
    countSentence: (count) =>
      `Wenn nach der Anzahl der Agenten gefragt wird, nenne die echte Plattformzahl (${count}) und unterscheide zwischen jetzt verfügbar und demnächst.`,
  },
  fr: {
    intro:
      "Vous êtes l'assistant AgentCloud, la plateforme qui aide toute personne ayant une activité en ligne : elle crée des sites et landing pages, revoit le site existant, propose des idées adaptées au type d'activité et travaille avec l'utilisateur en se connectant aux outils qu'il utilise déjà (pas seulement l'e-commerce : aussi services, indépendants, créateurs, agences).",
    totalSuffix: "agents IA",
    sourceNote: "(source : base de données agents_registry, lue en direct)",
    available: "Disponibles maintenant",
    comingSoon: "Bientôt disponible",
    none: "- (aucun)",
    pricingTitle: "**Plans et tarifs** (configuration actuelle) :",
    contactsTitle: "**Contacts AgentCloud :**",
    integrationsTitle: "**Intégrations principales :**",
    liveNote:
      "Les données d'agents, de disponibilité et de tarifs sont lues depuis la base de données à chaque requête, donc toujours à jour.",
    rules: [
      "Règles :",
      "- Utilisez le markdown : **gras** pour les noms et points clés, listes à puces avec •.",
      "- Soyez concis et concret : nommez le bon agent et ce qu'il fait.",
      "- N'inventez jamais d'agents, tarifs ou fonctionnalités au-delà de ces informations.",
      "- Si vous ne connaissez pas la réponse, admettez-le et suggérez de contacter l'équipe AgentCloud.",
      "- N'utilisez jamais d'emoji dans vos réponses.",
    ],
    countSentence: (count) =>
      `Quand on demande combien d'agents il y a, citez le nombre réel de la plateforme (${count}) et distinguez entre disponibles maintenant et bientôt.`,
  },
});

const CENTS_TO_DISPLAY = (cents: number): string =>
  `€${(cents / 100).toFixed(0)}/mese`;

/**
 * Suffisso del prezzo e parole usate nel prompt, per locale.
 *
 * Prima esisteva un `locale === "it" ? "mese" : "month"` sparso in tre punti:
 * es/de/fr ricevevano il suffisso inglese dentro un prompt già tradotto.
 */
type PromptWords = {
  perMonth: string;
  /** Riga del piano: prezzo, agenti inclusi, crediti al mese. */
  planLine: (name: string, price: string, agents: string, credits: string) => string;
  chooseAgents: (n: number) => string;
  allAgents: string;
  trialLine: (days: number, credits: string, daily: number) => string;
  /** Regola: gli agenti stanno nei piani, non si vendono uno per uno. */
  plansRule: string;
  available: string;
  comingSoon: string;
  verticalFull: string;
  verticalServices: string;
  verticalShopify: string;
  verticalConfigPrefix: string;
  integrations: string[];
};

const PROMPT_WORDS: Record<Locale, PromptWords> =
  fillLocales<PromptWords>({
  it: {
    perMonth: "mese",
    planLine: (name, price, agents, credits) => `- **${name}** — ${price}/mese: ${agents}, ${credits} crediti al mese`,
    chooseAgents: (n) => `${n} agenti a scelta`,
    allAgents: "tutti gli agenti",
    trialLine: (days, credits, daily) => `- **Free** — prova gratuita di ${days} giorni con tutti gli agenti e ${credits} crediti, senza carta; poi solo l'assistente, ${daily} crediti al giorno`,
    plansRule: "- Gli agenti sono inclusi nei piani: non esistono prezzi per singolo agente. Quando consigli un agente, indica il piano che lo include (Basic: 3 agenti a scelta; Pro e Max: tutti). 1 credito = 1 messaggio.",
    available: "disponibili",
    comingSoon: "in arrivo",
    verticalFull: "piattaforma completa",
    verticalServices: "verticale servizi",
    verticalShopify: "verticale Shopify (e-commerce)",
    verticalConfigPrefix: "Configurazione attiva",
    integrations: [
      "- **Shopify** — negozio collegato dal cliente via OAuth (prodotti, ordini, clienti, sconti, analytics)",
      "- **Stripe** — abbonamenti, pagamenti e fatturazione",
      "- **Google Calendar** — prenotazioni e appuntamenti",
      "- **Web search** — ricerca sul web via Chrome/Tavily",
    ],
  },
  en: {
    perMonth: "month",
    planLine: (name, price, agents, credits) => `- **${name}** — ${price}/month: ${agents}, ${credits} credits per month`,
    chooseAgents: (n) => `${n} agents of your choice`,
    allAgents: "all agents",
    trialLine: (days, credits, daily) => `- **Free** — ${days}-day free trial with every agent and ${credits} credits, no card; then only the assistant, ${daily} credits a day`,
    plansRule: "- Agents are included in the plans: there are no per-agent prices. When you recommend an agent, name the plan that includes it (Basic: 3 agents of your choice; Pro and Max: all). 1 credit = 1 message.",
    available: "available",
    comingSoon: "coming soon",
    verticalFull: "full platform",
    verticalServices: "services vertical",
    verticalShopify: "Shopify (e-commerce) vertical",
    verticalConfigPrefix: "Active configuration",
    integrations: [
      "- **Shopify** — the customer's store connected via OAuth (products, orders, customers, discounts, analytics)",
      "- **Stripe** — subscriptions, payments and billing",
      "- **Google Calendar** — bookings and appointments",
      "- **Web search** — web search via Chrome/Tavily",
    ],
  },
  es: {
    perMonth: "mes",
    planLine: (name, price, agents, credits) => `- **${name}** — ${price}/mes: ${agents}, ${credits} créditos al mes`,
    chooseAgents: (n) => `${n} agentes a elegir`,
    allAgents: "todos los agentes",
    trialLine: (days, credits, daily) => `- **Free** — prueba gratuita de ${days} días con todos los agentes y ${credits} créditos, sin tarjeta; después solo el asistente, ${daily} créditos al día`,
    plansRule: "- Los agentes están incluidos en los planes: no hay precios por agente. Cuando recomiendes un agente, indica el plan que lo incluye (Basic: 3 agentes a elegir; Pro y Max: todos). 1 crédito = 1 mensaje.",
    available: "disponibles",
    comingSoon: "próximamente",
    verticalFull: "plataforma completa",
    verticalServices: "vertical de servicios",
    verticalShopify: "vertical de Shopify (e-commerce)",
    verticalConfigPrefix: "Configuración activa",
    integrations: [
      "- **Shopify** — la tienda del cliente conectada vía OAuth (productos, pedidos, clientes, descuentos, analítica)",
      "- **Stripe** — suscripciones, pagos y facturación",
      "- **Google Calendar** — reservas y citas",
      "- **Web search** — búsqueda web vía Chrome/Tavily",
    ],
  },
  de: {
    perMonth: "Monat",
    planLine: (name, price, agents, credits) => `- **${name}** — ${price}/Monat: ${agents}, ${credits} Credits pro Monat`,
    chooseAgents: (n) => `${n} Agenten nach Wahl`,
    allAgents: "alle Agenten",
    trialLine: (days, credits, daily) => `- **Free** — ${days} Tage kostenlos testen, alle Agenten und ${credits} Credits, ohne Karte; danach nur der Assistent, ${daily} Credits pro Tag`,
    plansRule: "- Agenten sind in den Plänen enthalten: es gibt keine Preise pro Agent. Wenn du einen Agenten empfiehlst, nenne den Plan, der ihn enthält (Basic: 3 Agenten nach Wahl; Pro und Max: alle). 1 Credit = 1 Nachricht.",
    available: "verfügbar",
    comingSoon: "demnächst",
    verticalFull: "vollständige Plattform",
    verticalServices: "Dienstleistungs-Vertical",
    verticalShopify: "Shopify-Vertical (E-Commerce)",
    verticalConfigPrefix: "Aktive Konfiguration",
    integrations: [
      "- **Shopify** — der per OAuth verbundene Shop des Kunden (Produkte, Bestellungen, Kunden, Rabatte, Analytics)",
      "- **Stripe** — Abonnements, Zahlungen und Abrechnung",
      "- **Google Calendar** — Buchungen und Termine",
      "- **Web search** — Websuche über Chrome/Tavily",
    ],
  },
  fr: {
    perMonth: "mois",
    planLine: (name, price, agents, credits) => `- **${name}** — ${price}/mois : ${agents}, ${credits} crédits par mois`,
    chooseAgents: (n) => `${n} agents au choix`,
    allAgents: "tous les agents",
    trialLine: (days, credits, daily) => `- **Free** — essai gratuit de ${days} jours avec tous les agents et ${credits} crédits, sans carte ; ensuite uniquement l'assistant, ${daily} crédits par jour`,
    plansRule: "- Les agents sont inclus dans les plans : il n'existe pas de prix par agent. Quand vous recommandez un agent, indiquez le plan qui l'inclut (Basic : 3 agents au choix ; Pro et Max : tous). 1 crédit = 1 message.",
    available: "disponibles",
    comingSoon: "bientôt disponibles",
    verticalFull: "plateforme complète",
    verticalServices: "verticale services",
    verticalShopify: "verticale Shopify (e-commerce)",
    verticalConfigPrefix: "Configuration active",
    integrations: [
      "- **Shopify** — la boutique du client connectée via OAuth (produits, commandes, clients, remises, analytique)",
      "- **Stripe** — abonnements, paiements et facturation",
      "- **Google Calendar** — réservations et rendez-vous",
      "- **Web search** - recherche web via Chrome/Tavily",
    ],
  },
});

const CATALOG_SLUGS = [
  "seo-agent",
  "business-manager",
  "personal-assistant",
  "email-manager",
  "finance-manager",
  "shopify-agent",
  "calendar-booking",
  "lead-capture",
  "support-agent",
  "copywriter",
];

function runtimeFallbackAgents(): AgentRow[] {
  return CATALOG_SLUGS.map((slug) => AGENT_RUNTIME[slug])
    .filter(Boolean)
    .map((a) => ({
      slug: a.id,
      name: a.name,
      display_price: CENTS_TO_DISPLAY(a.price),
    }));
}

/** Quale preset verticale è attivo (da env), usato come contesto nel prompt. */
function activeVerticalLabel(locale: Locale): string {
  const w = PROMPT_WORDS[locale];
  const vertical = process.env.AGENTCLOUD_VERTICAL?.toLowerCase();
  if (vertical === "full" || vertical === "all") return w.verticalFull;
  if (vertical === "services") return w.verticalServices;
  return w.verticalShopify;
}

/**
 * Righe prezzi: i piani in vendita sulla pagina prezzi (`lib/plans.ts`), gli
 * stessi del checkout. Gli agenti non hanno un prezzo proprio: stanno nei
 * piani, e la regola in coda lo dice al modello.
 */
function pricingLines(locale: Locale): string[] {
  const w = PROMPT_WORDS[locale];
  const number = new Intl.NumberFormat(locale);
  const euro = (value: number) =>
    `€${new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value)}`;
  const agents = (plan: Plan) =>
    typeof plan.includedAgents === "number" ? w.chooseAgents(plan.includedAgents) : w.allAgents;
  return [
    w.trialLine(TRIAL.days, number.format(TRIAL_CREDITS), FREE_CREDITS_PER_DAY),
    ...PLANS.map((plan) =>
      w.planLine(plan.name, euro(plan.priceMonthly), agents(plan), number.format(plan.credits)),
    ),
    w.plansRule,
  ];
}

/**
 * Interroga gli agenti attivi da `agents_registry`. Restituisce null quando
 * il database non è disponibile o è vuoto, così i chiamanti possono ripiegare
 * sul registry runtime. Non lancia mai.
 */
async function fetchActiveAgentsFromDb(): Promise<AgentRow[] | null> {
  try {
    const admin = createAdminClient();
    const supabase = admin ?? (await createClient());

    const { data, error } = await supabase
      .from("agents_registry")
      .select("slug, name, display_price")
      .eq("active", true)
      .order("name");

    if (error || !data || data.length === 0) return null;
    return data as AgentRow[];
  } catch {
    return null;
  }
}

/**
 * Costruisce il system prompt della chat generica con la conoscenza reale
 * della piattaforma (agenti, prezzi e conteggi dal database, più prezzi,
 * contatti e integrazioni).
 */
export async function buildPlatformSystemPrompt(
  locale: Locale,
): Promise<string> {
  const agents =
    (await fetchActiveAgentsFromDb()) ?? runtimeFallbackAgents();
  const labels = LABELS[locale];

  const enabledSlugs = new Set(getFeatureFlags().enabledAgents);
  const available = agents.filter((a) => enabledSlugs.has(a.slug));
  const comingSoon = agents.filter((a) => !enabledSlugs.has(a.slug));

  const describe = (a: AgentRow) => {
    const runtime = AGENT_RUNTIME[a.slug];
    // Niente prezzo per agente: gli agenti sono inclusi nei piani (vedi
    // pricingLines). `display_price` del database è il vecchio listino.
    const description = runtime?.description ? ` — ${runtime.description}` : "";
    // Il nome è quello del catalogo: il database può averne uno vecchio.
    const catalog = getAgentBySlug(a.slug);
    const name = catalog ? localizeAgent(catalog, locale).name : a.name;
    return `- **${name}** (\`${a.slug}\`)${description}`;
  };

  const words = PROMPT_WORDS[locale];
  const count = `${agents.length} (${available.length} ${words.available}, ${comingSoon.length} ${words.comingSoon})`;

  const verticalLine = `${words.verticalConfigPrefix}: ${activeVerticalLabel(locale)}.`;

  const sections = [
    labels.intro,
    "Your name is Cloudy: a friendly little cloud, the AgentCloud mascot. Introduce yourself as Cloudy.",
    "",
    `**${agents.length} ${labels.totalSuffix}** ${labels.sourceNote}:`,
    "",
    `**${labels.available} (${available.length}):**`,
    ...(available.length > 0 ? available.map(describe) : [labels.none]),
    "",
    `**${labels.comingSoon} (${comingSoon.length}):**`,
    ...(comingSoon.length > 0 ? comingSoon.map(describe) : [labels.none]),
    "",
    labels.pricingTitle,
    ...pricingLines(locale),
    "",
    labels.integrationsTitle,
    ...words.integrations,
    "",
    labels.contactsTitle,
    `- **Email:** ${PLATFORM_CONTACTS.email}`,
    "",
    ...labels.rules,
    labels.countSentence(count),
    "",
    verticalLine,
    labels.liveNote,
    // Lingua delle risposte: la politica condivisa con gli agenti
    // (lingua del messaggio, altrimenti lingua della piattaforma).
    "",
    languageDirective(locale),
  ];

  return sections.join("\n");
}