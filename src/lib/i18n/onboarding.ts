/**
 * Testi del setup guidato (onboarding) — file i18n CENTRALE: it è la lingua
 * base, en è completo. Le altre lingue della piattaforma (es/de/fr) ricadono
 * su en finché non arriva il proprio overlay (stesso pattern di
 * agentCatalog.ts). Tutto il microcopy vive qui: niente stringhe sparse nei
 * componenti.
 *
 * Il tipo `OnboardingCopy` è la forma dell'oggetto it: cambiare una chiave
 * rompe la build finché gli altri overlay non si allineano (voluto).
 *
 * Il setup parla a ogni attività (negozio online, servizi, agenzia, locale,
 * creator, chi parte da zero): gli esempi si adattano al tipo scelto in
 * schermata 2, così nessuno si sente fuori posto.
 */

import es from "./translations/es/onboarding";
import de from "./translations/de/onboarding";
import fr from "./translations/fr/onboarding";
import zh from "./translations/zh/onboarding";
import ja from "./translations/ja/onboarding";
import ru from "./translations/ru/onboarding";
import fi from "./translations/fi/onboarding";
import ro from "./translations/ro/onboarding";
import hu from "./translations/hu/onboarding";
import ar from "./translations/ar/onboarding";
import sk from "./translations/sk/onboarding";
import pl from "./translations/pl/onboarding";
import el from "./translations/el/onboarding";

