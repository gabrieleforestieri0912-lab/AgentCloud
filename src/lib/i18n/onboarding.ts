/**
 * Testi del setup guidato (onboarding) — file i18n CENTRALE: it è la lingua
 * base, en è pre-disposto. Le altre lingue della piattaforma (es/de/fr)
 * ricadono su en finché non arriva il proprio overlay (stesso pattern di
 * agentCatalog.ts). Tutto il microcopy vive qui: niente stringhe sparse nei
 * componenti.
 *
 * Il tipo `OnboardingCopy` è la forma dell'oggetto it: cambiare una chiave
 * rompe la build finché gli altri overlay non si allineano (voluto).
 */

const it = {
  meta: {
    title: "Setup · AgentCloud",
    privacy: "Queste risposte non vanno a nessuno: servono solo a personalizzare la tua esperienza. Le puoi cambiare o cancellare dalle Impostazioni.",
  },
  nav: {
    skip: "Preferisco scoprire da solo",
    defer: "Più tardi",
    back: "Indietro",
    next: "Avanti",
    stepOf: (step: number, total: number) => `Schermata ${step} di ${total}`,
    saveError: "Non hai perso niente: riproviamo appena torna la connessione.",
  },
  // Nomi brevi dei passaggi: la scaletta in alto mostra dove siamo.
  steps: {
    labels: [
      "Nome",
      "Store",
      "Ruolo",
      "Obiettivi",
      "Tool",
      "Tono",
      "Agente",
      "Pronto",
    ],
  },
  screen1: {
    title: "Prima ancora di cominciare: come ti chiamiamo?",
    subtitle: "Il tuo nome o il nome del tuo store e-commerce. Un soprannome va benissimo.",
    placeholder: "Es. Marta, UrbanStore Milano, Il Fondatore…",
    label: "Il tuo nome o nome store",
    fromGoogle: "Arriva da Google: cambialo pure se preferisci altro.",
  },
  screen2: {
    title: "Parlaci del tuo store: in quale situazione ti trovi oggi?",
    options: {
      employee: { label: "Lavoro in un team e-commerce", hint: "Store manager, marketing o customer care per un brand" },
      business: { label: "Ho un mio store / brand DTC", hint: "Shopify, WooCommerce, ordini, spedizioni e magazzino" },
      student: { label: "Sto lanciando il mio primo e-commerce", hint: "Creazione catalogo, prime vendite e ricerca fornitori" },
      exploring: { label: "Agenzia o consulente per e-commerce", hint: "Gestisco store e automazioni per più clienti" },
      other: { label: "Altra attività o marketplace…", hint: "Amazon, eBay, negozio fisico con catalogo online" },
    },
    otherField: {
      label: "In due parole",
      placeholder: "Es. brand abbigliamento, cosmetica naturale, store multimarca…",
    },
  },
  screen3: {
    work: {
      title: "Qual è il tuo ruolo nello store?",
      subtitle: "Ci aiuta a capire quali colli di bottiglia operativi delegare subito ai tuoi agenti.",
    },
    // I ruoli restano in inglese: li usa pure il resto del sito.
    roleLabels: {
      "product-manager": "E-commerce Manager",
      developer: "Store Developer & Integrations",
      marketer: "Growth & Retention Marketer",
      "sales-rep": "Sales & B2B Manager",
      "solo-founder": "Founder / Titolare dello store",
      designer: "Store Designer & Visual",
      "data-analyst": "E-commerce Analyst",
      "customer-success": "Customer Care Lead",
      "community-lead": "Social Commerce & Community",
      "finance-ops": "Margini & Gestione Finanziaria",
      operations: "Logistica, Magazzino & Ordini",
      "course-creator": "Creator & Dropshipper",
    },
    student: {
      title: "In quale fase si trova il tuo store? Solo per adattare il tono.",
      levels: {
        highschool: { label: "Idea & validazione" },
        university: { label: "Primi lanci & beta" },
        postgrad: { label: "Store avviato in scala" },
        "self-taught": { label: "Autodidatta sul campo" },
      },
      areaLabel: "Qual è la nicchia o categoria merceologica?",
      areaPlaceholder: "Es. moda, accessori, food & beverage, elettronica…",
    },
    roleOther: {
      label: "Il tuo ruolo nello store, in parole tue",
      placeholder: "Es. gestore totale, one-man store…",
    },
    other: "Altro…",
  },
  screen4: {
    title: "Quali attività operative del tuo e-commerce vuoi delegare agli agenti?",
    subtitle: "Scegli fino a 3 priorità. Configureremo la tua squadra per automatizzare queste aree.",
    maxReached: "Tre priorità bastano: potrai attivare gli altri agenti in qualsiasi momento.",
    cards: {
      "sales-finance": {
        emoji: "📦",
        title: "Controllo ordini e spedizioni",
        row: "Tracking colli, corrieri, resi e gestione lettere di vettura",
      },
      customers: {
        emoji: "💬",
        title: "Assistenza clienti h24",
        row: "Risposte immediate alle FAQ su prodotti, taglie e spedizioni",
      },
      marketing: {
        emoji: "🛒",
        title: "Recupero carrelli e promozioni",
        row: "Follow-up automatici via WhatsApp ed email per vendite perse",
      },
      admin: {
        emoji: "📊",
        title: "Magazzino e scorte",
        row: "Allerte prodotti sottoscorta, previsione vendite e ordini fornitori",
      },
      data: {
        emoji: "📈",
        title: "Report vendite e margini",
        row: "Analisi giornaliera di conversioni, prodotti top e marginalità",
      },
      content: {
        emoji: "✍️",
        title: "Schede prodotto e cataloghi",
        row: "Copy persuasivo per articoli, SEO e descrizioni prodotto",
      },
      dev: {
        emoji: "⚙️",
        title: "Sincronizzazioni e API store",
        row: "Collegamenti Shopify, WooCommerce, webhook e canali",
      },
    },
  },
  screen5: {
    title: "Con che cosa lavori già?",
    subtitle: "Nessun collegamento adesso: serve solo a suggerire dove conviene connettere.",
    none: "Non uso nessuno di questi",
  },
  screen6: {
    title: "Come ti parli?",
    subtitle: "Posso fare il collega serio o l'amico che ne sa.",
    tones: {
      direct: {
        label: "Diretto e sintetico",
        desc: "Risposte telegrafiche, zero preamboli.",
      },
      stepbystep: {
        label: "Chiaro e passo-passo",
        desc: "Una cosa per volta, senza salti.",
      },
      technical: {
        label: "Tecnico e preciso",
        desc: "Terminologia esatta, dettagli dove servono.",
      },
      friendly: {
        label: "Amichevole e informale",
        desc: "Due colleghi che si guardano le spalle.",
      },
    },
    languageLabel: "E in che lingua ti rispondiamo?",
    languageDefault: (browserLabel: string) => `${browserLabel} (dalla lingua del browser)`,
  },
  screen7: {
    title: "Il tuo agente predefinito",
    explanation: "È quello che trovi già selezionato quando apri una nuova chat. Lo cambi quando vuoi dalle Impostazioni.",
    recommended: "Consigliati per te",
    browseAll: "Altri agenti",
    none: "Nessuno, fammi scegliere ogni volta",
    searchPlaceholder: "Cerca agente…",
    noResults: "Nessun agente con questo nome. Prova con un pezzo di parola.",
    owned: "Già tuo",
    trial: "In prova gratuita",
  },
  screen8: {
    title: "Fatto. Studio operativo pronto, e pure ordinato.",
    summaryTitle: "Ecco il tuo setup",
    summary: {
      name: "Ti chiamiamo",
      occupation: "Ti occupi di",
      role: "Il tuo ruolo",
      studyArea: "Il tuo studio",
      goals: "Smettici di fare a mano",
      tools: "Lavori già con",
      tone: "Tono",
      language: "Lingua",
      defaultAgent: "Agente predefinito",
      none: "Nessuno (scegli ogni volta)",
    },
    defaultAgentIntro: "Nelle nuove chat parte da qui:",
    integrationsTitle: "Da collegare quando hai due minuti",
    integrationsHint: "Ogni collegamento sono 2 click; poi la chat li usa senza chiedere.",
    connectCta: "Collega in 2 click",
    primaryCta: "Apri la tua prima chat",
    secondaryCta: "Non ora, portami alla dashboard",
    starterPrompt: "Prima domanda suggerita (modificala liberamente):",
    // Si invia in automatico all'arrivo in /chat: onesto avvisarlo che costa
    // uno dei 5 messaggi del piano gratuito. Modificabile in chat dopo.
    starterAutoSend: "Arrivi in chat e parte da sola: usa uno dei 5 messaggi di oggi.",
    starterPrompts: {
      "sales-finance": "Controlla lo stato degli ordini recenti su Shopify: elenca quelli non evasi e segnala spedizioni in ritardo.",
      marketing: "Identifica i carrelli abbandonati nelle ultime 24 ore e prepara una bozza di messaggio di recupero con sconto 10%.",
      customers: "Fammi il riepilogo delle domande frequenti e delle richieste di supporto aperte, con una proposta di risposta.",
      admin: "Verifica le scorte di magazzino sui prodotti più venduti e segnala gli SKU con meno di 2 settimane di giacenza.",
      content: "Scrivi 3 varianti di scheda prodotto persuasiva e ottimizzata SEO per il nostro articolo di punta.",
      data: "Genera un report rapido sulle performance dell'e-commerce: fatturato, ordini medi e prodotti top della settimana.",
      dev: "Verifica lo stato delle connessioni Shopify/WooCommerce e controlla che la sincronizzazione ordini sia attiva.",
    },
    starterStudent: "Aiutami ad impostare la checklist per il lancio del mio store: catalogo, policy resi, pagamenti e spedizioni.",
    trialNote: "E, onesto: nel piano gratuito hai 5 messaggi al giorno su tutti gli agenti. Domani tornano — senza promozioni urlate.",
    returnNote: (target: string) => `Al termine torni a dove eri: ${target}.`,
  },
  defaultAgentPicker: {
    label: "Agente predefinito per le nuove chat",
    help: "È l'agente già selezionato quando apri una nuova chat. Dentro la chat puoi cambiarlo con un click: il predefinito non cambia.",
    none: "Nessuno (chiedimi ogni volta)",
    searchPlaceholder: "Cerca agente…",
    saved: "Impostazione salvata.",
    savedNone: "Ok, nessun predefinito.",
    fallbackNotice: (name: string) => `L'agente ${name} non c'è più: la chat parte senza selezione. Scegline un altro dal selettore o dalle Impostazioni.`,
    dismiss: "Ok, capito",
  },
  settings: {
    chat: {
      title: "Chat",
      tone: "Tono delle risposte",
      language: "Lingua delle risposte",
      redo: "Rifai l'onboarding",
      redoHint: "Ti ruba 1 minuto, promesso. Rifallo quante volte vuoi.",
      redoConfirm: "Riparto con le domande? Le risposte attuali verranno sostituite.",
    },
    reminderBanner: {
      title: "Hai saltato il setup.",
      body: "Ti ruba 1 minuto, promesso.",
      cta: "Fai il setup",
      dismiss: "Più tardi",
    },
  },
} as const;

