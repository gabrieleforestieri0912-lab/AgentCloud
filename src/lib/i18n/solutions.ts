import type { Locale } from "@/lib/i18n/constants";
import { fillLocales } from "@/lib/i18n/fallback";
import zh from "./translations/zh/solutions";
import ja from "./translations/ja/solutions";
import ru from "./translations/ru/solutions";
import fi from "./translations/fi/solutions";
import ro from "./translations/ro/solutions";
import hu from "./translations/hu/solutions";
import ar from "./translations/ar/solutions";
import sk from "./translations/sk/solutions";
import pl from "./translations/pl/solutions";
import el from "./translations/el/solutions";

/**
 * Pagine dedicate delle SOLUZIONI (voce dropdown della navbar).
 *
 * Ogni soluzione ha una pagina completa e autonoma (`/solutions/<slug>`) che
 * spiega problema, funzionamento, funzionalità, integrazioni, domande
 * frequenti e call to action. Il link del dropdown punta QUI e non a una
 * sezione della home: la landing resta un riassunto, la pagina dettagliata è
 * il posto dove si convince l'utente.
 *
 * Fonte unica per due consumatori:
 *   - la navbar (etichette corte del dropdown, via `getSolutionNavItems`);
 *   - la pagina `/solutions/[slug]` (copy completo, via `getSolution`).
 * Sono key-ate per slug così non possono andare fuori sincronia fra lingue.
 */

export const SOLUTION_SLUGS = [
  "ecommerce",
  "lead-capture",
  "product-support",
  "lead-qualification",
] as const;

export type SolutionSlug = (typeof SOLUTION_SLUGS)[number];

export function isSolutionSlug(value: unknown): value is SolutionSlug {
  return (
    typeof value === "string" && (SOLUTION_SLUGS as readonly string[]).includes(value)
  );
}

export const SOLUTION_PATHS: Record<SolutionSlug, string> = {
  ecommerce: "/solutions/ecommerce",
  "lead-capture": "/solutions/lead-capture",
  "product-support": "/solutions/product-support",
  "lead-qualification": "/solutions/lead-qualification",
};

/** Agenti del marketplace collegati a ciascuna soluzione (card in pagina). */
export const SOLUTION_AGENTS: Record<SolutionSlug, string[]> = {
  ecommerce: [
    "shopify-agent",
    "cart-recovery-agent",
    "order-shipping-manager",
    "inventory-logistics",
    "reviews-agent",
  ],
  "lead-capture": ["lead-capture", "crm-agent", "whatsapp-agent"],
  "product-support": [
    "support-agent",
    "order-shipping-manager",
    "email-agent",
    "whatsapp-agent",
  ],
  "lead-qualification": ["crm-agent", "lead-capture", "email-manager"],
};

export type SolutionCopy = {
  /** Titolo corto nel dropdown della navbar. */
  navTitle: string;
  /** Descrizione corta nel dropdown della navbar. */
  navText: string;
  metaTitle: string;
  metaDescription: string;
  badge: string;
  title: string;
  titleAccent: string;
  subtitle: string;
  challengeTitle: string;
  challengeText: string;
  challengePoints: string[];
  stepsTitle: string;
  steps: { title: string; text: string }[];
  featuresTitle: string;
  features: { title: string; text: string }[];
  integrationsTitle: string;
  integrationsText: string;
  /** Nomi di brand: non si traducono. */
  integrations: string[];
  agentsTitle: string;
  agentsText: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
  ctaTitle: string;
  ctaText: string;
  ctaPrimary: string;
  ctaSecondary: string;
};