const it = {
  meta: {
    title: "Setup · AgentCloud",
    privacy: "Queste risposte servono solo a preparare i tuoi agenti. Le cambi o le cancelli quando vuoi dalle Impostazioni.",
  },
  nav: {
    skip: "Salta, esploro da solo",
    defer: "Più tardi",
    back: "Indietro",
    next: "Avanti",
    stepOf: (step: number, total: number) => `Passo ${step} di ${total}`,
    saveError: "Non hai perso niente: salviamo appena torna la connessione.",
    skipToContent: "Vai al contenuto",
  },
  // Nomi brevi dei passaggi: la scaletta in alto mostra dove siamo.
  steps: {
    labels: ["Nome", "Attività", "Squadra", "Obiettivi", "Strumenti", "Tono", "Agente", "Piano"],
  },
  screen1: {
    title: "Ciao! Come ti chiami?",
    subtitle: "In due minuti prepariamo gli agenti che lavoreranno per la tua attività. Si parte da te.",
    placeholder: "Es. Marta",
    label: "Il tuo nome",
    fromGoogle: "Preso dal tuo account Google: cambialo se preferisci.",
  },
  screen2: {
    title: "Che attività porti avanti?",
    subtitle: "Così gli esempi e gli agenti che ti proponiamo parlano la tua lingua.",
    options: {
      ecommerce: { label: "Negozio online", hint: "Ordini, spedizioni, catalogo e clienti su Shopify, WooCommerce o simili" },
      services: { label: "Servizi o studio professionale", hint: "Consulenti, studi, freelance: appuntamenti, preventivi e fatture" },
      agency: { label: "Agenzia", hint: "Marketing, web o comunicazione: lavori per più clienti" },
      local: { label: "Negozio, locale o attività sul territorio", hint: "Ristoranti, saloni, palestre, negozi: prenotazioni e clienti abituali" },
      creator: { label: "Creator o formazione", hint: "Contenuti, corsi, community e collaborazioni" },
      starting: { label: "La sto avviando", hint: "Idea, primi clienti, tutto da organizzare" },
      other: { label: "Altro", hint: "Raccontacela in due parole" },
    },
    otherField: {
      label: "Di cosa ti occupi?",
      placeholder: "Es. import-export di vini, scuola di lingue…",
    },
    nameLabel: "Come si chiama la tua attività? (facoltativo)",
    namePlaceholder: "Es. Studio Rossi, UrbanStore",
    nameHint: "Gli agenti la useranno nelle email e nei messaggi che preparano per te.",
  },
  screen3: {
    title: "Il tuo ruolo e la tua squadra",
    subtitle: "Ci dice quali attività conviene togliere per prime dalle tue mani.",
    roleTitle: "Di cosa ti occupi tu?",
    roleLabels: {
      "solo-founder": "Titolare o fondatore",
      "product-manager": "Responsabile o manager",
      "sales-rep": "Vendite",
      marketer: "Marketing",
      "customer-success": "Assistenza clienti",
      operations: "Operazioni e logistica",
      "finance-ops": "Amministrazione e contabilità",
      "community-lead": "Social e community",
      designer: "Grafica e contenuti",
      "course-creator": "Creator o formatore",
      "data-analyst": "Analisi dei dati",
      developer: "Sviluppo e tecnologia",
    },
    other: "Altro",
    roleOther: {
      label: "Il tuo ruolo, in parole tue",
      placeholder: "Es. faccio un po' di tutto",
    },
    teamTitle: "Quante persone lavorano nell'attività?",
    teamSizes: {
      solo: "Solo io",
      small: "2–10",
      medium: "11–50",
      large: "Più di 50",
    },
  },
  screen4: {
    title: "Cosa vuoi smettere di fare a mano?",
    subtitle: "Scegli fino a 3 aree: prepariamo gli agenti giusti per ognuna.",
    maxReached: "Tre aree bastano per partire: le altre le aggiungi quando vuoi.",
    cards: {
      "sales-finance": { title: "Vendite, preventivi e fatture", row: "Preventivi, pagamenti, fatture e solleciti senza rincorrere nessuno" },
      customers: { title: "Clienti e assistenza", row: "Risposte rapide su email, WhatsApp e chat, anche fuori orario" },
      marketing: { title: "Marketing e nuovi clienti", row: "Contatti, follow-up, promozioni e campagne che partono da sole" },
      admin: { title: "Organizzazione e operazioni", row: "Appuntamenti, ordini, fornitori e lavori ripetitivi" },
      data: { title: "Numeri e report", row: "Incassi, margini e andamento in un report che arriva da solo" },
      content: { title: "Contenuti e social", row: "Post, newsletter, testi per il sito e descrizioni" },
      dev: { title: "Sito e collegamenti tra app", row: "Sito web, moduli e dati che passano da un'app all'altra" },
    },
    // Esempi su misura: dove il tipo di attività cambia il senso dell'area.
    byType: {
      ecommerce: {
        "sales-finance": { title: "Ordini e spedizioni", row: "Ordini non evasi, corrieri, resi e tracking sotto controllo" },
        marketing: { title: "Carrelli abbandonati e promozioni", row: "Follow-up su WhatsApp ed email per recuperare le vendite perse" },
        admin: { title: "Magazzino e scorte", row: "Avvisi sottoscorta e ordini ai fornitori al momento giusto" },
        content: { title: "Schede prodotto e SEO", row: "Descrizioni che vendono e si trovano su Google" },
      },
      services: {
        admin: { title: "Appuntamenti e agenda", row: "Prenotazioni, conferme e promemoria senza telefonate" },
        "sales-finance": { title: "Preventivi e fatture", row: "Preventivi in pochi minuti, fatture e solleciti di pagamento" },
      },
      local: {
        admin: { title: "Prenotazioni e agenda", row: "Prenotazioni, conferme e promemoria ai clienti" },
        marketing: { title: "Clienti che tornano", row: "Offerte, recensioni e messaggi ai clienti abituali" },
      },
      agency: {
        admin: { title: "Progetti e clienti", row: "Scadenze, report ai clienti e aggiornamenti di stato" },
      },
    },
    hoursTitle: "Quanto tempo ci passi ogni settimana, più o meno?",
    hours: {
      lt2: "Meno di 2 ore",
      "2to5": "2–5 ore",
      "5to10": "5–10 ore",
      gt10: "Più di 10 ore",
    },
    painLabel: "C'è un lavoro che ti ruba più tempo di tutti? (facoltativo)",
    painPlaceholder: "Es. rispondere sempre alle stesse domande dei clienti",
    painHint: "Diventa la prima richiesta ai tuoi agenti.",
  },
  screen5: {
    title: "Con quali strumenti lavori già?",
    subtitle: "Non colleghiamo niente adesso: ci serve per consigliarti gli agenti che li usano.",
    none: "Nessuno di questi",
  },
  screen6: {
    title: "Come vuoi che ti rispondano gli agenti?",
    subtitle: "Vale per tutte le chat. Lo cambi quando vuoi dalle impostazioni della chat.",
    tones: {
      professional: { label: "Professionale", desc: "Chiaro e ordinato, senza fronzoli." },
      friendly: { label: "Amichevole", desc: "Caldo e alla mano, spiega con calma." },
      concise: { label: "Diretto", desc: "Poche righe, solo l'essenziale." },
      formal: { label: "Formale", desc: "Registro cortese, adatto ai clienti." },
    },
    languageLabel: "In che lingua ti rispondono?",
    languageDefault: (browserLabel: string) => `${browserLabel} (dal tuo browser)`,
  },
  screen7: {
    title: "Il tuo agente predefinito",
    explanation: "È quello già pronto quando apri una nuova chat. Lo cambi quando vuoi.",
    recommended: "Consigliati per la tua attività",
    browseAll: "Altri agenti",
    none: "Nessuno, scelgo ogni volta",
    searchPlaceholder: "Cerca un agente…",
    noResults: "Nessun agente con questo nome. Prova con una parte della parola.",
    owned: "Già tuo",
    trial: "In prova gratuita",
  },
  screen8: {
    title: (name: string) => (name ? `${name}, ecco il tuo piano di automazione` : "Ecco il tuo piano di automazione"),
    intro: "Ogni area che vuoi delegare ha già chi se ne occupa. Parti dalla prima: le altre le attivi quando vuoi.",
    hoursGoal: (hours: number) =>
      `Primo obiettivo: riprenderti ${hours} ${hours === 1 ? "ora" : "ore"} a settimana.`,
    hoursNote: "È un traguardo da cui partire, non una promessa.",
    planAgent: "Se ne occupa",
    planChooseAgent: "Scegli l'agente nel marketplace",
    planActions: {
      "sales-finance": "Prepara preventivi e fatture, ti avvisa dei pagamenti in sospeso.",
      customers: "Risponde alle domande frequenti e ti passa solo i casi che richiedono te.",
      marketing: "Segue i contatti e manda i follow-up al momento giusto.",
      admin: "Tiene in ordine agenda, ordini e attività ripetitive.",
      data: "Ti manda un riepilogo dei numeri che contano, senza aprire fogli di calcolo.",
      content: "Scrive bozze di post, newsletter e testi pronte da rivedere.",
      dev: "Collega i tuoi strumenti e tiene allineati i dati tra le app.",
    },
    planActionsEcommerce: {
      "sales-finance": "Controlla ordini e spedizioni e ti segnala quelli in ritardo.",
      marketing: "Recupera i carrelli abbandonati con messaggi su misura.",
      admin: "Ti avvisa quando un prodotto sta per finire.",
      content: "Scrive schede prodotto pronte per il sito e per Google.",
    },
    noGoals: "Non hai scelto aree da delegare: va benissimo, parti dalla chat e chiedi quello che ti serve.",
    profileTitle: "Il tuo profilo",
    summary: {
      name: "Nome",
      business: "Attività",
      role: "Ruolo",
      team: "Squadra",
      tools: "Strumenti",
      tone: "Tono",
      language: "Lingua",
      defaultAgent: "Agente predefinito",
      none: "Nessuno",
    },
    integrationsTitle: "Collega i tuoi strumenti",
    integrationsHint: "Ogni collegamento richiede un paio di click: poi gli agenti lavorano direttamente lì.",
    connectCta: "Vai ai collegamenti",
    primaryCta: (agentName: string) => (agentName ? `Inizia con ${agentName}` : "Apri la tua prima chat"),
    returnCta: "Torna dove eri",
    secondaryCta: "Vai alla dashboard",
    starterPrompt: "La prima richiesta che invieremo per te (la puoi modificare in chat):",
    starterAutoSend: "Usa 1 credito della tua prova gratuita.",
    starterPrompts: {
      "sales-finance": "Aiutami a mettere in ordine preventivi e fatture: dimmi cosa ti serve sapere della mia attività e proponimi come automatizzarli.",
      customers: "Raccogli le domande che i miei clienti fanno più spesso e prepara una risposta pronta per ognuna.",
      marketing: "Proponimi un sistema semplice per seguire i nuovi contatti e non perderne nessuno, con i messaggi già scritti.",
      admin: "Elenca i lavori ripetitivi tipici di un'attività come la mia e dimmi quali puoi fare tu ogni settimana.",
      data: "Dimmi quali numeri dovrei controllare ogni settimana nella mia attività e preparami un primo report.",
      content: "Preparami un piano di contenuti per le prossime due settimane, con i testi dei primi tre post.",
      dev: "Guardiamo quali strumenti uso e dimmi quali collegamenti tra app mi farebbero risparmiare più tempo.",
    },
    starterPromptsEcommerce: {
      "sales-finance": "Controlla lo stato degli ordini recenti: elenca quelli non evasi e segnala le spedizioni in ritardo.",
      marketing: "Trova i carrelli abbandonati delle ultime 24 ore e prepara un messaggio di recupero.",
      admin: "Controlla le scorte dei prodotti più venduti e segnala quelli che finiranno entro due settimane.",
      content: "Scrivi tre versioni della scheda prodotto del nostro articolo di punta, ottimizzate per Google.",
    },
    starterPain: (pain: string) =>
      `Questo lavoro mi ruba più tempo di tutti: "${pain}". Proponimi come automatizzarlo con gli agenti, passo per passo.`,
    starterStarting: "Sto avviando la mia attività: aiutami a fare la lista delle cose da organizzare e dimmi quali puoi gestire tu.",
    trialNote: "La prova gratuita dura 14 giorni: 1.000 crediti e tutte le funzioni, senza carta. 1 credito = 1 messaggio a un agente.",
  },
  defaultAgentPicker: {
    label: "Agente predefinito per le nuove chat",
    help: "È l'agente già selezionato quando apri una nuova chat. Dentro la chat lo cambi con un click: il predefinito resta lo stesso.",
    none: "Nessuno, scelgo ogni volta",
    searchPlaceholder: "Cerca un agente…",
    saved: "Salvato.",
    savedNone: "Fatto: nessun agente predefinito.",
    fallbackNotice: (name: string) => `L'agente ${name} non è più disponibile: la chat parte senza selezione. Scegline un altro dal selettore o dalle Impostazioni.`,
    dismiss: "Ho capito",
  },
  settings: {
    chat: {
      title: "Chat",
      tone: "Tono delle risposte",
      language: "Lingua delle risposte",
      redo: "Rifai il setup",
      redoHint: "Due minuti: aggiorna attività, obiettivi e agenti consigliati.",
      redoConfirm: "Rifare il setup? Le risposte attuali verranno sostituite.",
    },
    reminderBanner: {
      title: "Prepara i tuoi agenti in due minuti",
      body: "Dicci che attività hai e cosa vuoi delegare: ti proponiamo un piano di automazione su misura.",
      cta: "Inizia il setup",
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
      ? ReadonlyArray<Widen<U>>
      : T extends object
        ? { [K in keyof T]: Widen<T[K]> }
        : T;

export type OnboardingCopy = Widen<typeof it>;

const en: OnboardingCopy = {
  meta: {
    title: "Setup · AgentCloud",
    privacy: "These answers are only used to set up your agents. Change or delete them anytime in Settings.",
  },
  nav: {
    skip: "Skip, I'll explore on my own",
    defer: "Later",
    back: "Back",
    next: "Next",
    stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
    saveError: "Nothing was lost: we'll save as soon as the connection is back.",
    skipToContent: "Skip to content",
  },
  steps: {
    labels: ["Name", "Business", "Team", "Goals", "Tools", "Tone", "Agent", "Plan"],
  },
  screen1: {
    title: "Hi! What's your name?",
    subtitle: "In two minutes we'll set up the agents that will work for your business. Let's start with you.",
    placeholder: "e.g. Marta",
    label: "Your name",
    fromGoogle: "Taken from your Google account: change it if you like.",
  },
  screen2: {
    title: "What kind of business do you run?",
    subtitle: "So the examples and agents we suggest speak your language.",
    options: {
      ecommerce: { label: "Online store", hint: "Orders, shipping, catalog and customers on Shopify, WooCommerce or similar" },
      services: { label: "Services or professional firm", hint: "Consultants, firms, freelancers: bookings, quotes and invoices" },
      agency: { label: "Agency", hint: "Marketing, web or communications: you work for several clients" },
      local: { label: "Shop, venue or local business", hint: "Restaurants, salons, gyms, shops: bookings and regular customers" },
      creator: { label: "Creator or education", hint: "Content, courses, community and partnerships" },
      starting: { label: "I'm just starting", hint: "An idea, first customers, everything to set up" },
      other: { label: "Something else", hint: "Tell us in a few words" },
    },
    otherField: {
      label: "What do you do?",
      placeholder: "e.g. wine import-export, language school…",
    },
    nameLabel: "What's your business called? (optional)",
    namePlaceholder: "e.g. Rossi Studio, UrbanStore",
    nameHint: "Your agents will use it in the emails and messages they draft for you.",
  },
  screen3: {
    title: "Your role and your team",
    subtitle: "It tells us which work to take off your hands first.",
    roleTitle: "What do you look after?",
    roleLabels: {
      "solo-founder": "Owner or founder",
      "product-manager": "Manager",
      "sales-rep": "Sales",
      marketer: "Marketing",
      "customer-success": "Customer support",
      operations: "Operations and logistics",
      "finance-ops": "Admin and accounting",
      "community-lead": "Social and community",
      designer: "Design and content",
      "course-creator": "Creator or educator",
      "data-analyst": "Data analysis",
      developer: "Development and tech",
    },
    other: "Other",
    roleOther: {
      label: "Your role, in your own words",
      placeholder: "e.g. a bit of everything",
    },
    teamTitle: "How many people work in the business?",
    teamSizes: {
      solo: "Just me",
      small: "2–10",
      medium: "11–50",
      large: "More than 50",
    },
  },
  screen4: {
    title: "What do you want to stop doing by hand?",
    subtitle: "Pick up to 3 areas: we'll line up the right agents for each.",
    maxReached: "Three areas are enough to start: add the others whenever you want.",
    cards: {
      "sales-finance": { title: "Sales, quotes and invoices", row: "Quotes, payments, invoices and reminders without chasing anyone" },
      customers: { title: "Customers and support", row: "Fast replies on email, WhatsApp and chat, even after hours" },
      marketing: { title: "Marketing and new customers", row: "Leads, follow-ups, promotions and campaigns that run on their own" },
      admin: { title: "Organization and operations", row: "Bookings, orders, suppliers and repetitive work" },
      data: { title: "Numbers and reports", row: "Revenue, margins and trends in a report that arrives on its own" },
      content: { title: "Content and social", row: "Posts, newsletters, website copy and descriptions" },
      dev: { title: "Website and app connections", row: "Website, forms and data moving from one app to another" },
    },
    byType: {
      ecommerce: {
        "sales-finance": { title: "Orders and shipping", row: "Unfulfilled orders, carriers, returns and tracking under control" },
        marketing: { title: "Abandoned carts and promotions", row: "WhatsApp and email follow-ups to win back lost sales" },
        admin: { title: "Inventory and stock", row: "Low-stock alerts and supplier orders at the right time" },
        content: { title: "Product pages and SEO", row: "Descriptions that sell and rank on Google" },
      },
      services: {
        admin: { title: "Bookings and calendar", row: "Bookings, confirmations and reminders without phone calls" },
        "sales-finance": { title: "Quotes and invoices", row: "Quotes in minutes, invoices and payment reminders" },
      },
      local: {
        admin: { title: "Bookings and calendar", row: "Bookings, confirmations and reminders to customers" },
        marketing: { title: "Customers who come back", row: "Offers, reviews and messages to regular customers" },
      },
      agency: {
        admin: { title: "Projects and clients", row: "Deadlines, client reports and status updates" },
      },
    },
    hoursTitle: "Roughly how much time do you spend on this each week?",
    hours: {
      lt2: "Under 2 hours",
      "2to5": "2–5 hours",
      "5to10": "5–10 hours",
      gt10: "Over 10 hours",
    },
    painLabel: "Is there one task that eats more time than any other? (optional)",
    painPlaceholder: "e.g. answering the same customer questions over and over",
    painHint: "It becomes the first request to your agents.",
  },
  screen5: {
    title: "Which tools do you already use?",
    subtitle: "We won't connect anything now: this helps us suggest agents that work with them.",
    none: "None of these",
  },
  screen6: {
    title: "How should your agents reply?",
    subtitle: "Applies to every chat. Change it anytime in the chat settings.",
    tones: {
      professional: { label: "Professional", desc: "Clear and orderly, no frills." },
      friendly: { label: "Friendly", desc: "Warm and easygoing, explains calmly." },
      concise: { label: "Direct", desc: "A few lines, just the essentials." },
      formal: { label: "Formal", desc: "Polite register, fit for customers." },
    },
    languageLabel: "Which language should they reply in?",
    languageDefault: (browserLabel: string) => `${browserLabel} (from your browser)`,
  },
  screen7: {
    title: "Your default agent",
    explanation: "It's the one ready when you open a new chat. Change it anytime.",
    recommended: "Recommended for your business",
    browseAll: "More agents",
    none: "None, I'll choose each time",
    searchPlaceholder: "Search agents…",
    noResults: "No agent with that name. Try part of the word.",
    owned: "Already yours",
    trial: "Free trial",
  },
  screen8: {
    title: (name: string) => (name ? `${name}, here's your automation plan` : "Here's your automation plan"),
    intro: "Every area you want to hand off already has someone on it. Start with the first: switch on the others whenever you want.",
    hoursGoal: (hours: number) => `First goal: win back ${hours} ${hours === 1 ? "hour" : "hours"} a week.`,
    hoursNote: "It's a starting target, not a promise.",
    planAgent: "Handled by",
    planChooseAgent: "Pick the agent in the marketplace",
    planActions: {
      "sales-finance": "Drafts quotes and invoices, and flags overdue payments.",
      customers: "Answers frequent questions and only hands you the cases that need you.",
      marketing: "Follows up with leads and sends messages at the right time.",
      admin: "Keeps your calendar, orders and repetitive tasks in order.",
      data: "Sends you a summary of the numbers that matter, no spreadsheets needed.",
      content: "Writes drafts of posts, newsletters and copy, ready for your review.",
      dev: "Connects your tools and keeps data in sync between apps.",
    },
    planActionsEcommerce: {
      "sales-finance": "Checks orders and shipping, and flags anything running late.",
      marketing: "Wins back abandoned carts with tailored messages.",
      admin: "Warns you when a product is about to run out.",
      content: "Writes product pages ready for your site and for Google.",
    },
    noGoals: "You didn't pick any areas to hand off: that's fine, start from the chat and ask for what you need.",
    profileTitle: "Your profile",
    summary: {
      name: "Name",
      business: "Business",
      role: "Role",
      team: "Team",
      tools: "Tools",
      tone: "Tone",
      language: "Language",
      defaultAgent: "Default agent",
      none: "None",
    },
    integrationsTitle: "Connect your tools",
    integrationsHint: "Each connection takes a couple of clicks: then your agents work right inside them.",
    connectCta: "Go to connections",
    primaryCta: (agentName: string) => (agentName ? `Start with ${agentName}` : "Open your first chat"),
    returnCta: "Back to where you were",
    secondaryCta: "Go to the dashboard",
    starterPrompt: "The first request we'll send for you (you can edit it in the chat):",
    starterAutoSend: "Uses 1 credit from your free trial.",
    starterPrompts: {
      "sales-finance": "Help me get quotes and invoices in order: ask me what you need to know about my business and suggest how to automate them.",
      customers: "Collect the questions my customers ask most often and draft a ready answer for each one.",
      marketing: "Suggest a simple system to follow up with new leads so I never lose one, with the messages already written.",
      admin: "List the repetitive tasks typical of a business like mine and tell me which ones you can handle every week.",
      data: "Tell me which numbers I should check every week in my business and prepare a first report.",
      content: "Prepare a content plan for the next two weeks, with the copy for the first three posts.",
      dev: "Let's look at the tools I use and tell me which app connections would save me the most time.",
    },
    starterPromptsEcommerce: {
      "sales-finance": "Check the status of recent orders: list the unfulfilled ones and flag late shipments.",
      marketing: "Find the carts abandoned in the last 24 hours and draft a recovery message.",
      admin: "Check stock for the best-selling products and flag the ones that will run out within two weeks.",
      content: "Write three versions of the product page for our best-selling item, optimized for Google.",
    },
    starterPain: (pain: string) =>
      `This task eats more of my time than any other: "${pain}". Suggest how to automate it with agents, step by step.`,
    starterStarting: "I'm starting my business: help me list everything I need to set up and tell me which parts you can handle.",
    trialNote: "Your free trial lasts 14 days: 1,000 credits and every feature, no card needed. 1 credit = 1 message to an agent.",
  },
  defaultAgentPicker: {
    label: "Default agent for new chats",
    help: "It's the agent already selected when you open a new chat. Inside the chat you can switch with one click: the default stays the same.",
    none: "None, I'll choose each time",
    searchPlaceholder: "Search agents…",
    saved: "Saved.",
    savedNone: "Done: no default agent.",
    fallbackNotice: (name: string) => `${name} is no longer available: the chat starts with no selection. Pick another one from the selector or in Settings.`,
    dismiss: "Got it",
  },
  settings: {
    chat: {
      title: "Chat",
      tone: "Reply tone",
      language: "Reply language",
      redo: "Redo the setup",
      redoHint: "Two minutes: updates your business, goals and recommended agents.",
      redoConfirm: "Redo the setup? Your current answers will be replaced.",
    },
    reminderBanner: {
      title: "Set up your agents in two minutes",
      body: "Tell us about your business and what you want to hand off: we'll suggest an automation plan that fits.",
      cta: "Start the setup",
      dismiss: "Later",
    },
  },
};

const COPY: Record<string, OnboardingCopy> = {
  it,
  en,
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

export function getOnboardingCopy(locale: string): OnboardingCopy {
  return COPY[locale] ?? en;
}
