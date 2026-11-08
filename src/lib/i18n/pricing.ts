export type PricingCopy = {
  badge: string;
  titleA: string;
  titleB: string;
  subtitle: string;
  toggleMonthly: string;
  toggleAnnual: string;
  save: string;
  perMonth: string;
  perYear: string;
  billedAnnually: string;
  contactUs: string;
  planNames: Record<string, string>;
  planDescriptions: Record<string, string>;
  cta: Record<string, string>;
  features: Record<string, string>;
  comparisonTitle: string;
  comparisonLabels: Record<string, string>;
  faqTitle: string;
  faq: { q: string; a: string }[];
  finalCtaTitle: string;
  finalCtaSubtitle: string;
  finalCtaPrimary: string;
  finalCtaSecondary: string;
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
  perYear: "/anno",
  billedAnnually: "fatturato annualmente",
  contactUs: "Contattaci",
  planNames: {
    free: "Free",
    pro: "Pro",
    business: "Business",
    enterprise: "Enterprise",
  },
  planDescriptions: {
    free: "Per provare AgentCloud con un solo agente e capire se fa per te.",
    pro: "Per chi gestisce un negozio o un flusso di lavoro reale e vuole automatizzare davvero.",
    business: "Per team che automatizzano più processi e hanno bisogno di controllo e supporto.",
    enterprise: "Per organizzazioni con esigenze su misura, sicurezza e SLA.",
  },
  cta: {
    startFree: "Inizia gratis",
    tryPro: "Prova Pro",
    talkToUs: "Parla con noi",
  },
  features: {
    agents1: "1 agente attivo",
    agents5: "5 agenti attivi",
    agentsUnlimited: "Agenti illimitati",
    messages5PerDay: "5 messaggi al giorno in totale",
    messages500PerMonth: "500 messaggi al mese",
    messages5000PerMonth: "5.000 messaggi al mese",
    messagesUnlimited: "Messaggi illimitati",
    integrations1: "1 integrazione",
    allIntegrations: "Tutte le integrazioni",
    customIntegrations: "Integrazioni custom",
    cartLinks: "Link al carrello Shopify",
    cliAccess: "Accesso alla CLI",
    basicDashboard: "Dashboard base",
    communitySupport: "Supporto community",
    prioritySupport: "Supporto prioritario",
    dedicatedSupport: "Supporto dedicato",
    oneSeat: "1 posto team",
    teamSeats5: "5 posti team",
    teamSeatsUnlimited: "Posti team illimitati",
    sso: "SSO",
    ssoSaml: "SSO / SAML",
    sla: "SLA dedicato",
    dedicatedCsm: "Customer success dedicato",
  },
  comparisonTitle: "Confronto dettagliato",
  comparisonLabels: {
    agentsIncluded: "Agenti inclusi",
    messagesPerMonth: "Messaggi al mese",
    integrations: "Integrazioni",
    shopifyCartLinks: "Link carrello Shopify",
    cliAccess: "Accesso CLI",
    teamSeats: "Posti team",
    sso: "SSO",
    support: "Supporto",
  },
  faqTitle: "Domande frequenti",
  faq: [
    {
      q: "Posso provare AgentCloud senza carta di credito?",
      a: "Sì. Il piano Free non richiede carta e resta attivo finché vuoi. Puoi passare a Pro o Business in qualsiasi momento.",
    },
    {
      q: "Come funziona il cambio di piano?",
      a: "Il cambio è immediato: il nuovo piano si attiva subito e la differenza di prezzo viene riproporzionata sul ciclo in corso.",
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
      a: "Sì: se non sei soddisfatto nei primi 14 giorni del primo abbonamento Pro o Business, rimborsiamo l'intero importo.",
    },
    {
      q: "Cosa succede se supero i messaggi inclusi?",
      a: "Ti avvisiamo prima di esaurirli. Puoi passare al piano superiore o acquistare un pacchetto di messaggi aggiuntivi.",
    },
  ],
  finalCtaTitle: "Inizia a delegare oggi",
  finalCtaSubtitle:
    "Prova AgentCloud gratis con un agente e 5 messaggi al giorno. Nessuna carta, nessun impegno.",
  finalCtaPrimary: "Inizia gratis",
  finalCtaSecondary: "Parla con noi",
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
  perYear: "/year",
  billedAnnually: "billed annually",
  contactUs: "Contact us",
  planNames: {
    free: "Free",
    pro: "Pro",
    business: "Business",
    enterprise: "Enterprise",
  },
  planDescriptions: {
    free: "Try AgentCloud with a single agent and see if it fits.",
    pro: "For anyone running a real store or workflow who wants to automate for real.",
    business: "For teams automating several processes who need control and support.",
    enterprise: "For organizations with custom needs, security and SLAs.",
  },
  cta: {
    startFree: "Start free",
    tryPro: "Try Pro",
    talkToUs: "Talk to us",
  },
  features: IT.features,
  comparisonTitle: "Detailed comparison",
  comparisonLabels: {
    agentsIncluded: "Agents included",
    messagesPerMonth: "Messages per month",
    integrations: "Integrations",
    shopifyCartLinks: "Shopify cart links",
    cliAccess: "CLI access",
    teamSeats: "Team seats",
    sso: "SSO",
    support: "Support",
  },
  faqTitle: "Frequently asked questions",
  faq: [
    {
      q: "Can I try AgentCloud without a credit card?",
      a: "Yes. The Free plan requires no card and stays active as long as you want. You can move to Pro or Business at any time.",
    },
    {
      q: "How does upgrading work?",
      a: "Upgrades are immediate: the new plan activates right away and the price difference is prorated on the current cycle.",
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
      a: "Yes: if you are not satisfied within the first 14 days of your first Pro or Business subscription, we refund the full amount.",
    },
    {
      q: "What happens if I run out of messages?",
      a: "We warn you before you run out. You can upgrade to a higher plan or buy an extra message pack.",
    },
  ],
  finalCtaTitle: "Start delegating today",
  finalCtaSubtitle:
    "Try AgentCloud free with one agent and 5 messages a day. No card, no commitment.",
  finalCtaPrimary: "Start free",
  finalCtaSecondary: "Talk to us",
  reassurance: ["No card required", "Cancel anytime", "Support in English"],
};

export function pricingCopy(locale: string): PricingCopy {
  if (locale === "it") return IT;
  return EN;
}