export const SOLUTIONS: Record<Locale, Record<SolutionSlug, SolutionCopy>> =
  fillLocales<Record<SolutionSlug, SolutionCopy>>({
  it: {
    ecommerce: {
      navTitle: "E-commerce & Shopify",
      navText: "Trova prodotti, crea link al carrello e controlla gli ordini.",
      metaTitle: "E-commerce & Shopify: agenti AI per il tuo negozio | AgentCloud",
      metaDescription:
        "Ricerca prodotti, link al carrello, stato ordini, carrelli abbandonati e magazzino in automatico. Agenti collegati a Shopify, pronti in pochi minuti.",
      badge: "Soluzione · E-commerce",
      title: "Il tuo negozio online",
      titleAccent: "non si ferma mai",
      subtitle:
        "Agenti AI collegati a Shopify che cercano prodotti, costruiscono link al carrello, seguono gli ordini e riattivano i carrelli abbandonati — mentre tu ti occupi di vendere.",
      challengeTitle: "Il giorno tipo di chi gestisce un negozio",
      challengeText:
        "La maggior parte del tempo non va a far crescere il negozio, ma a rispondere alle stesse domande e a controllare a mano gli stessi numeri:",
      challengePoints: [
        "«È disponibile la taglia 42?» e altre domande che arrivano a ogni ora",
        "Controllo manuale dello stato ordini, spedizioni e resi",
        "Carrelli abbandonati che spariscono senza nessun follow-up",
      ],
      stepsTitle: "Come funziona, passo dopo passo",
      steps: [
        {
          title: "Collega Shopify",
          text: "Autorizzi il negozio con il login ufficiale Shopify in pochi click: nessun codice da scrivere, nessuna chiave da copiare a mano.",
        },
        {
          title: "Scegli l'agente",
          text: "Usi lo shopify-agent per vendita e ordini, l'inventory-logistics per magazzino e spedizioni, il cart-recovery-agent per riportare indietro i carrelli fermi.",
        },
        {
          title: "Chiedi come parli a un collega",
          text: "«Trova il modello blu, dimmi lo stock e crea un link al carrello con la taglia 42»: nessun comando speciale, solo lingua naturale.",
        },
        {
          title: "Gli agenti eseguono e riportano",
          text: "Ogni azione viene registrata nella cronologia con i token consumati: sai sempre cosa è successo, quando e quanto è costato.",
        },
      ],
      featuresTitle: "Tutto quello che fa al tuo negozio",
      features: [
        {
          title: "Ricerca prodotti",
          text: "Trova articoli per nome, taglia, colore o disponibilità e risponde con i dati reali del catalogo.",
        },
        {
          title: "Link al carrello",
          text: "Genera link diretti al carrello con le varianti giuste, pronti da incollare in chat, email o social.",
        },
        {
          title: "Stato ordini",
          text: "Controlla in tempo reale se un ordine è stato spedito, consegnato o rimborsato senza aprire l'admin.",
        },
        {
          title: "Carrelli abbandonati",
          text: "Individua i carrelli fermi e prepara il messaggio di recupero giusto, personalizzato sul prodotto.",
        },
        {
          title: "Magazzino e rifornimenti",
          text: "Segnala le scorte basse, confronta vendite e giacenze e ti avvisa prima che un articolo finisca.",
        },
        {
          title: "Recensioni e feedback",
          text: "Raccoglie le recensioni dei clienti e riassume i punti critici dei prodotti da migliorare.",
        },
      ],
      integrationsTitle: "Si collega ai tuoi strumenti",
      integrationsText:
        "Shopify è il cuore, ma i dati arrivano e tornano dove già lavori: fogli di calcolo, casella email, canali del team e pagamenti.",
      integrations: [
        "Shopify",
        "Google Sheets",
        "Gmail",
        "Slack",
        "Stripe",
        "HubSpot",
      ],
      agentsTitle: "Agenti per questa soluzione",
      agentsText:
        "Componili come vuoi: puoi partire da uno solo e aggiungerne altri quando servono.",
      faqTitle: "Domande frequenti",
      faq: [
        {
          q: "Serve saper programmare?",
          a: "No. Il collegamento a Shopify avviene con l'autorizzazione OAuth ufficiale: clicchi, autorizzi, finito. Tutto il resto si fa scrivendo in italiano (o nella tua lingua).",
        },
        {
          q: "Devo cambiare il mio negozio o un tema?",
          a: "No, il negozio resta esattamente com'è. Gli agenti leggono e operano sugli stessi dati dell'admin, senza installare temi o plugin sul frontend.",
        },
        {
          q: "Gli agenti possono cancellare ordini o prodotti?",
          a: "Le operazioni sensibili richiedono conferma e vengono registrate nella cronologia. Puoi decidere quali azioni sono libere e quali devono essere approvate.",
        },
        {
          q: "Posso provarlo senza impegni?",
          a: "Sì: ti registri, colleghi il negozio e inizi a usare gli agenti. Se non fa per te, smetti — non c'è nessun vincolo oltre l'abbonamento attivo.",
        },
      ],
      ctaTitle: "Fai lavorare la bottega, non il contrario",
      ctaText:
        "Collega Shopify e chiedi il primo comando in meno di due minuti. Il resto lo decidono i tuoi ordini.",
      ctaPrimary: "Inizia gratis",
      ctaSecondary: "Parla con noi",
    },
    "lead-capture": {
      navTitle: "Acquisizione lead",
      navText: "Cattura i contatti dai moduli e dal sito in automatico.",
      metaTitle: "Acquisizione lead: contatti automatici dai tuoi moduli | AgentCloud",
      metaDescription:
        "Moduli, chat e social diventano contatti qualificati e ordinati: raccolta automatica, arricchimento e notifiche al team vendite.",
      badge: "Soluzione · Marketing",
      title: "Ogni contatto trova",
      titleAccent: "la sua strada",
      subtitle:
        "I moduli del sito, la chat, gli email e i messaggi social vengono raccolti in automatico, arricchiti e portati al venditore giusto — senza fogli di calcolo copiati a mano.",
      challengeTitle: "Dove si perdono i lead",
      challengeText:
        "Un lead arriva e poi sparisce: nella casella di un formato sbagliato, in un foglio condiviso non aggiornato, nel messaggio Instagram letto e dimenticato.",
      challengePoints: [
        "Formulari e moduli che finiscono in caselle diverse e non rispondute in tempo",
        "Contatti copiati a mano su fogli che nessuno aggiorna davvero",
        "Nessuno sa da dove arrivano i lead che poi diventano clienti",
      ],
      stepsTitle: "Come funziona, passo dopo passo",
      steps: [
        {
          title: "Collega le fonti",
          text: "Moduli, chat del sito, WhatsApp, email e moduli Google: ogni canale dove entrano contatti diventa una fonte che gli agenti monitorano.",
        },
        {
          title: "Definisci cosa è un lead",
          text: "Dici quali contatti contano (e quali no) e con quali regole: budget indicativo, prodotto di interesse, area geografica.",
        },
        {
          title: "Gli agenti raccolgono e arricchiscono",
          text: "Ogni contatto viene normalizzato, controllato contro i duplicati e completato con le informazioni che trovi in pubblico.",
        },
        {
          title: "Il team viene avvisato",
          text: "Il vendice giusto riceve una notifica con tutto il contesto: dove è arrivato, cosa ha chiesto, cosa rispondere per prima.",
        },
      ],
      featuresTitle: "Tutto quello che fa per te",
      features: [
        {
          title: "Raccolta unificata",
          text: "Tutti i canali in un unico flusso: niente più lead persi perché erano nella casella di qualcun altro.",
        },
        {
          title: "Deduplica automatica",
          text: "Lo stesso utente che compila due moduli diventa una sola scheda, con la cronologia completa dei contatti.",
        },
        {
          title: "Arricchimento",
          text: "Nome, ruolo, azienda e contesto pubblico vengono aggiunti al contatto così il vendite non parte da zero.",
        },
        {
          title: "Notifiche al team",
          text: "Slack o email appena arriva un contatto caldo, con tutte le informazioni per rispondere al volo.",
        },
        {
          title: "Segmentazione",
          text: "I contatti vengono divisi per interesse e fase, così chi fa marketing parla a tutti con il messaggio giusto.",
        },
        {
          title: "Report di origine",
          text: "Vedi quali canali portano davvero contatti utili e dove smettere di investire.",
        },
      ],
      integrationsTitle: "Si collega ai tuoi strumenti",
      integrationsText:
        "I contatti entrano dai tuoi moduli ed escono verso il CRM, i fogli di calcolo e i canali dove il team lavora ogni giorno.",
      integrations: [
        "Google Forms",
        "Google Sheets",
        "HubSpot",
        "Gmail",
        "Slack",
        "WhatsApp",
      ],
      agentsTitle: "Agenti per questa soluzione",
      agentsText:
        "Il lead-capture raccoglie, il crm-agent ordina e notifica: insieme coprono il percorso completo.",
      faqTitle: "Domande frequenti",
      faq: [
        {
          q: "Devo cambiare i miei moduli?",
          a: "No. I moduli esistenti continuano a funzionare come sono: gli agenti leggono i dati dove arrivano oggi e li riorganizzano a valle.",
        },
        {
          q: "Funziona con il mio sito?",
          a: "Sì, purché i contatti passino per un canale collegabile: modulo email, form di terzi, chat, WhatsApp o social. Se hai dubbi, verifichiamo insieme in una call.",
        },
        {
          q: "I contatti sono conformi al GDPR?",
          a: "I dati restano tuoi, memorizzati sul tuo account, con finalità dichiarate. Il trattamento segue le preferenze che hai impostato per il tuo business.",
        },
        {
          q: "Quanto tempo serve per partire?",
          a: "Poche minuti per collegare la prima fonte. Poi affini le regole man mano che vedi passare i contatti reali.",
        },
      ],
      ctaTitle: "Smetti di rincorrere i contatti",
      ctaText:
        "Collega la prima fonte e guarda i lead arrivare ordinati, con il contesto già pronto per chi risponde.",
      ctaPrimary: "Inizia gratis",
      ctaSecondary: "Parla con noi",
    },
    "product-support": {
      navTitle: "Assistenza prodotti e ordini",
      navText: "Rispondi alle domande su prodotti e ordini 24/7.",
      metaTitle: "Assistenza clienti 24/7 su prodotti e ordini | AgentCloud",
      metaDescription:
        "Domande su prodotti, spedizioni, resi e ordini risposte in automatico, sempre con i dati reali del tuo negozio e l'intervento umano quando serve.",
      badge: "Soluzione · Supporto",
      title: "Supporto ai clienti",
      titleAccent: "24 ore su 24",
      subtitle:
        "Gli agenti rispondono alle domande ripetitive su prodotti, spedizioni e ordini usando i dati reali del tuo negozio — e passano la mano a una persona quando la situazione lo richiede.",
      challengeTitle: "Il costo delle domande ripetitive",
      challengeText:
        "La stessa domanda arriva dieci volte al giorno, a ogni ora, e la risposta giusta è sempre la stessa — ma scriverla a mano costa tempo che manca al resto.",
      challengePoints: [
        "«Dov'è il mio ordine?» ripetuta decine di volte a settimana",
        "Domande su taglie, compatibilità e materiali con risposte sbagliate al primo tentativo",
        "Messaggi fuori orario che aspettano il mattino dopo per una risposta",
      ],
      stepsTitle: "Come funziona, passo dopo passo",
      steps: [
        {
          title: "Collega i canali",
          text: "Chat del sito, email e WhatsApp diventano un'unica coda: ogni domanda entra da dove il cliente la scrive.",
        },
        {
          title: "Dai agli agenti le tue risorse",
          text: "Catalogo, pagine di aiuto e politiche di spedizione e resi: da lì arrivano le risposte, non da ricordi generici.",
        },
        {
          title: "Le risposte arrivano con i dati reali",
          text: "«Il tuo ordine 1042 è partito ieri e arriva giovedì»: gli agenti interrogano Shopify invece di indovinare.",
        },
        {
          title: "L'umano interviene quando serve",
          text: "Reclami, eccezioni e richieste sensibili finiscono a una persona con il contesto già pronto: nessun contesto perso.",
        },
      ],
      featuresTitle: "Tutto quello che fa per te",
      features: [
        {
          title: "Risposte sul prodotto",
          text: "Disponibilità, taglie, materiali e compatibilità risposte con i dati del catalogo, sempre aggiornati.",
        },
        {
          title: "Tracking ordini",
          text: "Stato, spedizione e consegna interrogati direttamente sul negozio, senza copiare numeri a mano.",
        },
        {
          title: "Resi e rimborsi",
          text: "Spiega la procedura passo passo secondo le tue regole e prepara i documenti quando serve.",
        },
        {
          title: "Sempre in ascolto",
          text: "Di notte, nei weekend e nei picchi: la coda non cresce mentre il team è fuori.",
        },
        {
          title: "Passaggio all'umano",
          text: "Quando la situazione lo richiede, la conversazione passa a una persona con tutto lo storico allegato.",
        },
        {
          title: "Riepilogo dei temi",
          text: "Vedi quali domande arrivano più spesso: è il miglior input per migliorare schede prodotto e FAQ.",
        },
      ],
      integrationsTitle: "Si collega ai tuoi strumenti",
      integrationsText:
        "Le risposte nascono dai dati del negozio e arrivano dove i tuoi clienti già scrivono, con il team informato sui canali interni.",
      integrations: ["Shopify", "Gmail", "WhatsApp", "Slack", "Google Sheets", "Notion"],
      agentsTitle: "Agenti per questa soluzione",
      agentsText:
        "support-agent per le domande, order-shipping-manager per gli ordini: insieme chiudono la maggior parte della coda.",
      faqTitle: "Domande frequenti",
      faq: [
        {
          q: "Risponde inventando le cose?",
          a: "No: le risposte sugli ordini e la disponibilità arrivano interrogando il tuo negozio. Se l'informazione non c'è, l'agente lo dice invece di improvvisare.",
        },
        {
          q: "Può gestire reclami e situazioni delicate?",
          a: "Le gestisce fino a un limite che decidi tu, poi passa a una persona con lo storico completo: il cliente non deve ripetere nulla.",
        },
        {
          q: "In quante lingue risponde?",
          a: "Nella lingua del cliente: l'agente riconosce la richiesta e risponde coerentemente, utile soprattutto se vendi fuori dall'Italia.",
        },
        {
          q: "Quanto costa rispondere a tutte queste domande?",
          a: "Dipende dal piano: ogni esecuzione consuma il pool di token del tuo abbonamento, con un tetto di sicurezza che evita sorprese.",
        },
      ],
      ctaTitle: "La coda si smaltisce da sola",
      ctaText:
        "Attiva il supporto automatico e lascia al team solo le conversazioni dove serve una persona.",
      ctaPrimary: "Inizia gratis",
      ctaSecondary: "Parla con noi",
    },
    "lead-qualification": {
      navTitle: "Qualificazione lead",
      navText: "Arricchisci i contatti e notifica le vendite con il giusto contesto.",
      metaTitle: "Qualificazione lead: contatti pronti per il vendite | AgentCloud",
      metaDescription:
        "I contatti arrivano ordinati per priorità, con contesto e prossima azione: il team vendite lavora solo sui lead pronti a parlare.",
      badge: "Soluzione · Vendite",
      title: "Più lead pronti,",
      titleAccent: "meno tempo perso",
      subtitle:
        "Gli agenti ordinano i contatti per probabilità, arricchiscono la scheda con il contesto e avvisano il vendite nel momento giusto — così nessun lead resta nel limbo.",
      challengeTitle: "Dove si ferma il lavoro di vendita",
      challengeText:
        "Il problema raramente è non avere contatti: è non sapere quali pesare prima e perché, e quindi rispondere tutti allo stesso modo o troppo tardi.",
      challengePoints: [
        "Tutti i lead trattati allo stesso modo, indipendentemente dalla qualità",
        "Schede contatto vuote: chi chiama non sa da dove viene la persona",
        "Il vendite scopre un contatto caldo giorni dopo che è arrivato",
      ],
      stepsTitle: "Come funziona, passo dopo passo",
      steps: [
        {
          title: "Arriva il contatto",
          text: "Da moduli, chat, email o referral: entra nel flusso con tutte le informazioni del canale di origine.",
        },
        {
          title: "Arricchimento e controllo",
          text: "L'agente completa la scheda con il contesto pubblico, toglie i duplicati e collega il contatto a eventuali conversazioni già aperte.",
        },
        {
          title: "Punteggio e priorità",
          text: "In base alle regole che hai definito, ogni lead riceve una priorità: chi richiede attenzione oggi e chi può aspettare.",
        },
        {
          title: "Notifica con contesto",
          text: "Il vendite riceve il contatto con riassunto, storico e prossima azione suggerita: si parte già informati.",
        },
      ],
      featuresTitle: "Tutto quello che fa per te",
      features: [
        {
          title: "Arricchimento scheda",
          text: "Ruolo, azienda e contesto arrivano sulla scheda prima che il vendite cominci a parlare.",
        },
        {
          title: "Punteggio lead",
          text: "Regole chiare che decidono la priorità, modificabili quando il profilo del cliente ideale cambia.",
        },
        {
          title: "Riassunto della conversazione",
          text: "Cosa ha chiesto, cosa ha detto, cosa manca: un paragrafo che si legge in dieci secondi.",
        },
        {
          title: "Prossima azione",
          text: "Ogni contatto porta con sé il passo successivo suggerito, così nessun lead resta fermo senza motivo.",
        },
        {
          title: "Notifiche al momento giusto",
          text: "Slack o email al vendite giusto, con il contesto allegato: niente «ti mando il contatto dopo».",
        },
        {
          title: "Storico e tracciabilità",
          text: "Tutti i passaggi restano registrati: sai perché un lead è salito o è sceso di priorità.",
        },
      ],
      integrationsTitle: "Si collega ai tuoi strumenti",
      integrationsText:
        "I contatti arrivano dai canali di acquisizione e la priorità esce verso il CRM e i canali del team vendite.",
      integrations: ["HubSpot", "Google Sheets", "Gmail", "Slack", "Notion", "WhatsApp"],
      agentsTitle: "Agenti per questa soluzione",
      agentsText:
        "crm-agent per la scheda e le notifiche, lead-capture per la raccolta: la coppia che porta i contatti a buon fine.",
      faqTitle: "Domande frequenti",
      faq: [
        {
          q: "Come decidi quali lead sono migliori?",
          a: "Con regole che definisci tu (settore, dimensione, interesse mostrato, fonte) e che puoi aggiornare in qualsiasi momento: nessuna scatola nera.",
        },
        {
          q: "Si collega al CRM che uso già?",
          a: "Sì, l'integrazione con HubSpot è pronta e i dati comunque restano consultabili su fogli e database. Se usi altro, verifichiamo il collegamento insieme.",
        },
        {
          q: "Il vendite perde qualche contatto?",
          a: "No: ogni contatto resta nel flusso con la sua priorità. Le notifiche servono solo a far arrivare prima quelli più caldi.",
        },
        {
          q: "Serve un periodo di adaptatione per l'agente?",
          a: "No, ma nei primi giorni conviene rivedere insieme le priorità: con qualche ritocco le regole rispecchiano davvero il tuo mercato.",
        },
      ],
      ctaTitle: "Porta al vendite solo i lead pronti",
      ctaText:
        "Attiva la qualificazione e lascia che siano gli agenti a decidere da dove partire ogni mattina.",
      ctaPrimary: "Inizia gratis",
      ctaSecondary: "Parla con noi",
    },
  },
  en: {
    ecommerce: {
      navTitle: "Shopify & E-commerce",
      navText: "Find products, build cart links, and check order status.",
      metaTitle: "Shopify & E-commerce: AI agents for your store | AgentCloud",
      metaDescription:
        "Product search, cart links, order status, abandoned carts and inventory on autopilot. Shopify-connected agents, ready in minutes.",
      badge: "Solution · E-commerce",
      title: "Your online store",
      titleAccent: "never stops",
      subtitle:
        "AI agents connected to Shopify that find products, build cart links, track orders and win back abandoned carts — while you focus on selling.",
      challengeTitle: "The typical day of a store owner",
      challengeText:
        "Most of the time doesn't go into growing the store, but into answering the same questions and checking the same numbers by hand:",
      challengePoints: [
        "“Do you have this in size 42?” and the same questions around the clock",
        "Manually checking order, shipping and return status",
        "Abandoned carts that disappear without any follow-up",
      ],
      stepsTitle: "How it works, step by step",
      steps: [
        {
          title: "Connect Shopify",
          text: "Authorize your store with the official Shopify login in a few clicks: no code to write, no keys to copy.",
        },
        {
          title: "Pick your agents",
          text: "Use shopify-agent for sales and orders, inventory-logistics for stock and shipping, cart-recovery-agent to win back stalled carts.",
        },
        {
          title: "Ask like you'd ask a teammate",
          text: "“Find the blue model, tell me the stock and build a cart link for size 42”: no special commands, just natural language.",
        },
        {
          title: "Agents act and report back",
          text: "Every action is logged in the history with the tokens it consumed: you always know what happened, when and what it cost.",
        },
      ],
      featuresTitle: "Everything it does for your store",
      features: [
        {
          title: "Product search",
          text: "Find items by name, size, colour or availability and answer with real catalogue data.",
        },
        {
          title: "Cart links",
          text: "Generate direct cart links with the right variants, ready to paste into chat, email or social.",
        },
        {
          title: "Order status",
          text: "Check in real time whether an order shipped, was delivered or refunded without opening the admin.",
        },
        {
          title: "Abandoned carts",
          text: "Spot stalled carts and craft the right recovery message, personalised per product.",
        },
        {
          title: "Inventory & reordering",
          text: "Flags low stock, compares sales with holdings and warns you before an item runs out.",
        },
        {
          title: "Reviews & feedback",
          text: "Collects customer reviews and summarises the pain points worth fixing.",
        },
      ],
      integrationsTitle: "Connects to your tools",
      integrationsText:
        "Shopify is the heart, but data flows in and out where you already work: spreadsheets, inbox, team channels and payments.",
      integrations: [
        "Shopify",
        "Google Sheets",
        "Gmail",
        "Slack",
        "Stripe",
        "HubSpot",
      ],
      agentsTitle: "Agents for this solution",
      agentsText:
        "Compose them as you like: start with one and add more whenever you need them.",
      faqTitle: "Frequently asked questions",
      faq: [
        {
          q: "Do I need to know how to code?",
          a: "No. Connecting Shopify uses the official OAuth login: click, authorize, done. Everything else is done by writing in your own language.",
        },
        {
          q: "Do I have to change my store or theme?",
          a: "No, the store stays exactly as it is. Agents read and act on the same data as the admin, without installing themes or frontend plugins.",
        },
        {
          q: "Can agents delete orders or products?",
          a: "Sensitive operations require confirmation and are logged in the history. You decide which actions run freely and which need approval.",
        },
        {
          q: "Can I try it without commitment?",
          a: "Yes: sign up, connect the store and start using the agents. If it's not for you, stop — there is no lock-in beyond the active subscription.",
        },
      ],
      ctaTitle: "Let the store work for you",
      ctaText:
        "Connect Shopify and issue your first command in under two minutes. Your orders do the rest.",
      ctaPrimary: "Start free",
      ctaSecondary: "Talk to us",
    },
    "lead-capture": {
      navTitle: "Lead Capture",
      navText: "Capture contacts from forms and your site automatically.",
      metaTitle: "Lead capture: contacts straight from your forms | AgentCloud",
      metaDescription:
        "Forms, chat and social become qualified, organised contacts: automatic collection, enrichment and sales notifications.",
      badge: "Solution · Marketing",
      title: "Every contact finds",
      titleAccent: "its own path",
      subtitle:
        "Site forms, chat, email and social messages are collected automatically, enriched and routed to the right seller — no more copy-pasted spreadsheets.",
      challengeTitle: "Where leads go missing",
      challengeText:
        "A lead arrives and then vanishes: into the wrong inbox, into a shared sheet nobody updates, into an Instagram message read and forgotten.",
      challengePoints: [
        "Forms landing in different inboxes and answered too late",
        "Contacts copied by hand into spreadsheets nobody really maintains",
        "No idea which channels produce the leads that become customers",
      ],
      stepsTitle: "How it works, step by step",
      steps: [
        {
          title: "Connect your sources",
          text: "Site forms, chat, WhatsApp, email and Google Forms: every channel where contacts enter becomes a monitored source.",
        },
        {
          title: "Define what counts as a lead",
          text: "Say which contacts matter (and which don't) and under which rules: indicative budget, product interest, geography.",
        },
        {
          title: "Agents collect and enrich",
          text: "Every contact is normalised, checked for duplicates and completed with publicly available context.",
        },
        {
          title: "The team gets notified",
          text: "The right seller receives a notification with full context: where it came from, what they asked, what to answer first.",
        },
      ],
      featuresTitle: "Everything it does for you",
      features: [
        {
          title: "Unified collection",
          text: "All channels in one pipeline: no more leads lost because they sat in someone else's inbox.",
        },
        {
          title: "Automatic dedupe",
          text: "The same person filling two forms becomes one card, with the full history of touchpoints.",
        },
        {
          title: "Enrichment",
          text: "Name, role, company and public context are added so the seller never starts from zero.",
        },
        {
          title: "Team notifications",
          text: "Slack or email the moment a warm contact arrives, with everything needed to reply instantly.",
        },
        {
          title: "Segmentation",
          text: "Contacts are split by interest and stage, so marketing speaks to each group with the right message.",
        },
        {
          title: "Source reporting",
          text: "See which channels actually bring useful contacts and where to stop investing.",
        },
      ],
      integrationsTitle: "Connects to your tools",
      integrationsText:
        "Contacts come in from your forms and out to the CRM, spreadsheets and channels your team uses every day.",
      integrations: [
        "Google Forms",
        "Google Sheets",
        "HubSpot",
        "Gmail",
        "Slack",
        "WhatsApp",
      ],
      agentsTitle: "Agents for this solution",
      agentsText:
        "lead-capture collects, crm-agent organises and notifies: together they cover the whole journey.",
      faqTitle: "Frequently asked questions",
      faq: [
        {
          q: "Do I have to change my forms?",
          a: "No. Existing forms keep working exactly as they are: agents read the data where it lands today and reorganise it downstream.",
        },
        {
          q: "Does it work with my website?",
          a: "Yes, as long as contacts come through a connectable channel: email form, third-party form, chat, WhatsApp or social. Unsure? We'll check together on a call.",
        },
        {
          q: "Is the data GDPR compliant?",
          a: "The data stays yours, stored on your account, with declared purposes. Processing follows the preferences you configure for your business.",
        },
        {
          q: "How long does setup take?",
          a: "A few minutes to connect the first source. Then you refine the rules as you watch real contacts come through.",
        },
      ],
      ctaTitle: "Stop chasing contacts",
      ctaText:
        "Connect your first source and watch leads arrive organised, with context already ready for whoever replies.",
      ctaPrimary: "Start free",
      ctaSecondary: "Talk to us",
    },
    "product-support": {
      navTitle: "Product & Order Support",
      navText: "Answer product and order questions 24/7.",
      metaTitle: "24/7 product and order support | AgentCloud",
      metaDescription:
        "Product, shipping, returns and order questions answered automatically — always with your store's real data, and a human when it matters.",
      badge: "Solution · Support",
      title: "Customer support",
      titleAccent: "around the clock",
      subtitle:
        "Agents answer the repetitive questions about products, shipping and orders using your store's real data — and hand over to a person when the situation calls for it.",
      challengeTitle: "The cost of repetitive questions",
      challengeText:
        "The same question arrives ten times a day, at all hours, and the right answer is always the same — but typing it by hand costs time everything else needs.",
      challengePoints: [
        "“Where is my order?” repeated dozens of times a week",
        "Questions about sizes, compatibility and materials answered wrong on the first try",
        "Messages outside office hours waiting until the next morning",
      ],
      stepsTitle: "How it works, step by step",
      steps: [
        {
          title: "Connect the channels",
          text: "Site chat, email and WhatsApp become a single queue: every question enters where the customer writes it.",
        },
        {
          title: "Give agents your resources",
          text: "Catalogue, help pages, shipping and returns policies: answers come from there, not from generic guesses.",
        },
        {
          title: "Answers with real data",
          text: "“Order 1042 shipped yesterday and arrives Thursday”: agents query Shopify instead of guessing.",
        },
        {
          title: "Humans step in when needed",
          text: "Complaints, exceptions and sensitive requests reach a person with context already attached: nothing is lost.",
        },
      ],
      featuresTitle: "Everything it does for you",
      features: [
        {
          title: "Product answers",
          text: "Availability, sizes, materials and compatibility answered from catalogue data, always current.",
        },
        {
          title: "Order tracking",
          text: "Status, shipping and delivery queried directly on the store, no manual copy-paste.",
        },
        {
          title: "Returns & refunds",
          text: "Explains the process step by step under your rules and prepares the paperwork when needed.",
        },
        {
          title: "Always listening",
          text: "Nights, weekends and peaks: the queue doesn't grow while the team is off.",
        },
        {
          title: "Human handoff",
          text: "When it matters, the conversation moves to a person with the full history attached.",
        },
        {
          title: "Theme summaries",
          text: "See which questions come up most: the best input for better product pages and FAQs.",
        },
      ],
      integrationsTitle: "Connects to your tools",
      integrationsText:
        "Answers come from your store's data and land where your customers already write, keeping the team informed on internal channels.",
      integrations: ["Shopify", "Gmail", "WhatsApp", "Slack", "Google Sheets", "Notion"],
      agentsTitle: "Agents for this solution",
      agentsText:
        "support-agent for questions, order-shipping-manager for orders: together they clear most of the queue.",
      faqTitle: "Frequently asked questions",
      faq: [
        {
          q: "Does it make things up?",
          a: "No: order and availability answers come from querying your store. If the information isn't there, the agent says so instead of improvising.",
        },
        {
          q: "Can it handle complaints and delicate situations?",
          a: "It handles them up to a limit you set, then hands over to a person with the full history: the customer never repeats themselves.",
        },
        {
          q: "How many languages does it answer in?",
          a: "The customer's language: the agent recognises the request and replies consistently — useful if you sell outside your home market.",
        },
        {
          q: "What does it cost to answer all these questions?",
          a: "It depends on the plan: each run consumes your subscription's token pool, with a safety cap that prevents surprises.",
        },
      ],
      ctaTitle: "The queue clears itself",
      ctaText:
        "Turn on automatic support and leave the team only the conversations where a person is needed.",
      ctaPrimary: "Start free",
      ctaSecondary: "Talk to us",
    },
    "lead-qualification": {
      navTitle: "Lead Qualification",
      navText: "Enrich contacts and notify sales with the right context.",
      metaTitle: "Lead qualification: contacts ready for sales | AgentCloud",
      metaDescription:
        "Contacts arrive sorted by priority with context and a next step: sales only works the leads that are ready to talk.",
      badge: "Solution · Sales",
      title: "More ready leads,",
      titleAccent: "less time wasted",
      subtitle:
        "Agents rank contacts by likelihood, enrich the card with context and alert the seller at the right moment — so no lead sits in limbo.",
      challengeTitle: "Where sales work stalls",
      challengeText:
        "The problem is rarely a lack of contacts: it's not knowing which ones to weigh first and why, so everyone gets the same treatment — or a late reply.",
      challengePoints: [
        "Every lead treated the same regardless of quality",
        "Empty contact cards: the seller has no idea where the person came from",
        "A warm contact discovered days after it arrived",
      ],
      stepsTitle: "How it works, step by step",
      steps: [
        {
          title: "A contact arrives",
          text: "From forms, chat, email or referrals: it enters the pipeline with all the context of its source channel.",
        },
        {
          title: "Enrichment and checks",
          text: "The agent completes the card with public context, removes duplicates and links the contact to any open conversations.",
        },
        {
          title: "Scoring and priority",
          text: "Under the rules you defined, every lead gets a priority: what needs attention today and what can wait.",
        },
        {
          title: "Notification with context",
          text: "The seller receives the contact with a summary, history and suggested next step: you start already informed.",
        },
      ],
      featuresTitle: "Everything it does for you",
      features: [
        {
          title: "Card enrichment",
          text: "Role, company and context land on the card before the seller starts talking.",
        },
        {
          title: "Lead scoring",
          text: "Clear rules that set priority, editable whenever your ideal customer profile changes.",
        },
        {
          title: "Conversation summaries",
          text: "What they asked, what was said, what's missing: one paragraph read in ten seconds.",
        },
        {
          title: "Next action",
          text: "Every contact carries its suggested next step, so no lead stalls without a reason.",
        },
        {
          title: "Timely notifications",
          text: "Slack or email to the right seller with context attached: no more “I'll send you that contact later”.",
        },
        {
          title: "History & traceability",
          text: "Every step is recorded: you know why a lead moved up or down in priority.",
        },
      ],
      integrationsTitle: "Connects to your tools",
      integrationsText:
        "Contacts come from your acquisition channels and priorities flow out to the CRM and your sales team's channels.",
      integrations: ["HubSpot", "Google Sheets", "Gmail", "Slack", "Notion", "WhatsApp"],
      agentsTitle: "Agents for this solution",
      agentsText:
        "crm-agent for cards and notifications, lead-capture for collection: the pair that brings contacts home.",
      faqTitle: "Frequently asked questions",
      faq: [
        {
          q: "How do you decide which leads are better?",
          a: "With rules you define (industry, size, shown interest, source) and can update at any time: no black box.",
        },
        {
          q: "Does it connect to the CRM I already use?",
          a: "Yes, HubSpot integration is ready and the data remains available in spreadsheets and databases. Using something else? We'll check the connection together.",
        },
        {
          q: "Could a seller miss a contact?",
          a: "No: every contact stays in the pipeline with its priority. Notifications only surface the hottest ones first.",
        },
        {
          q: "Does the agent need a training period?",
          a: "No, but reviewing priorities together in the first few days pays off: a few tweaks make the rules truly match your market.",
        },
      ],
      ctaTitle: "Send sales only ready leads",
      ctaText:
        "Turn on qualification and let agents decide where to start every morning.",
      ctaPrimary: "Start free",
      ctaSecondary: "Talk to us",
    },
  },
  es: {
    ecommerce: {
      navTitle: "Shopify y E-commerce",
      navText: "Busca productos, crea enlaces al carrito y consulta el estado de los pedidos.",
      metaTitle: "Shopify y E-commerce: agentes IA para tu tienda | AgentCloud",
      metaDescription:
        "Búsqueda de productos, enlaces al carrito, estado de pedidos, carritos abandonados e inventario en automático. Agentes conectados a Shopify, listos en minutos.",
      badge: "Solución · E-commerce",
      title: "Tu tienda online",
      titleAccent: "nunca se detiene",
      subtitle:
        "Agentes IA conectados a Shopify que buscan productos, crean enlaces al carrito, siguen los pedidos y recuperan carritos abandonados — mientras tú te dedicas a vender.",
      challengeTitle: "El día típico de quien gestiona una tienda",
      challengeText:
        "La mayor parte del tiempo no va en hacer crecer la tienda, sino en responder las mismas preguntas y revisar a mano los mismos números:",
      challengePoints: [
        "«¿Tienes la talla 42?» y las mismas preguntas a cualquier hora",
        "Revisión manual del estado de pedidos, envíos y devoluciones",
        "Carritos abandonados que desaparecen sin ningún seguimiento",
      ],
      stepsTitle: "Cómo funciona, paso a paso",
      steps: [
        {
          title: "Conecta Shopify",
          text: "Autorizas la tienda con el login oficial de Shopify en pocos clics: sin escribir código ni copiar claves.",
        },
        {
          title: "Elige tus agentes",
          text: "Usa shopify-agent para ventas y pedidos, inventory-logistics para inventario y envíos, cart-recovery-agent para recuperar carritos parados.",
        },
        {
          title: "Pregunta como le hablarías a un compañero",
          text: "«Busca el modelo azul, dime el stock y crea un enlace al carrito con la talla 42»: sin comandos especiales, solo lenguaje natural.",
        },
        {
          title: "Los agentes actúan y reportan",
          text: "Cada acción queda registrada en el historial con los tokens consumidos: sabes siempre qué pasó, cuándo y cuánto costó.",
        },
      ],
      featuresTitle: "Todo lo que hace por tu tienda",
      features: [
        {
          title: "Búsqueda de productos",
          text: "Encuentra artículos por nombre, talla, color o disponibilidad y responde con datos reales del catálogo.",
        },
        {
          title: "Enlaces al carrito",
          text: "Genera enlaces directos al carrito con las variantes correctas, listos para pegar en chat, email o redes.",
        },
        {
          title: "Estado de pedidos",
          text: "Comprueba en tiempo real si un pedido se envió, entregó o reembolsó sin abrir el admin.",
        },
        {
          title: "Carritos abandonados",
          text: "Detecta carritos parados y prepara el mensaje de recuperación adecuado, personalizado por producto.",
        },
        {
          title: "Inventario y reposición",
          text: "Avisa del stock bajo, compara ventas con existencias y te avisa antes de que un artículo se agote.",
        },
        {
          title: "Reseñas y opiniones",
          text: "Recoge las reseñas de los clientes y resume los puntos débiles de los productos a mejorar.",
        },
      ],
      integrationsTitle: "Se conecta con tus herramientas",
      integrationsText:
        "Shopify es el corazón, pero los datos entran y salen donde ya trabajas: hojas de cálculo, bandeja de entrada, canales del equipo y pagos.",
      integrations: [
        "Shopify",
        "Google Sheets",
        "Gmail",
        "Slack",
        "Stripe",
        "HubSpot",
      ],
      agentsTitle: "Agentes para esta solución",
      agentsText:
        "Combínalos como quieras: puedes empezar con uno y añadir más cuando los necesites.",
      faqTitle: "Preguntas frecuentes",
      faq: [
        {
          q: "¿Hay que saber programar?",
          a: "No. La conexión con Shopify usa el OAuth oficial: haces clic, autorizas y listo. Todo lo demás se hace escribiendo en tu idioma.",
        },
        {
          q: "¿Tengo que cambiar mi tienda o el tema?",
          a: "No, la tienda queda exactamente igual. Los agentes leen y operan con los mismos datos del admin, sin instalar temas ni plugins en el frontend.",
        },
        {
          q: "¿Pueden los agentes borrar pedidos o productos?",
          a: "Las operaciones sensibles requieren confirmación y quedan registradas en el historial. Tú decides qué acciones son libres y cuáles necesitan aprobación.",
        },
        {
          q: "¿Puedo probarlo sin compromisos?",
          a: "Sí: te registras, conectas la tienda y empiezas a usar los agentes. Si no es lo tuyo, lo dejas — no hay más ataduras que la suscripción activa.",
        },
      ],
      ctaTitle: "Que la tienda trabaje para ti",
      ctaText:
        "Conecta Shopify y lanza tu primer comando en menos de dos minutos. El resto lo deciden tus pedidos.",
      ctaPrimary: "Empieza gratis",
      ctaSecondary: "Hablemos",
    },
    "lead-capture": {
      navTitle: "Captura de leads",
      navText: "Captura contactos de formularios y tu sitio automáticamente.",
      metaTitle: "Captura de leads: contactos automáticos desde tus formularios | AgentCloud",
      metaDescription:
        "Formularios, chat y redes se convierten en contactos cualificados y ordenados: recogida automática, enriquecimiento y avisos al equipo de ventas.",
      badge: "Solución · Marketing",
      title: "Cada contacto encuentra",
      titleAccent: "su propio camino",
      subtitle:
        "Los formularios del sitio, el chat, el email y los mensajes sociales se recogen automáticamente, se enriquecen y llegan al vendedor adecuado — sin hojas de cálculo copiadas a mano.",
      challengeTitle: "Dónde se pierden los leads",
      challengeText:
        "Un lead llega y luego desaparece: en una bandeja equivocada, en una hoja compartida que nadie actualiza, en un mensaje de Instagram leído y olvidado.",
      challengePoints: [
        "Formularios que acaban en bandejas distintas y se contestan tarde",
        "Contactos copiados a mano en hojas que nadie mantiene de verdad",
        "Nadie sabe de dónde vienen los leads que luego se convierten en clientes",
      ],
      stepsTitle: "Cómo funciona, paso a paso",
      steps: [
        {
          title: "Conecta las fuentes",
          text: "Formularios, chat del sitio, WhatsApp, email y formularios Google: cada canal por donde entran contactos pasa a ser una fuente monitorizada.",
        },
        {
          title: "Define qué es un lead",
          text: "Dices qué contactos cuentan (y cuáles no) y con qué reglas: presupuesto orientativo, interés en producto, zona geográfica.",
        },
        {
          title: "Los agentes recogen y enriquecen",
          text: "Cada contacto se normaliza, se comprueba contra duplicados y se completa con la información pública disponible.",
        },
        {
          title: "El equipo recibe el aviso",
          text: "El vendedor adecuado recibe una notificación con todo el contexto: de dónde vino, qué pidió y qué responder primero.",
        },
      ],
      featuresTitle: "Todo lo que hace por ti",
      features: [
        {
          title: "Recogida unificada",
          text: "Todos los canales en un solo flujo: se acabaron los leads perdidos por estar en la bandeja de otra persona.",
        },
        {
          title: "Deduplicación automática",
          text: "La misma persona que rellena dos formularios se convierte en una sola ficha, con el historial completo.",
        },
        {
          title: "Enriquecimiento",
          text: "Nombre, cargo, empresa y contexto público se añaden al contacto para que el vendedor no parta de cero.",
        },
        {
          title: "Avisos al equipo",
          text: "Slack o email en cuanto llega un contacto caliente, con todo lo necesario para responder al instante.",
        },
        {
          title: "Segmentación",
          text: "Los contactos se dividen por interés y fase, así marketing habla a cada grupo con el mensaje adecuado.",
        },
        {
          title: "Informe de origen",
          text: "Ves qué canales traen de verdad contactos útiles y dónde dejar de invertir.",
        },
      ],
      integrationsTitle: "Se conecta con tus herramientas",
      integrationsText:
        "Los contactos entran desde tus formularios y salen hacia el CRM, las hojas de cálculo y los canales donde el equipo trabaja cada día.",
      integrations: [
        "Google Forms",
        "Google Sheets",
        "HubSpot",
        "Gmail",
        "Slack",
        "WhatsApp",
      ],
      agentsTitle: "Agentes para esta solución",
      agentsText:
        "lead-capture recoge, crm-agent ordena y avisa: juntos cubren el recorrido completo.",
      faqTitle: "Preguntas frecuentes",
      faq: [
        {
          q: "¿Tengo que cambiar mis formularios?",
          a: "No. Los formularios existentes siguen funcionando igual: los agentes leen los datos donde llegan hoy y los reorganizan aguas abajo.",
        },
        {
          q: "¿Funciona con mi sitio web?",
          a: "Sí, siempre que los contactos lleguen por un canal conectable: formulario de email, formulario de terceros, chat, WhatsApp o redes. Si tienes dudas, lo revisamos en una llamada.",
        },
        {
          q: "¿Los datos cumplen el RGPD?",
          a: "Los datos siguen siendo tuyos, guardados en tu cuenta, con finalidad declarada. El tratamiento sigue las preferencias que configures para tu negocio.",
        },
        {
          q: "¿Cuánto tiempo lleva empezar?",
          a: "Pocos minutos para conectar la primera fuente. Después afinas las reglas a medida que ves pasar los contactos reales.",
        },
      ],
      ctaTitle: "Deja de perseguir contactos",
      ctaText:
        "Conecta la primera fuente y mira llegar los leads ordenados, con el contexto ya listo para quien responda.",
      ctaPrimary: "Empieza gratis",
      ctaSecondary: "Hablemos",
    },
    "product-support": {
      navTitle: "Soporte de productos y pedidos",
      navText: "Responde preguntas sobre productos y pedidos 24/7.",
      metaTitle: "Soporte al cliente 24/7 en productos y pedidos | AgentCloud",
      metaDescription:
        "Preguntas sobre productos, envíos, devoluciones y pedidos respondidas en automático, siempre con los datos reales de tu tienda y con intervención humana cuando hace falta.",
      badge: "Solución · Soporte",
      title: "Soporte a clientes",
      titleAccent: "24 horas al día",
      subtitle:
        "Los agentes responden las preguntas repetitivas sobre productos, envíos y pedidos usando los datos reales de tu tienda — y pasan la mano a una persona cuando la situación lo requiere.",
      challengeTitle: "El costo de las preguntas repetitivas",
      challengeText:
        "La misma pregunta llega diez veces al día, a cualquier hora, y la respuesta correcta siempre es la misma — pero escribirla a mano cuesta tiempo que falta para lo demás.",
      challengePoints: [
        "«¿Dónde está mi pedido?» repetida decenas de veces por semana",
        "Preguntas de tallas, compatibilidad y materiales con respuestas erróneas al primer intento",
        "Mensajes fuera de horario que esperan hasta la mañana siguiente",
      ],
      stepsTitle: "Cómo funciona, paso a paso",
      steps: [
        {
          title: "Conecta los canales",
          text: "Chat del sitio, email y WhatsApp se convierten en una sola cola: cada pregunta entra por donde el cliente la escribe.",
        },
        {
          title: "Dale a los agentes tus recursos",
          text: "Catálogo, páginas de ayuda y políticas de envío y devolución: de ahí salen las respuestas, no de recordatorios genéricos.",
        },
        {
          title: "Respuestas con datos reales",
          text: "«Tu pedido 1042 salió ayer y llega el jueves»: los agentes consultan Shopify en lugar de adivinar.",
        },
        {
          title: "Un humano interviene cuando hace falta",
          text: "Reclamaciones, excepciones y peticiones sensibles llegan a una persona con el contexto ya preparado: nada se pierde.",
        },
      ],
      featuresTitle: "Todo lo que hace por ti",
      features: [
        {
          title: "Respuestas de producto",
          text: "Disponibilidad, tallas, materiales y compatibilidad respondidas con datos del catálogo, siempre actualizados.",
        },
        {
          title: "Seguimiento de pedidos",
          text: "Estado, envío y entrega consultados directamente en la tienda, sin copiar números a mano.",
        },
        {
          title: "Devoluciones y reembolsos",
          text: "Explica el proceso paso a paso según tus reglas y prepara la documentación cuando hace falta.",
        },
        {
          title: "Siempre pendiente",
          text: "De noche, los fines de semana y en picos: la cola no crece mientras el equipo está fuera.",
        },
        {
          title: "Paso a humano",
          text: "Cuando la situación lo requiere, la conversación pasa a una persona con todo el historial adjunto.",
        },
        {
          title: "Resumen de temas",
          text: "Ves qué preguntas llegan más: la mejor base para mejorar fichas de producto y FAQ.",
        },
      ],
      integrationsTitle: "Se conecta con tus herramientas",
      integrationsText:
        "Las respuestas nacen de los datos de la tienda y llegan donde tus clientes ya escriben, manteniendo al equipo informado en los canales internos.",
      integrations: ["Shopify", "Gmail", "WhatsApp", "Slack", "Google Sheets", "Notion"],
      agentsTitle: "Agentes para esta solución",
      agentsText:
        "support-agent para las preguntas, order-shipping-manager para los pedidos: juntos vacían la mayor parte de la cola.",
      faqTitle: "Preguntas frecuentes",
      faq: [
        {
          q: "¿Responde inventando cosas?",
          a: "No: las respuestas sobre pedidos y disponibilidad salen de consultar tu tienda. Si la información no existe, el agente lo dice en lugar de improvisar.",
        },
        {
          q: "¿Puede gestionar reclamaciones?",
          a: "Las gestiona hasta un límite que tú decides y luego pasa a una persona con el historial completo: el cliente no tiene que repetir nada.",
        },
        {
          q: "¿En cuántas idiomas responde?",
          a: "En el idioma del cliente: el agente reconoce la petición y responde de forma coherente, útil sobre todo si vendes fuera de tu país.",
        },
        {
          q: "¿Cuánto cuesta responder a todas estas preguntas?",
          a: "Depende del plan: cada ejecución consume el pool de tokens de tu suscripción, con un tope de seguridad que evita sorpresas.",
        },
      ],
      ctaTitle: "La cola se vacía sola",
      ctaText:
        "Activa el soporte automático y deja al equipo solo las conversaciones donde hace falta una persona.",
      ctaPrimary: "Empieza gratis",
      ctaSecondary: "Hablemos",
    },
    "lead-qualification": {
      navTitle: "Cualificación de leads",
      navText: "Enriquece los contactos y avisa a ventas con el contexto adecuado.",
      metaTitle: "Cualificación de leads: contactos listos para ventas | AgentCloud",
      metaDescription:
        "Los contactos llegan ordenados por prioridad, con contexto y siguiente acción: ventas trabaja solo los leads dispuestos a hablar.",
      badge: "Solución · Ventas",
      title: "Más leads listos,",
      titleAccent: "menos tiempo perdido",
      subtitle:
        "Los agentes ordenan los contactos por probabilidad, enriquecen la ficha con el contexto y avisan al vendedor en el momento justo — así ningún lead se queda en el limbo.",
      challengeTitle: "Dónde se detiene el trabajo de ventas",
      challengeText:
        "El problema rara vez es no tener contactos: es no saber cuáles pesar primero y por qué, y tratar a todos igual — o responder demasiado tarde.",
      challengePoints: [
        "Todos los leads tratados igual, sin importar su calidad",
        "Fichas vacías: quien llama no sabe de dónde viene la persona",
        "Un contacto caliente descubierto días después de haber llegado",
      ],
      stepsTitle: "Cómo funciona, paso a paso",
      steps: [
        {
          title: "Llega el contacto",
          text: "Desde formularios, chat, email o referidos: entra en el flujo con toda la información del canal de origen.",
        },
        {
          title: "Enriquecimiento y control",
          text: "El agente completa la ficha con contexto público, elimina duplicados y vincula el contacto a conversaciones ya abiertas.",
        },
        {
          title: "Puntuación y prioridad",
          text: "Según las reglas que definiste, cada lead recibe una prioridad: qué requiere atención hoy y qué puede esperar.",
        },
        {
          title: "Aviso con contexto",
          text: "El vendedor recibe el contacto con resumen, historial y siguiente acción sugerida: se parte ya informado.",
        },
      ],
      featuresTitle: "Todo lo que hace por ti",
      features: [
        {
          title: "Ficha enriquecida",
          text: "Cargo, empresa y contexto llegan a la ficha antes de que el vendedor empiece a hablar.",
        },
        {
          title: "Puntuación de leads",
          text: "Reglas claras que fijan la prioridad, editables cuando cambie tu cliente ideal.",
        },
        {
          title: "Resumen de conversación",
          text: "Qué pidió, qué se dijo, qué falta: un párrafo que se lee en diez segundos.",
        },
        {
          title: "Siguiente acción",
          text: "Cada contacto lleva su paso siguiente sugerido, para que ningún lead se quede parado sin motivo.",
        },
        {
          title: "Avisos oportunos",
          text: "Slack o email al vendedor adecuado con el contexto adjunto: se acabó «te paso el contacto luego».",
        },
        {
          title: "Historial y trazabilidad",
          text: "Cada paso queda registrado: sabes por qué un contacto subió o bajó de prioridad.",
        },
      ],
      integrationsTitle: "Se conecta con tus herramientas",
      integrationsText:
        "Los contactos llegan desde tus canales de adquisición y las prioridades salen hacia el CRM y los canales del equipo de ventas.",
      integrations: ["HubSpot", "Google Sheets", "Gmail", "Slack", "Notion", "WhatsApp"],
      agentsTitle: "Agentes para esta solución",
      agentsText:
        "crm-agent para la ficha y los avisos, lead-capture para la recogida: la pareja que lleva los contactos a buen puerto.",
      faqTitle: "Preguntas frecuentes",
      faq: [
        {
          q: "¿Cómo decidís qué leads son mejores?",
          a: "Con reglas que defines tú (sector, tamaño, interés mostrado, fuente) y que puedes actualizar cuando quieras: nada de caja negra.",
        },
        {
          q: "¿Se conecta con el CRM que ya uso?",
          a: "Sí, la integración con HubSpot está lista y los datos siguen disponibles en hojas y bases de datos. ¿Usas otro? Revisamos la conexión juntos.",
        },
        {
          q: "¿Puede el vendedor perder algún contacto?",
          a: "No: cada contacto permanece en el flujo con su prioridad. Los avisos solo sacan a la luz los más calientes primero.",
        },
        {
          q: "¿La agente necesita un período de adaptación?",
          a: "No, pero conviene revisar las prioridades juntos los primeros días: con algunos ajustes las reglas reflejan de verdad tu mercado.",
        },
      ],
      ctaTitle: "Lleva a ventas solo leads listos",
      ctaText:
        "Activa la cualificación y deja que sean los agentes por dónde empezar cada mañana.",
      ctaPrimary: "Empieza gratis",
      ctaSecondary: "Hablemos",
    },
  },
  de: {
    ecommerce: {
      navTitle: "Shopify & E-Commerce",
      navText: "Produkte finden, Warenkorb-Links erstellen und Bestellstatus prüfen.",
      metaTitle: "Shopify & E-Commerce: KI-Agenten für deinen Shop | AgentCloud",
      metaDescription:
        "Produktsuche, Warenkorb-Links, Bestellstatus, verlassene Warenkörbe und Lager auf Autopilot. Shopify-Agenten, in Minuten einsatzbereit.",
      badge: "Lösung · E-Commerce",
      title: "Dein Online-Shop",
      titleAccent: "läuft niemals still",
      subtitle:
        "KI-Agenten, die mit Shopify verbunden sind: sie finden Produkte, bauen Warenkorb-Links, verfolgen Bestellungen und holen verlassene Warenkörbe zurück — während du verkaufst.",
      challengeTitle: "Der typische Tag im Shop-Alltag",
      challengeText:
        "Die meiste Zeit fließt nicht ins Wachstum des Shops, sondern in dieselben Fragen und dieselben Zahlen von Hand:",
      challengePoints: [
        "«Habt ihr die Größe 42?» — dieselben Fragen rund um die Uhr",
        "Bestell-, Versand- und Retourenstatus manuell nachschlagen",
        "Verlassene Warenkörbe ohne jedes Follow-up",
      ],
      stepsTitle: "So funktioniert es, Schritt für Schritt",
      steps: [
        {
          title: "Shopify verbinden",
          text: "Du autorisierst den Shop mit dem offiziellen Shopify-Login in wenigen Klicks: kein Code, keine Schlüssel zum Kopieren.",
        },
        {
          title: "Deine Agenten wählen",
          text: "shopify-agent für Verkauf und Bestellungen, inventory-logistics für Lager und Versand, cart-recovery-agent zum Zurückholen stiller Warenkörbe.",
        },
        {
          title: "Frag, wie du einem Kollegen fragst",
          text: "«Finde das blaue Modell, sag mir den Bestand und baue einen Warenkorb-Link für Größe 42»: keine Spezialbefehle, nur natürliche Sprache.",
        },
        {
          title: "Agenten handeln und berichten",
          text: "Jede Aktion wird im Verlauf mit den verbrauchten Tokens protokolliert: du weißt immer, was wann passiert ist und was es gekostet hat.",
        },
      ],
      featuresTitle: "Was es für deinen Shop tut",
      features: [
        {
          title: "Produktsuche",
          text: "Artikel nach Name, Größe, Farbe oder Verfügbarkeit finden — mit echten Katalogdaten antworten.",
        },
        {
          title: "Warenkorb-Links",
          text: "Direkte Warenkorb-Links mit den richtigen Varianten, fertig zum Einfügen in Chat, E-Mail oder Social Media.",
        },
        {
          title: "Bestellstatus",
          text: "In Echtzeit prüfen, ob eine Bestellung versendet, geliefert oder erstattet wurde — ohne Admin.",
        },
        {
          title: "Verlassene Warenkörbe",
          text: "Stille Warenkörbe erkennen und die passende, produktspezifische Recovery-Nachricht vorbereiten.",
        },
        {
          title: "Lager & Nachbestellung",
          text: "Niedrigen Bestand melden, Umsatz und Lager abgleichen und warnen, bevor ein Artikel ausverkauft ist.",
        },
        {
          title: "Bewertungen & Feedback",
          text: "Sammelt Kundenbewertungen und fasst die Schwachstellen zusammen, die es wert sind, verbessert zu werden.",
        },
      ],
      integrationsTitle: "Verbindet sich mit deinen Tools",
      integrationsText:
        "Shopify ist das Herz, aber die Daten fließen dorthin, wo du ohnehin arbeitest: Tabellen, Posteingang, Teamkanäle und Zahlungen.",
      integrations: [
        "Shopify",
        "Google Sheets",
        "Gmail",
        "Slack",
        "Stripe",
        "HubSpot",
      ],
      agentsTitle: "Agenten für diese Lösung",
      agentsText:
        "Kombiniere sie, wie du willst: starte mit einem und ergänze weitere, wann immer du sie brauchst.",
      faqTitle: "Häufige Fragen",
      faq: [
        {
          q: "Brauche ich Programmierkenntnisse?",
          a: "Nein. Die Shopify-Verbindung nutzt den offiziellen OAuth-Login: klicken, autorisieren, fertig. Alles Weitere erledigst du in deiner Sprache.",
        },
        {
          q: "Muss ich meinen Shop oder das Theme ändern?",
          a: "Nein, der Shop bleibt genau, wie er ist. Agenten lesen und arbeiten mit denselben Daten wie das Admin, ohne Theme- oder Frontend-Plugins.",
        },
        {
          q: "Können Agenten Bestellungen oder Produkte löschen?",
          a: "Sensible Operationen erfordern eine Bestätigung und werden im Verlauf protokolliert. Du entscheidest, welche Aktionen frei laufen und welche genehmigt werden müssen.",
        },
        {
          q: "Kann ich es unverbindlich testen?",
          a: "Ja: Du registrierst dich, verbindest den Shop und nutzt die Agenten. Wenn es nichts für dich ist, hörst du auf — keine Bindung über das aktive Abo hinaus.",
        },
      ],
      ctaTitle: "Lass den Shop für dich arbeiten",
      ctaText:
        "Verbinde Shopify und stelle deinen ersten Befehl in unter zwei Minuten. Den Rest entscheiden deine Bestellungen.",
      ctaPrimary: "Kostenlos starten",
      ctaSecondary: "Sprich mit uns",
    },
    "lead-capture": {
      navTitle: "Lead-Erfassung",
      navText: "Kontakte aus Formularen und deiner Website automatisch erfassen.",
      metaTitle: "Lead-Erfassung: Kontakte direkt aus deinen Formularen | AgentCloud",
      metaDescription:
        "Formulare, Chat und Social Media werden zu qualifizierten, geordneten Kontakten: automatische Erfassung, Anreicherung und Vertriebs-Benachrichtigungen.",
      badge: "Lösung · Marketing",
      title: "Jeder Kontakt findet",
      titleAccent: "seinen eigenen Weg",
      subtitle:
        "Website-Formulare, Chat, E-Mail und Social-Nachrichten werden automatisch gesammelt, angereichert und an den richtigen Vertriebler weitergeleitet — ohne kopierte Tabellen.",
      challengeTitle: "Wo Leads verloren gehen",
      challengeText:
        "Ein Lead kommt und verschwindet dann: in einem falschen Posteingang, in einer geteilten Tabelle, die niemand pflegt, in einer gelesenen und vergessenen Instagram-Nachricht.",
      challengePoints: [
        "Formulare landen in verschiedenen Postfächern und werden zu spät beantwortet",
        "Kontakte werden von Hand in Tabellen kopiert, die niemand wirklich pflegt",
        "Niemand weiß, welche Kanäle die Leads liefern, die zu Kunden werden",
      ],
      stepsTitle: "So funktioniert es, Schritt für Schritt",
      steps: [
        {
          title: "Quellen verbinden",
          text: "Website-Formulare, Chat, WhatsApp, E-Mail und Google Forms: jeder Kanal, über den Kontakte reinkommen, wird zur überwachten Quelle.",
        },
        {
          title: "Definiere, was ein Lead ist",
          text: "Leg fest, welche Kontakte zählen (und welche nicht) und nach welchen Regeln: budget, Produkinteresse, Region.",
        },
        {
          title: "Agenten sammeln und reichern an",
          text: "Jeder Kontakt wird normalisiert, auf Duplikate geprüft und mit öffentlich verfügbarem Kontext ergänzt.",
        },
        {
          title: "Das Team wird benachrichtigt",
          text: "Der richtige Vertriebler erhält eine Nachricht mit vollem Kontext: woher die Anfrage stammt, was gefragt wurde, was zuerst zu antworten ist.",
        },
      ],
      featuresTitle: "Was es für dich tut",
      features: [
        {
          title: "Zentrale Erfassung",
          text: "Alle Kanäle in einem Flow: keine Leads mehr, die im Postfach einer anderen Person liegen bleiben.",
        },
        {
          title: "Automatische Deduplizierung",
          text: "Dieselbe Person in zwei Formularen wird zu einer Karte mit vollständiger Historie.",
        },
        {
          title: "Anreicherung",
          text: "Name, Rolle, Firma und öffentlicher Kontext kommen auf den Kontakt, damit der Vertrieb nicht bei null beginnt.",
        },
        {
          title: "Team-Benachrichtigungen",
          text: "Slack oder E-Mail, sobald ein warmer Kontakt kommt — mit allem, was für die sofortige Antwort nötig ist.",
        },
        {
          title: "Segmentierung",
          text: "Kontakte werden nach Interesse und Phase getrennt, damit Marketing jeder Gruppe die richtige Botschaft schickt.",
        },
        {
          title: "Quellen-Reporting",
          text: "Sieh, welche Kanäle wirklich nützliche Kontakte bringen und wo du aufhören solltest zu investieren.",
        },
      ],
      integrationsTitle: "Verbindet sich mit deinen Tools",
      integrationsText:
        "Kontakte kommen aus deinen Formularen und gehen in CRM, Tabellen und Kanäle, in denen dein Team täglich arbeitet.",
      integrations: [
        "Google Forms",
        "Google Sheets",
        "HubSpot",
        "Gmail",
        "Slack",
        "WhatsApp",
      ],
      agentsTitle: "Agenten für diese Lösung",
      agentsText:
        "lead-capture sammelt, crm-agent ordnet und benachrichtigt: zusammen decken sie den ganzen Weg ab.",
      faqTitle: "Häufige Fragen",
      faq: [
        {
          q: "Muss ich meine Formulare ändern?",
          a: "Nein. Vorhandene Formulare funktionieren genau wie bisher: Agenten lesen die Daten dort, wo sie heute landen, und ordnen sie nachgelagert neu.",
        },
        {
          q: "Funktioniert es mit meiner Website?",
          a: "Ja, sofern Kontakte über einen anschließbaren Kanal kommen: E-Mail-Formular, Drittanbieter-Formular, Chat, WhatsApp oder Social Media. Im Zweifel prüfen wir es gemeinsam im Call.",
        },
        {
          q: "Sind die DSGVO-konform?",
          a: "Die Daten bleiben deine, gespeichert auf deinem Konto, mit erklärtem Zweck. Die Verarbeitung folgt den Einstellungen, die du für dein Geschäft wählst.",
        },
        {
          q: "Wie lange dauert der Start?",
          a: "Ein paar Minuten für die erste Quelle. Danach schärfst du die Regeln, während echte Kontakte durchlaufen.",
        },
      ],
      ctaTitle: "Hör auf, Kontakte zu jagen",
      ctaText:
        "Verbinde deine erste Quelle und sieh Leads geordnet ankommen — mit Kontext, der für die Antwortenden bereits bereitsteht.",
      ctaPrimary: "Kostenlos starten",
      ctaSecondary: "Sprich mit uns",
    },
    "product-support": {
      navTitle: "Produkt- & Bestellsupport",
      navText: "Produkt- und Bestellfragen rund um die Uhr beantworten.",
      metaTitle: "24/7-Support für Produkte und Bestellungen | AgentCloud",
      metaDescription:
        "Fragen zu Produkten, Versand, Retouren und Bestellungen automatisch beantwortet — immer mit den echten Daten deines Shops und mit menschlicher Hilfe, wenn es zählt.",
      badge: "Lösung · Support",
      title: "Kundensupport",
      titleAccent: "rund um die Uhr",
      subtitle:
        "Agenten beantworten die wiederkehrenden Fragen zu Produkten, Versand und Bestellungen mit den echten Daten deines Shops — und geben weiter an eine Person, wenn die Situation es verlangt.",
      challengeTitle: "Was repetitive Fragen kosten",
      challengeText:
        "Dieselbe Frage kommt zehnmal am Tag, zu jeder Uhrzeit, und die richtige Antwort ist immer dieselbe — sie von Hand zu schreiben kostet Zeit, die alles andere braucht.",
      challengePoints: [
        "«Wo ist meine Bestellung?» dutzende Male pro Woche",
        "Fragen zu Größe, Kompatibilität und Material mit falschen Antworten beim ersten Versuch",
        "Nachrichten außerhalb der Geschäftszeiten warten bis zum nächsten Morgen",
      ],
      stepsTitle: "So funktioniert es, Schritt für Schritt",
      steps: [
        {
          title: "Kanäle verbinden",
          text: "Website-Chat, E-Mail und WhatsApp werden zu einer einzigen Warteschlange: jede Frage kommt dort an, wo der Kunde sie schreibt.",
        },
        {
          title: "Gib den Agenten deine Ressourcen",
          text: "Katalog, Hilfeseiten sowie Versand- und Retourenregeln: daher kommen die Antworten, nicht aus pauschalem Raten.",
        },
        {
          title: "Antworten mit echten Daten",
          text: "«Bestellung 1042 ist gestern raus und kommt Donnerstag»: Agenten fragen Shopify ab, statt zu raten.",
        },
        {
          title: "Mensch greift ein, wenn nötig",
          text: "Beschwerden, Ausnahmen und sensible Anliegen landen bei einer Person mit vorbereitetem Kontext: nichts geht verloren.",
        },
      ],
      featuresTitle: "Was es für dich tut",
      features: [
        {
          title: "Produktantworten",
          text: "Verfügbarkeit, Größen, Material und Kompatibilität aus Katalogdaten, immer aktuell.",
        },
        {
          title: "Bestellverfolgung",
          text: "Status, Versand und Lieferung direkt im Shop abgefragt, ohne Kopieren.",
        },
        {
          title: "Retouren & Erstattungen",
          text: "Erklärt den Ablauf nach deinen Regeln und bereitet die Unterlagen vor, wenn nötig.",
        },
        {
          title: "Immer erreichbar",
          text: "Nachts, am Wochenende und in Spitzen: die Warteschlange wächst nicht, während das Team weg ist.",
        },
        {
          title: "Übergabe an Menschen",
          text: "Wenn es darauf ankommt, wandert das Gespräch zu einer Person — mit vollständigem Verlauf.",
        },
        {
          title: "Themen-Übersicht",
          text: "Sieh, welche Fragen am häufigsten kommen: die beste Grundlage für bessere Produktseiten und FAQs.",
        },
      ],
      integrationsTitle: "Verbindet sich mit deinen Tools",
      integrationsText:
        "Antworten entstehen aus den Daten des Shops und landen dort, wo deine Kunden ohnehin schreiben; das Team bleibt über interne Kanäle informiert.",
      integrations: ["Shopify", "Gmail", "WhatsApp", "Slack", "Google Sheets", "Notion"],
      agentsTitle: "Agenten für diese Lösung",
      agentsText:
        "support-agent für Fragen, order-shipping-manager für Bestellungen: zusammen räumen sie den größten Teil der Warteschlange ab.",
      faqTitle: "Häufige Fragen",
      faq: [
        {
          q: "Antwortet er sich Dinge aus?",
          a: "Nein: Antworten zu Bestellungen und Verfügbarkeit entstehen durch Abfrage deines Shops. Fehlt die Information, sagt der Agent das, statt zu improvisieren.",
        },
        {
          q: "Kann er Beschwerden bearbeiten?",
          a: "Bis zu einer Grenze, die du festlegst, ja — danach übernimmt eine Person mit vollständigem Verlauf: der Kunde muss nichts wiederholen.",
        },
        {
          q: "In welchen Sprachen antwortet er?",
          a: "In der Sprache des Kunden: der Agent erkennt die Anfrage und antwortet konsistent — besonders nützlich, wenn du über deine Heimatregion hinaus verkaufst.",
        },
        {
          q: "Was kostet es, all diese Fragen zu beantworten?",
          a: "Das hängt vom Plan ab: jeder Lauf verbraucht das Token-Pool deines Abos, mit einer Sicherheitsgrenze gegen Überraschungen.",
        },
      ],
      ctaTitle: "Die Warteschlange räumt sich selbst",
      ctaText:
        "Aktiviere den automatischen Support und lasse dem Team nur die Gespräche, in denen eine Person gebraucht wird.",
      ctaPrimary: "Kostenlos starten",
      ctaSecondary: "Sprich mit uns",
    },
    "lead-qualification": {
      navTitle: "Lead-Qualifizierung",
      navText: "Kontakte anreichern und den Vertrieb mit dem richtigen Kontext informieren.",
      metaTitle: "Lead-Qualifizierung: Kontakte, die für den Vertrieb bereit sind | AgentCloud",
      metaDescription:
        "Kontakte kommen nach Priorität sortiert, mit Kontext und nächstem Schritt: Der Vertrieb arbeitet nur die Leads, die zum Sprechen bereit sind.",
      badge: "Lösung · Vertrieb",
      title: "Mehr bereite Leads,",
      titleAccent: "weniger verschwendete Zeit",
      subtitle:
        "Agenten sortieren Kontakte nach Wahrscheinlichkeit, reichern die Karte mit Kontext an und benachrichtigen den Vertriebler im richtigen Moment — kein Lead bleibt im Limbo.",
      challengeTitle: "Wo die Vertriebsarbeit stehen bleibt",
      challengeText:
        "Selten fehlen Kontakte: Es fehlt das Wissen, welche zuerst zählen und warum — also behandelt man alle gleich oder antwortet zu spät.",
      challengePoints: [
        "Alle Leads gleich behandelt, egal wie gut sie sind",
        "Leere Kontaktkarten: Wer anruft, weiß nicht, woher die Person kommt",
        "Ein warmer Kontakt erst Tage nach seinem Eingang entdeckt",
      ],
      stepsTitle: "So funktioniert es, Schritt für Schritt",
      steps: [
        {
          title: "Ein Kontakt kommt an",
          text: "Aus Formularen, Chat, E-Mail oder Empfehlungen: er fließt mit allen Informationen seines Kanals in den Prozess.",
        },
        {
          title: "Anreicherung und Prüfung",
          text: "Der Agent füllt die Karte mit öffentlichem Kontext, entfernt Duplikate und verknüpft den Kontakt mit laufenden Gesprächen.",
        },
        {
          title: "Scoring und Priorität",
          text: "Nach deinen Regeln erhält jeder Lead eine Priorität: was heute Aufmerksamkeit braucht und was warten kann.",
        },
        {
          title: "Benachrichtigung mit Kontext",
          text: "Der Vertriebler erhält den Kontakt mit Zusammenfassung, Verlauf und vorgeschlagenem nächsten Schritt: informiert statt planlos.",
        },
      ],
      featuresTitle: "Was es für dich tut",
      features: [
        {
          title: "Angereicherte Karte",
          text: "Rolle, Firma und Kontext landen auf der Karte, bevor der Vertriebler spricht.",
        },
        {
          title: "Lead-Scoring",
          text: "Klare Regeln für die Priorität, jederzeit anpassbar, wenn sich dein ideales Kundenprofil ändert.",
        },
        {
          title: "Gesprächszusammenfassung",
          text: "Was gefragt wurde, was gesagt wurde, was fehlt: ein Absatz in zehn Sekunden gelesen.",
        },
        {
          title: "Nächster Schritt",
          text: "Jeder Kontakt bringt seinen vorgeschlagenen nächsten Schritt mit — kein Lead bleibt ohne Grund stehen.",
        },
        {
          title: "Benachrichtigungen im Moment",
          text: "Slack oder E-Mail an den richtigen Vertriebler, Kontext angehängt: kein «ich schicke dir den Kontakt später».",
        },
        {
          title: "Verlauf & Nachvollziehbarkeit",
          text: "Jeder Schritt bleibt protokolliert: du weißt, warum ein Lead auf- oder abgestiegen ist.",
        },
      ],
      integrationsTitle: "Verbindet sich mit deinen Tools",
      integrationsText:
        "Kontakte kommen aus deinen Akquisekanälen, Prioritäten gehen in CRM und die Kanäle deines Vertriebsteams.",
      integrations: ["HubSpot", "Google Sheets", "Gmail", "Slack", "Notion", "WhatsApp"],
      agentsTitle: "Agenten für diese Lösung",
      agentsText:
        "crm-agent für Karte und Benachrichtigungen, lead-capture für das Sammeln: das Paar, das Kontakte heimbringt.",
      faqTitle: "Häufige Fragen",
      faq: [
        {
          q: "Wie entscheidet ihr, welche Leads besser sind?",
          a: "Mit Regeln, die du definierst (Branche, Größe, gezeigtes Interesse, Quelle) und jederzeit ändern kannst: keine Blackbox.",
        },
        {
          q: "Verbindet es sich mit meinem CRM?",
          a: "Ja, die HubSpot-Integration ist fertig, und die Daten bleiben in Tabellen und Datenbanken verfügbar. Nutzt du etwas anderes? Wir prüfen die Verbindung gemeinsam.",
        },
        {
          q: "Könnte der Vertrieb einen Kontakt verpassen?",
          a: "Nein: Jeder Kontakt bleibt im Prozess mit seiner Priorität. Benachrichtigungen heben nur die heißesten zuerst hervor.",
        },
        {
          q: "Braucht der Agent eine Eingewöhnungszeit?",
          a: "Nein, aber eine gemeinsame Prioritäten-Review in den ersten Tagen zahlt sich aus: mit wenigen Anpassungen spiegeln die Regeln wirklich deinen Markt.",
        },
      ],
      ctaTitle: "Gib dem Vertrieb nur bereite Leads",
      ctaText:
        "Aktiviere die Qualifizierung und lass die Agenten entscheiden, wo jeder Morgen beginnt.",
      ctaPrimary: "Kostenlos starten",
      ctaSecondary: "Sprich mit uns",
    },
  },
  fr: {
    ecommerce: {
      navTitle: "Shopify & E-commerce",
      navText: "Trouvez des produits, créez des liens panier et vérifiez le statut des commandes.",
      metaTitle: "Shopify & E-commerce : des agents IA pour votre boutique | AgentCloud",
      metaDescription:
        "Recherche de produits, liens panier, suivi de commandes, paniers abandonnés et stock en mode automatique. Agents connectés à Shopify, prêts en quelques minutes.",
      badge: "Solution · E-commerce",
      title: "Votre boutique en ligne",
      titleAccent: "ne s'arrête jamais",
      subtitle:
        "Des agents IA connectés à Shopify qui trouvent les produits, créent des liens panier, suivent les commandes et récupèrent les paniers abandonnés — pendant que vous vendez.",
      challengeTitle: "La journée type de qui gère une boutique",
      challengeText:
        "L'essentiel du temps ne va pas à faire grandir la boutique, mais à répondre aux mêmes questions et vérifier les mêmes chiffres à la main :",
      challengePoints: [
        "« Vous avez la taille 42 ? » et les mêmes questions à toute heure",
        "Vérification manuelle du statut des commandes, livraisons et retours",
        "Paniers abandonnés qui disparaissent sans aucun suivi",
      ],
      stepsTitle: "Comment ça marche, étape par étape",
      steps: [
        {
          title: "Connectez Shopify",
          text: "Vous autorisez la boutique avec la connexion officielle Shopify en quelques clics : aucun code, aucune clé à copier.",
        },
        {
          title: "Choisissez vos agents",
          text: "shopify-agent pour les ventes et les commandes, inventory-logistics pour le stock et les envois, cart-recovery-agent pour récupérer les paniers à l'arrêt.",
        },
        {
          title: "Demandez comme à un collègue",
          text: "« Trouve le modèle bleu, dis-moi le stock et crée un lien panier pour la taille 42 » : aucune commande spéciale, juste le langage naturel.",
        },
        {
          title: "Les agents agissent et rendent compte",
          text: "Chaque action est enregistrée dans l'historique avec les tokens consommés : vous savez toujours ce qui s'est passé, quand et à quel coût.",
        },
      ],
      featuresTitle: "Tout ce qu'il fait pour votre boutique",
      features: [
        {
          title: "Recherche de produits",
          text: "Trouvez un article par nom, taille, couleur ou disponibilité et répondez avec les vraies données du catalogue.",
        },
        {
          title: "Liens panier",
          text: "Générez des liens panier directs avec les bonnes variantes, prêts à coller dans un chat, un e-mail ou les réseaux.",
        },
        {
          title: "Statut de commande",
          text: "Vérifiez en temps réel si une commande a été expédiée, livrée ou remboursée sans ouvrir l'admin.",
        },
        {
          title: "Paniers abandonnés",
          text: "Repérez les paniers à l'arrêt et préparez le message de relance adapté, personnalisé par produit.",
        },
        {
          title: "Stock et réapprovisionnement",
          text: "Signale les stocks bas, compare ventes et disponibilités et vous avertit avant la rupture.",
        },
        {
          title: "Avis et retours",
          text: "Collecte les avis clients et résume les points faibles à améliorer.",
        },
      ],
      integrationsTitle: "Se connecte à vos outils",
      integrationsText:
        "Shopify est le cœur, mais les données circulent là où vous travaillez déjà : tableurs, boîte mail, canaux d'équipe et paiements.",
      integrations: [
        "Shopify",
        "Google Sheets",
        "Gmail",
        "Slack",
        "Stripe",
        "HubSpot",
      ],
      agentsTitle: "Agents pour cette solution",
      agentsText:
        "Composez-les comme vous voulez : commencez par un seul et ajoutez-en au fur et à mesure.",
      faqTitle: "Questions fréquentes",
      faq: [
        {
          q: "Faut-il savoir coder ?",
          a: "Non. La connexion à Shopify utilise l'OAuth officiel : vous cliquez, vous autorisez, c'est tout. Tout le reste se fait en écrivant dans votre langue.",
        },
        {
          q: "Dois-je changer ma boutique ou mon thème ?",
          a: "Non, la boutique reste exactement la même. Les agents lisent et agissent sur les mêmes données que l'admin, sans installer de thème ni de plugin côté front.",
        },
        {
          q: "Les agents peuvent-ils supprimer des commandes ou des produits ?",
          a: "Les opérations sensibles demandent une confirmation et sont enregistrées dans l'historique. Vous décidez quelles actions sont libres et lesquelles exigent une validation.",
        },
        {
          q: "Puis-je essayer sans engagement ?",
          a: "Oui : vous vous inscrivez, connectez la boutique et commencez à utiliser les agents. Si ce n'est pas pour vous, vous arrêtez — aucun lien au-delà de l'abonnement actif.",
        },
      ],
      ctaTitle: "Faites travailler la boutique pour vous",
      ctaText:
        "Connectez Shopify et donnez votre première commande en moins de deux minutes. Vos commandes feront le reste.",
      ctaPrimary: "Commencer gratuitement",
      ctaSecondary: "Parlons-en",
    },
    "lead-capture": {
      navTitle: "Capture de leads",
      navText: "Capturez automatiquement les contacts depuis les formulaires et votre site.",
      metaTitle: "Capture de leads : des contacts automatiques depuis vos formulaires | AgentCloud",
      metaDescription:
        "Formulaires, chat et réseaux deviennent des contacts qualifiés et rangés : collecte automatique, enrichissement et notifications à l'équipe commerciale.",
      badge: "Solution · Marketing",
      title: "Chaque contact trouve",
      titleAccent: "son propre chemin",
      subtitle:
        "Les formulaires du site, le chat, les e-mails et les messages sociaux sont collectés automatiquement, enrichis et routés vers le bon vendeur — plus de tableurs copiés à la main.",
      challengeTitle: "Où les leads se perdent",
      challengeText:
        "Un lead arrive puis disparaît : dans une mauvaise boîte de réception, dans un tableau partagé que personne ne met à jour, dans un message Instagram lu et oublié.",
      challengePoints: [
        "Des formulaires qui atterrissent dans des boîtes différentes et répondus trop tard",
        "Des contacts copiés à la main dans des tableurs que personne ne tient vraiment",
        "Personne ne sait quels canaux produisent les leads qui deviennent des clients",
      ],
      stepsTitle: "Comment ça marche, étape par étape",
      steps: [
        {
          title: "Connectez vos sources",
          text: "Formulaires du site, chat, WhatsApp, e-mail et Google Forms : chaque canal où entrent des contacts devient une source suivie.",
        },
        {
          title: "Définissez ce qu'est un lead",
          text: "Dites quels contacts comptent (et lesquels non) et selon quelles règles : budget indicatif, intérêt produit, zone géographique.",
        },
        {
          title: "Les agents collectent et enrichissent",
          text: "Chaque contact est normalisé, vérifié contre les doublons et complété avec les informations publiques disponibles.",
        },
        {
          title: "L'équipe est notifiée",
          text: "Le bon vendeur reçoit une notification avec tout le contexte : d'où il vient, ce qu'il a demandé, quoi répondre en premier.",
        },
      ],
      featuresTitle: "Tout ce qu'il fait pour vous",
      features: [
        {
          title: "Collecte unifiée",
          text: "Tous les canaux dans un seul flux : plus de leads perdus parce qu'ils étaient dans la boîte de quelqu'un d'autre.",
        },
        {
          title: "Dédoublonnage automatique",
          text: "La même personne qui remplit deux formulaires devient une seule fiche, avec l'historique complet.",
        },
        {
          title: "Enrichissement",
          text: "Nom, fonction, entreprise et contexte public s'ajoutent au contact pour que le vendeur ne parte pas de zéro.",
        },
        {
          title: "Notifications à l'équipe",
          text: "Slack ou e-mail dès l'arrivée d'un contact chaud, avec tout ce qu'il faut pour répondre sur-le-champ.",
        },
        {
          title: "Segmentation",
          text: "Les contacts sont séparés par intérêt et par étape, pour que le marketing parle à chaque groupe avec le bon message.",
        },
        {
          title: "Rapport d'origine",
          text: "Voyez quels canaux amènent vraiment des contacts utiles et où cesser d'investir.",
        },
      ],
      integrationsTitle: "Se connecte à vos outils",
      integrationsText:
        "Les contacts entrent par vos formulaires et sortent vers le CRM, les tableurs et les canaux où l'équipe travaille au quotidien.",
      integrations: [
        "Google Forms",
        "Google Sheets",
        "HubSpot",
        "Gmail",
        "Slack",
        "WhatsApp",
      ],
      agentsTitle: "Agents pour cette solution",
      agentsText:
        "lead-capture collecte, crm-agent range et notifie : ensemble ils couvrent tout le parcours.",
      faqTitle: "Questions fréquentes",
      faq: [
        {
          q: "Dois-je changer mes formulaires ?",
          a: "Non. Les formulaires existants fonctionnent exactement comme avant : les agents lisent les données là où elles arrivent aujourd'hui et les réorganisent en aval.",
        },
        {
          q: "Est-ce compatible avec mon site ?",
          a: "Oui, à condition que les contacts passent par un canal connectable : formulaire e-mail, formulaire tiers, chat, WhatsApp ou réseaux. En cas de doute, nous vérifions ensemble en appel.",
        },
        {
          q: "Les données sont-elles conformes au RGPD ?",
          a: "Les données restent les vôtres, stockées sur votre compte, avec une finalité déclarée. Le traitement suit les préférences que vous configurez pour votre activité.",
        },
        {
          q: "Combien de temps pour démarrer ?",
          a: "Quelques minutes pour connecter la première source. Vous affinez ensuite les règles au fil des contacts réels.",
        },
      ],
      ctaTitle: "Arrêtez de courir après les contacts",
      ctaText:
        "Connectez votre première source et regardez les leads arriver rangés, avec le contexte déjà prêt pour qui répondra.",
      ctaPrimary: "Commencer gratuitement",
      ctaSecondary: "Parlons-en",
    },
    "product-support": {
      navTitle: "Support produits & commandes",
      navText: "Répondez aux questions produits et commandes 24/7.",
      metaTitle: "Support client 24/7 sur les produits et les commandes | AgentCloud",
      metaDescription:
        "Questions produits, livraisons, retours et commandes répondues automatiquement — toujours avec les vraies données de votre boutique, et un humain quand il le faut.",
      badge: "Solution · Support",
      title: "Support client",
      titleAccent: "24 heures sur 24",
      subtitle:
        "Les agents répondent aux questions répétitives sur les produits, la livraison et les commandes avec les vraies données de votre boutique — et passent la main à une personne quand la situation l'exige.",
      challengeTitle: "Le coût des questions répétitives",
      challengeText:
        "La même question arrive dix fois par jour, à toute heure, et la bonne réponse est toujours la même — mais la taper à la main coûte un temps qui manque ailleurs.",
      challengePoints: [
        "« Où est ma commande ? » répétée des dizaines de fois par semaine",
        "Questions sur les tailles, la compatibilité et les matières avec de mauvaises réponses du premier coup",
        "Messages hors horaire qui attendent le lendemain matin",
      ],
      stepsTitle: "Comment ça marche, étape par étape",
      steps: [
        {
          title: "Connectez les canaux",
          text: "Chat du site, e-mail et WhatsApp deviennent une file unique : chaque question entre là où le client l'écrit.",
        },
        {
          title: "Donnez vos ressources aux agents",
          text: "Catalogue, pages d'aide et politiques de livraison et de retour : les réponses viennent de là, pas de généralités.",
        },
        {
          title: "Des réponses avec les vraies données",
          text: "« Votre commande 1042 est partie hier et arrive jeudi » : les agents interrogent Shopify au lieu de deviner.",
        },
        {
          title: "L'humain intervient quand il faut",
          text: "Réclamations, exceptions et demandes sensibles arrivent à une personne avec le contexte déjà prêt : rien n'est perdu.",
        },
      ],
      featuresTitle: "Tout ce qu'il fait pour vous",
      features: [
        {
          title: "Réponses produit",
          text: "Disponibilité, tailles, matières et compatibilité répondues avec les données du catalogue, toujours à jour.",
        },
        {
          title: "Suivi de commande",
          text: "Statut, expédition et livraison interrogés directement sur la boutique, sans copier de numéros.",
        },
        {
          title: "Retours et remboursements",
          text: "Explique la procédure étape par étape selon vos règles et prépare les documents quand il le faut.",
        },
        {
          title: "Toujours à l'écoute",
          text: "La nuit, le week-end et lors des pics : la file ne grossit pas quand l'équipe est absente.",
        },
        {
          title: "Passage à l'humain",
          text: "Quand la situation l'exige, la conversation passe à une personne avec tout l'historique.",
        },
        {
          title: "Synthèse des thèmes",
          text: "Voyez quelles questions reviennent le plus : la meilleure base pour améliorer fiches produit et FAQ.",
        },
      ],
      integrationsTitle: "Se connecte à vos outils",
      integrationsText:
        "Les réponses naissent des données de la boutique et arrivent là où vos clients écrivent déjà, en gardant l'équipe informée sur les canaux internes.",
      integrations: ["Shopify", "Gmail", "WhatsApp", "Slack", "Google Sheets", "Notion"],
      agentsTitle: "Agents pour cette solution",
      agentsText:
        "support-agent pour les questions, order-shipping-manager pour les commandes : ensemble ils vident l'essentiel de la file.",
      faqTitle: "Questions fréquentes",
      faq: [
        {
          q: "Invente-t-il des réponses ?",
          a: "Non : les réponses sur les commandes et la disponibilité viennent de l'interrogation de votre boutique. Si l'information n'existe pas, l'agent le dit au lieu d'improviser.",
        },
        {
          q: "Peut-il gérer les réclamations ?",
          a: "Jusqu'à une limite que vous définissez, puis il passe à une personne avec l'historique complet : le client n'a rien à répéter.",
        },
        {
          q: "Dans quelles langues répond-il ?",
          a: "Dans la langue du client : l'agent reconnaît la demande et répond de façon cohérente — utile si vous vendez hors de votre pays.",
        },
        {
          q: "Quel est le coût de toutes ces réponses ?",
          a: "Cela dépend du plan : chaque exécution consomme le pool de tokens de votre abonnement, avec un plafond de sécurité pour éviter les surprises.",
        },
      ],
      ctaTitle: "La file se vide toute seule",
      ctaText:
        "Activez le support automatique et ne laissez à l'équipe que les conversations où il faut une personne.",
      ctaPrimary: "Commencer gratuitement",
      ctaSecondary: "Parlons-en",
    },
    "lead-qualification": {
      navTitle: "Qualification de leads",
      navText: "Enrichissez les contacts et prévenez les ventes avec le bon contexte.",
      metaTitle: "Qualification de leads : des contacts prêts pour les ventes | AgentCloud",
      metaDescription:
        "Les contacts arrivent triés par priorité, avec contexte et prochaine action : l'équipe commerciale ne traite que les leads prêts à parler.",
      badge: "Solution · Ventes",
      title: "Plus de leads prêts,",
      titleAccent: "moins de temps perdu",
      subtitle:
        "Les agents classent les contacts par probabilité, enrichissent la fiche avec le contexte et alertent le vendeur au bon moment — aucun lead ne reste dans les limbes.",
      challengeTitle: "Où le travail de vente s'arrête",
      challengeText:
        "Le problème est rarement le manque de contacts : c'est de ne pas savoir lesquels peser en premier et pourquoi, donc de traiter tout le monde pareil — ou de répondre trop tard.",
      challengePoints: [
        "Tous les leads traités à l'identique, quelle que soit leur qualité",
        "Fiches contact vides : qui appelle ne sait pas d'où vient la personne",
        "Un contact chaud découvert des jours après son arrivée",
      ],
      stepsTitle: "Comment ça marche, étape par étape",
      steps: [
        {
          title: "Un contact arrive",
          text: "Depuis les formulaires, le chat, les e-mails ou un parrainage : il entre dans le flux avec toutes les informations de son canal d'origine.",
        },
        {
          title: "Enrichissement et contrôle",
          text: "L'agent complète la fiche avec le contexte public, supprime les doublons et relie le contact aux conversations déjà ouvertes.",
        },
        {
          title: "Score et priorité",
          text: "Selon vos règles, chaque lead reçoit une priorité : ce qui demande attention aujourd'hui et ce qui peut attendre.",
        },
        {
          title: "Notification avec contexte",
          text: "Le vendeur reçoit le contact avec résumé, historique et prochaine action suggérée : il démarre déjà informé.",
        },
      ],
      featuresTitle: "Tout ce qu'il fait pour vous",
      features: [
        {
          title: "Fiche enrichie",
          text: "Fonction, entreprise et contexte arrivent sur la fiche avant que le vendeur ne parle.",
        },
        {
          title: "Scoring des leads",
          text: "Des règles claires qui fixent la priorité, modifiables quand votre client idéal change.",
        },
        {
          title: "Résumé de conversation",
          text: "Ce qui a été demandé, dit et ce qui manque : un paragraphe lu en dix secondes.",
        },
        {
          title: "Prochaine action",
          text: "Chaque contact porte sa prochaine action suggérée : aucun lead ne reste bloqué sans raison.",
        },
        {
          title: "Notifications au bon moment",
          text: "Slack ou e-mail au bon vendeur avec le contexte en pièce jointe : plus de « je te passe le contact plus tard ».",
        },
        {
          title: "Historique et traçabilité",
          text: "Chaque étape reste enregistrée : vous savez pourquoi un contact est monté ou descendu en priorité.",
        },
      ],
      integrationsTitle: "Se connecte à vos outils",
      integrationsText:
        "Les contacts viennent de vos canaux d'acquisition et les priorités partent vers le CRM et les canaux de l'équipe commerciale.",
      integrations: ["HubSpot", "Google Sheets", "Gmail", "Slack", "Notion", "WhatsApp"],
      agentsTitle: "Agents pour cette solution",
      agentsText:
        "crm-agent pour la fiche et les notifications, lead-capture pour la collecte : le duo qui mène les contacts à bon port.",
      faqTitle: "Questions fréquentes",
      faq: [
        {
          q: "Comment décidez-vous quels leads sont meilleurs ?",
          a: "Avec des règles que vous définissez (secteur, taille, intérêt montré, source) et que vous pouvez modifier à tout moment : aucune boîte noire.",
        },
        {
          q: "Se connecte-t-il au CRM que j'utilise déjà ?",
          a: "Oui, l'intégration HubSpot est prête et les données restent consultables dans les tableurs et bases. Vous utilisez autre chose ? Nous vérifions la connexion ensemble.",
        },
        {
          q: "Un vendeur peut-il manquer un contact ?",
          a: "Non : chaque contact reste dans le flux avec sa priorité. Les notifications ne font que remonter les plus chauds en premier.",
        },
        {
          q: "L'agent a-t-il besoin d'une période d'adaptation ?",
          a: "Non, mais revoir les priorités ensemble les premiers jours paie : quelques réglages et les règles reflètent vraiment votre marché.",
        },
      ],
      ctaTitle: "N'envoyez aux ventes que des leads prêts",
      ctaText:
        "Activez la qualification et laissez les agents décider par où commencer chaque matin.",
      ctaPrimary: "Commencer gratuitement",
      ctaSecondary: "Parlons-en",
    },
  },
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
});

/** Copia completa della soluzione per la lingua attiva (null se slug ignoto). */
export function getSolution(
  locale: Locale,
  slug: string,
): SolutionCopy | null {
  return isSolutionSlug(slug) ? SOLUTIONS[locale][slug] : null;
}

/** Voci corte del dropdown navbar, una per soluzione, nell'ordine degli slug. */
export function getSolutionNavItems(
  locale: Locale,
): Array<{ slug: SolutionSlug; title: string; text: string }> {
  return SOLUTION_SLUGS.map((slug) => {
    const copy = SOLUTIONS[locale][slug];
    return { slug, title: copy.navTitle, text: copy.navText };
  });
}