/**
 * Allarga i letterali stringa a `string` (ricorsivamente) ma conserva chiavi,
 * strutture e firme delle funzioni: così `it` resta la fonte della forma e
 * `en` può scrivere le proprie frasi senza litigare con i letterali congelati.
 */
type Widen<T> = T extends (...args: never[]) => unknown
  ? (...args: Parameters<T>) => ReturnType<T>
  : T extends string
    ? string
    : T extends ReadonlyArray<infer U>
      ? Array<Widen<U>>
      : T extends object
        ? { [K in keyof T]: Widen<T[K]> }
        : T;

export type OnboardingCopy = Widen<typeof it>;

const en: OnboardingCopy = {
  meta: {
    title: "Setup · AgentCloud",
    privacy: "These answers are only used to personalize your experience. Change or delete them anytime in Settings.",
  },
  nav: {
    skip: "I'd rather explore on my own",
    defer: "Later",
    back: "Back",
    next: "Next",
    stepOf: (step: number, total: number) => `Screen ${step} of ${total}`,
    saveError: "Nothing was lost: we'll retry once the connection is back.",
  },
  steps: {
    labels: [
      "Name",
      "Store",
      "Role",
      "Goals",
      "Tools",
      "Tone",
      "Agent",
      "Ready",
    ],
  },
  screen1: {
    title: "Before anything else: what should we call you?",
    subtitle: "Your name or the name of your e-commerce store. A nickname is fine.",
    placeholder: "e.g. Marta, UrbanStore, The Founder…",
    label: "Your name or store name",
    fromGoogle: "Arrives with your Google account: change it if you prefer.",
  },
  screen2: {
    title: "Tell us about your store: what is your business situation?",
    options: {
      employee: { label: "E-commerce team member", hint: "Store manager, marketing, or customer care for a brand" },
      business: { label: "I own an e-commerce / DTC brand", hint: "Shopify, WooCommerce, orders, shipping, and inventory" },
      student: { label: "Launching my first e-commerce store", hint: "Catalog setup, first sales, and finding suppliers" },
      exploring: { label: "Agency or e-commerce consultant", hint: "Managing stores and automation for multiple clients" },
      other: { label: "Other business / marketplace…", hint: "Amazon, eBay, physical store with online catalog" },
    },
    otherField: {
      label: "In two words",
      placeholder: "e.g. fashion brand, organic cosmetics, multi-brand store…",
    },
  },
  screen3: {
    work: {
      title: "What's your role?",
      subtitle: "It tells us which messes to take off your hands.",
    },
    roleLabels: {
      "product-manager": "Product Manager",
      developer: "Developer",
      marketer: "Marketer",
      "sales-rep": "Sales Rep",
      "solo-founder": "Solo Founder",
      designer: "Designer",
      "data-analyst": "Data Analyst",
      "customer-success": "Customer Success",
      "community-lead": "Community Lead",
      "finance-ops": "Finance Ops",
      operations: "Operations",
      "course-creator": "Course Creator",
    },
    student: {
      title: "Where are you in your studies? Just to know how to talk to you.",
      levels: {
        highschool: { label: "High school" },
        university: { label: "University" },
        postgrad: { label: "Master's / PhD" },
        "self-taught": { label: "Self-taught" },
      },
      areaLabel: "And what do you study?",
      areaPlaceholder: "e.g. marketing, physics, political science…",
    },
    roleOther: {
      label: "Your role, in your own words",
      placeholder: "e.g. spreadsheet wizard, chaos generalist…",
    },
    other: "Other…",
  },
  screen4: {
    title: "Which store operations do you want your AI agents to automate?",
    subtitle: "Pick up to 3 priorities. We will configure your agent squad around these.",
    maxReached: "Three is enough: you can activate more agents anytime from your dashboard.",
    cards: {
      "sales-finance": {
        emoji: "📦",
        title: "Orders and shipping",
        row: "Parcel tracking, carrier delays and fulfillment monitoring",
      },
      customers: {
        emoji: "💬",
        title: "24/7 customer support",
        row: "Instant answers to product FAQs, order status and return inquiries",
      },
      marketing: {
        emoji: "🛒",
        title: "Cart recovery & promotions",
        row: "Automated follow-ups on WhatsApp & email for abandoned checkouts",
      },
      admin: {
        emoji: "📊",
        title: "Inventory & low stock",
        row: "Stock-out alerts, sales velocity and supplier purchase orders",
      },
      data: {
        emoji: "📈",
        title: "Sales & margin reports",
        row: "Daily conversion KPIs, top-performing SKUs and profit margins",
      },
      content: {
        emoji: "✍️",
        title: "Product copy & SEO",
        row: "Persuasive product descriptions, catalog copywriting and SEO",
      },
      dev: {
        emoji: "⚙️",
        title: "Store sync & integrations",
        row: "Shopify, WooCommerce, carrier webhooks and API sync",
      },
    },
  },
  screen5: {
    title: "What do you already work with?",
    subtitle: "No connections now: this only helps us suggest where to plug in.",
    none: "None of these",
  },
  screen6: {
    title: "How should we talk to you?",
    subtitle: "I can be the serious colleague or the friend who knows.",
    tones: {
      direct: {
        label: "Direct and to the point",
        desc: "Telegram-style replies, zero preamble.",
      },
      stepbystep: {
        label: "Clear and step-by-step",
        desc: "One thing at a time, no skips.",
      },
      technical: {
        label: "Technical and precise",
        desc: "Exact terminology, details where they matter.",
      },
      friendly: {
        label: "Friendly and informal",
        desc: "Two colleagues who watch each other's back.",
      },
    },
    languageLabel: "And in which language do we reply?",
    languageDefault: (browserLabel: string) => `${browserLabel} (from your browser language)`,
  },
  screen7: {
    title: "Your default agent",
    explanation: "It's the one already selected whenever you open a new chat. You can change it anytime in Settings.",
    recommended: "Picked for you",
    browseAll: "Other agents",
    none: "None, ask me every time",
    searchPlaceholder: "Search agents…",
    noResults: "No agent with that name. Try part of a word.",
    owned: "Yours",
    trial: "Free trial",
  },
  screen8: {
    title: "Done. Your workspace is ready — and tidy.",
    summaryTitle: "Here's your setup",
    summary: {
      name: "We call you",
      occupation: "You do",
      role: "Your role",
      studyArea: "You study",
      goals: "You'd stop doing by hand",
      tools: "You already work with",
      tone: "Tone",
      language: "Language",
      defaultAgent: "Default agent",
      none: "None (ask every time)",
    },
    defaultAgentIntro: "New chats start here:",
    integrationsTitle: "To connect when you have two minutes",
    integrationsHint: "Each connection is 2 clicks; then the chat uses it without asking.",
    connectCta: "Connect in 2 clicks",
    primaryCta: "Open your first chat",
    secondaryCta: "Not now, take me to the dashboard",
    starterPrompt: "Suggested first question (edit it freely):",
    starterAutoSend: "You'll land in chat and it starts on its own: it uses one of today's 5 messages.",
    starterPrompts: {
      "sales-finance": "Check recent order statuses: list unfulfilled ones and flag any delayed shipments.",
      marketing: "Identify abandoned carts in the last 24 hours and draft a recovery message with a 10% coupon.",
      customers: "Summarize open customer support tickets and recurring questions, drafting replies for each.",
      admin: "Check inventory levels across top SKUs and flag any with under 2 weeks of cover.",
      content: "Write 3 persuasive, conversion-optimized product description variations for our hero item.",
      data: "Generate a quick weekly e-commerce performance report: revenue, average order value, and top products.",
      dev: "Check Shopify/WooCommerce connection status and ensure order synchronization is running smoothly.",
    },
    starterStudent: "Help me plan this week's studying: concrete goals, real breaks, no impossible list.",
    trialNote: "Fair warning: on the free plan you get 5 messages a day across all agents. They come back tomorrow — no guilt trip included.",
    returnNote: (target: string) => `When we're done you'll go back to where you were: ${target}.`,
  },
  defaultAgentPicker: {
    label: "Default agent for new chats",
    help: "It's the agent pre-selected when you open a new chat. Inside the chat you can change it in one click: the default stays as it is.",
    none: "None (ask every time)",
    searchPlaceholder: "Search agents…",
    saved: "Setting saved.",
    savedNone: "Done, no default.",
    fallbackNotice: (name: string) => "Agent " + name + " is gone: chats start without a selection. Pick another from the selector or from Settings.",
    dismiss: "Got it",
  },
  settings: {
    chat: {
      title: "Chat",
      tone: "Reply tone",
      language: "Reply language",
      redo: "Run the setup again",
      redoHint: "It steals 1 minute, promise. Redo it as many times as you like.",
      redoConfirm: "Start the questions again? Current answers will be replaced.",
    },
    reminderBanner: {
      title: "You skipped the setup.",
      body: "It costs 1 minute, promise.",
      cta: "Do the setup",
      dismiss: "Later",
    },
  },
};

export function getOnboardingCopy(locale: string): OnboardingCopy {
  if (locale === "it") return it as unknown as OnboardingCopy;
  return en;
}
