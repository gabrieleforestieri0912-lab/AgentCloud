import { FREE_TIER, PLANS, TRIAL } from "@/lib/plans";
import type { Locale } from "@/lib/i18n/constants";

/**
 * Guide pubbliche (/guides): rispondono alle domande di chi non conosce ancora
 * AgentCloud. Solo inglese e italiano: le altre lingue leggono l'inglese.
 * I prezzi vengono da `plans.ts`, così non restano indietro.
 */
export type GuideLocale = "en" | "it";
export type Guide = {
  title: string;
  metaTitle: string;
  description: string;
  /** Risposta diretta alla domanda del titolo. */
  answer: string;
  sections: {
    title: string;
    text: string[];
    list?: string[];
    table?: { headers: string[]; rows: string[][] };
  }[];
  faq: { q: string; a: string }[];
};

export const GUIDE_SLUGS = [
  "ai-agents-for-small-business",
  "ai-agent-vs-chatbot-vs-automation",
  "ai-agent-cost",
] as const;
export type GuideSlug = (typeof GUIDE_SLUGS)[number];
export const GUIDES_UPDATED = "2026-12-25";

export const isGuideSlug = (slug: string): slug is GuideSlug => (GUIDE_SLUGS as readonly string[]).includes(slug);
export const guideLocale = (locale: Locale): GuideLocale => (locale === "it" ? "it" : "en");
export const getGuide = (slug: GuideSlug, locale: Locale) => GUIDES[guideLocale(locale)][slug];

export const GUIDES_INDEX: Record<GuideLocale, { title: string; description: string; faqTitle: string; ctaTitle: string; ctaText: string; cta: string; agents: string; updated: string }> = {
  en: {
    title: "Guides to AI agents for small businesses",
    description: "Plain-language guides to AI agents for small businesses: what they do, how they differ from chatbots and automation, and what they cost.",
    faqTitle: "Common questions",
    ctaTitle: "Try it on your own work",
    ctaText: `Every agent is free for ${TRIAL.days} days, no card required.`,
    cta: "Try it free",
    agents: "See the agents",
    updated: "Updated",
  },
  it: {
    title: "Guide agli agenti AI per piccole imprese",
    description: "Guide semplici agli agenti AI per piccole imprese: cosa fanno, in cosa sono diversi da chatbot e automazioni e quanto costano.",
    faqTitle: "Domande comuni",
    ctaTitle: "Provalo sul tuo lavoro",
    ctaText: `Tutti gli agenti sono gratis per ${TRIAL.days} giorni, senza carta.`,
    cta: "Provalo gratis",
    agents: "Vedi gli agenti",
    updated: "Aggiornata il",
  },
};

const price = (value: number, locale: GuideLocale) =>
  new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", minimumFractionDigits: value % 1 ? 2 : 0 }).format(value);
const credits = (value: number, locale: GuideLocale) =>
  new Intl.NumberFormat(locale, { useGrouping: "always" }).format(value);
const [cheapest, , largest] = PLANS;

const GUIDES: Record<GuideLocale, Record<GuideSlug, Guide>> = {
  en: {
    "ai-agents-for-small-business": {
      title: "AI agents for small businesses: what they do and how to start",
      metaTitle: "AI agents for small business: a practical guide",
      description: "What an AI agent is, which tasks a small business can hand over, what to keep under your control and how to start with one agent.",
      answer: "An AI agent is software that receives a goal in plain language, decides the steps and carries them out in your tools, such as your inbox, calendar or online store. For a small business, it is most useful on repetitive work with clear rules: answering common questions, sorting email, following up with leads and preparing reports.",
      sections: [
        {
          title: "Which tasks can you hand to an AI agent?",
          text: ["Start with work that repeats every week, follows a pattern and is easy to check. These are the usual candidates:"],
          list: [
            "Customer support: drafting replies to frequent questions using your own documents.",
            "Email: sorting the inbox, summarising threads and preparing answers.",
            "Leads: collecting requests, asking the missing questions and preparing the follow-up.",
            "Appointments: checking availability and proposing a time.",
            "Online store: looking up orders, products and stock.",
            "Reports: turning numbers from several tools into one short summary.",
          ],
        },
        {
          title: "What should stay under your control?",
          text: [
            "Agents make mistakes: they can misread a request or use outdated information. Keep a person in charge of anything hard to undo, such as payments, refunds, contracts, legal or tax matters and messages to important customers.",
            "The practical answer is approval: the agent prepares the action, you see what it is about to do and confirm it. When a task has gone well many times, you can decide to let it run alone.",
          ],
        },
        {
          title: "How do you start?",
          text: ["You do not need a technical team. A sensible first week looks like this:"],
          list: [
            "Choose one task that takes you at least an hour a week.",
            "Write down how you do it today, including the exceptions.",
            "Connect only the tools that task needs.",
            "Give the agent real examples and correct its first answers.",
            "Compare the time spent before and after, then decide whether to add a second task.",
          ],
        },
        {
          title: "How does AgentCloud fit in?",
          text: [
            "AgentCloud offers ready-made agents for support, leads, email, appointments, e-commerce and marketing. You choose one, connect your tools and talk to it in chat, without writing code.",
            "Actions that change data can require your confirmation, and every run is recorded in the dashboard.",
          ],
        },
      ],
      faq: [
        { q: "Do I need to know how to code to use an AI agent?", a: "Not with a ready-made platform: you choose the agent, connect your tools and write instructions in plain language. Building an agent from scratch usually does require technical skills." },
        { q: "Can an AI agent replace an employee?", a: "It replaces tasks, not a whole role. It works well on repetitive steps and prepares work for a person, who still handles exceptions, relationships and decisions." },
        { q: "Is my customers' data safe?", a: "It depends on the provider. Before connecting your tools, check where data is processed, which AI provider is used, how to revoke access and whether a data processing agreement is available." },
      ],
    },
    "ai-agent-vs-chatbot-vs-automation": {
      title: "AI agent, chatbot or automation: what is the difference?",
      metaTitle: "AI agent vs chatbot vs automation: the difference",
      description: "Chatbots answer, automations follow fixed rules, AI agents decide the steps and act in your tools. A comparison to choose the right one.",
      answer: "A chatbot answers questions. An automation repeats fixed steps when something happens. An AI agent receives a goal, decides which steps are needed and performs them in your tools. If the process never changes, use an automation; if every request is different, an agent fits better.",
      sections: [
        {
          title: "The three compared",
          text: ["The boundaries are not strict, and many products now combine them. The way they work, though, is different:"],
          table: {
            headers: ["", "Chatbot", "Automation", "AI agent"],
            rows: [
              ["What it does", "Answers in a conversation", "Runs steps you defined", "Works out the steps towards a goal"],
              ["Starts when", "Someone writes", "An event happens", "You ask, or on a schedule"],
              ["Handles unexpected requests", "Only in words", "No, it stops or fails", "Often, with supervision"],
              ["Result", "Text", "Always the same action", "Actions, documents and replies"],
              ["Main risk", "Wrong answers", "Breaks when a step changes", "Wrong decisions without approval"],
            ],
          },
        },
        {
          title: "When is an automation enough?",
          text: ["Tools such as Zapier, Make and n8n connect apps through rules you design. They are the right choice when the input always has the same form: saving every form reply in a spreadsheet, or sending a notice for each new order. They are predictable and easy to check, and many of them can now include AI steps too."],
        },
        {
          title: "When is an agent worth it?",
          text: ["An agent helps when someone has to read and understand before acting. An email saying \"the parcel arrived damaged and I leave on Friday\" needs the order to be found, the policy to be checked and a specific reply to be written. Describing every such case as a rule quickly becomes unmanageable."],
        },
        {
          title: "Can you use them together?",
          text: ["Yes, and it is often the best setup: automations for fixed steps, agents for messages and decisions, a person for approvals. AgentCloud belongs to the agent group: its agents work in chat or on a schedule, and can wait for your confirmation before changing anything."],
        },
      ],
      faq: [
        { q: "Is ChatGPT an AI agent?", a: "A chat assistant mainly answers inside a conversation. It behaves as an agent when it can use tools and complete several steps towards a goal, a feature that many assistants now offer in some form." },
        { q: "Is an AI agent more reliable than an automation?", a: "Not on fixed steps: there, a rule always gives the same result. An agent is more flexible, so it needs clear limits, approvals and a record of what it did." },
      ],
    },
    "ai-agent-cost": {
      title: "How much does an AI agent cost for a small business?",
      metaTitle: "How much does an AI agent cost? Prices explained",
      description: "What you pay for with an AI agent: subscription, usage, setup and review time. With AgentCloud prices and the questions to ask any provider.",
      answer: `A ready-made AI agent is usually paid through a monthly subscription with a usage allowance, while a custom-built one also has development and maintenance costs. On AgentCloud, plans go from ${price(cheapest.priceMonthly, "en")} to ${price(largest.priceMonthly, "en")} per month excluding VAT, after a free ${TRIAL.days}-day trial.`,
      sections: [
        {
          title: "What makes up the cost?",
          text: ["The subscription is only one part. Before comparing two offers, look at all of these:"],
          list: [
            "Subscription: the fixed monthly fee, sometimes per user or per agent.",
            "Usage: messages, credits, tasks or conversations. Check what happens when they run out.",
            "Setup: free if you do it yourself, paid if a consultant does it.",
            "Your time: writing instructions and reviewing results, especially in the first weeks.",
            "Other tools: some connections need a paid plan of the app you connect.",
          ],
        },
        {
          title: "AgentCloud prices",
          text: [
            "Monthly prices excluding VAT. Annual billing costs 20% less.",
          ],
          table: {
            headers: ["Plan", "Per month", "Credits per month"],
            rows: [
              [FREE_TIER.name, price(0, "en"), `${TRIAL.days}-day trial, then assistant only`],
              ...PLANS.map((p) => [p.name, price(p.priceMonthly, "en"), credits(p.credits, "en")]),
            ],
          },
        },
        {
          title: "How do you know if it pays off?",
          text: [
            "Take one task and multiply the hours it takes each month by what an hour of your time is worth. Then subtract the time you spend checking the agent's work.",
            "Example: 4 hours a month at €25 an hour are worth €100. If checking takes one hour, the saving is €75 a month, to be compared with the full cost of the service.",
          ],
        },
        {
          title: "Questions to ask any provider",
          text: ["The answers matter more than the headline price:"],
          list: [
            "What exactly does one credit, task or conversation cover?",
            "Does the service stop at the limit, or are you charged extra?",
            "Can you cancel at any time and export your data?",
            "Are the connections you need included in the plan?",
          ],
        },
      ],
      faq: [
        { q: "Is there a free AI agent for small businesses?", a: `Many platforms have a free plan or a trial with limits. AgentCloud includes every agent for ${TRIAL.days} days without a card; afterwards the Free plan keeps the assistant only.` },
        { q: "Is it cheaper to build an agent yourself?", a: "Only if you already have the technical skills. The AI model itself may cost little, but connections, security, testing and maintenance take ongoing work." },
      ],
    },
  },
  it: {
    "ai-agents-for-small-business": {
      title: "Agenti AI per piccole imprese: cosa fanno e come iniziare",
      metaTitle: "Agenti AI per piccole imprese: guida pratica",
      description: "Cos'è un agente AI, quali attività può affidargli una piccola impresa, cosa tenere sotto controllo e come iniziare con un solo agente.",
      answer: "Un agente AI è un software che riceve un obiettivo scritto con parole normali, decide i passaggi e li esegue nei tuoi strumenti, come la posta, il calendario o il negozio online. Per una piccola impresa è utile soprattutto nel lavoro ripetitivo con regole chiare: rispondere alle domande frequenti, smistare le email, ricontattare i clienti interessati e preparare report.",
      sections: [
        {
          title: "Quali attività puoi affidare a un agente AI?",
          text: ["Parti dal lavoro che si ripete ogni settimana, segue uno schema ed è facile da controllare. Di solito sono queste attività:"],
          list: [
            "Assistenza clienti: bozze di risposta alle domande frequenti, basate sui tuoi documenti.",
            "Email: smistare la posta, riassumere le conversazioni e preparare le risposte.",
            "Nuovi contatti: raccogliere le richieste, chiedere le informazioni mancanti e preparare il messaggio successivo.",
            "Appuntamenti: controllare la disponibilità e proporre un orario.",
            "Negozio online: cercare ordini, prodotti e giacenze.",
            "Report: trasformare i numeri di più strumenti in un breve riassunto.",
          ],
        },
        {
          title: "Cosa deve restare sotto il tuo controllo?",
          text: [
            "Gli agenti sbagliano: possono capire male una richiesta o usare informazioni vecchie. Lascia a una persona tutto ciò che è difficile da annullare: pagamenti, rimborsi, contratti, questioni legali o fiscali e messaggi ai clienti importanti.",
            "La soluzione pratica è l'approvazione: l'agente prepara l'azione, tu vedi cosa sta per fare e confermi. Quando un'attività è andata bene molte volte, puoi decidere di lasciarla andare da sola.",
          ],
        },
        {
          title: "Come si inizia?",
          text: ["Non serve un reparto tecnico. Una prima settimana sensata è questa:"],
          list: [
            "Scegli una sola attività che ti occupa almeno un'ora a settimana.",
            "Scrivi come la svolgi oggi, eccezioni comprese.",
            "Collega solo gli strumenti che servono per quell'attività.",
            "Dai all'agente esempi reali e correggi le prime risposte.",
            "Confronta il tempo speso prima e dopo, poi decidi se aggiungere una seconda attività.",
          ],
        },
        {
          title: "E AgentCloud?",
          text: [
            "AgentCloud offre agenti già pronti per assistenza, contatti, email, appuntamenti, e-commerce e marketing. Ne scegli uno, colleghi i tuoi strumenti e gli parli in chat, senza scrivere codice.",
            "Le azioni che modificano dati possono richiedere la tua conferma e ogni esecuzione resta registrata nella dashboard.",
          ],
        },
      ],
      faq: [
        { q: "Bisogna saper programmare per usare un agente AI?", a: "Con una piattaforma già pronta no: scegli l'agente, colleghi gli strumenti e scrivi le istruzioni con parole normali. Costruire un agente da zero, invece, di solito richiede competenze tecniche." },
        { q: "Un agente AI può sostituire un dipendente?", a: "Sostituisce delle attività, non un ruolo intero. Va bene per i passaggi ripetitivi e prepara il lavoro a una persona, che continua a gestire eccezioni, relazioni e decisioni." },
        { q: "I dati dei miei clienti sono al sicuro?", a: "Dipende dal fornitore. Prima di collegare gli strumenti controlla dove vengono trattati i dati, quale fornitore AI viene usato, come revocare l'accesso e se è disponibile un accordo sul trattamento dei dati (DPA)." },
      ],
    },
    "ai-agent-vs-chatbot-vs-automation": {
      title: "Agente AI, chatbot o automazione: qual è la differenza?",
      metaTitle: "Agente AI, chatbot e automazione: le differenze",
      description: "Il chatbot risponde, l'automazione segue regole fisse, l'agente AI decide i passaggi e agisce nei tuoi strumenti. Il confronto per scegliere.",
      answer: "Un chatbot risponde alle domande. Un'automazione ripete passaggi fissi quando succede qualcosa. Un agente AI riceve un obiettivo, decide quali passaggi servono e li esegue nei tuoi strumenti. Se il processo non cambia mai basta un'automazione; se ogni richiesta è diversa è più adatto un agente.",
      sections: [
        {
          title: "Il confronto",
          text: ["I confini non sono rigidi e molti prodotti ormai li combinano. Il modo di lavorare però è diverso:"],
          table: {
            headers: ["", "Chatbot", "Automazione", "Agente AI"],
            rows: [
              ["Cosa fa", "Risponde in una conversazione", "Esegue i passaggi che hai definito", "Trova i passaggi per arrivare a un obiettivo"],
              ["Quando parte", "Quando qualcuno scrive", "Quando succede un evento", "Quando lo chiedi, o a orari fissati"],
              ["Gestisce richieste impreviste", "Solo a parole", "No, si ferma o fallisce", "Spesso sì, con supervisione"],
              ["Risultato", "Testo", "Sempre la stessa azione", "Azioni, documenti e risposte"],
              ["Rischio principale", "Risposte sbagliate", "Si rompe se cambia un passaggio", "Decisioni sbagliate senza approvazione"],
            ],
          },
        },
        {
          title: "Quando basta un'automazione?",
          text: ["Strumenti come Zapier, Make e n8n collegano le app con regole che disegni tu. Sono la scelta giusta quando i dati arrivano sempre nella stessa forma: salvare ogni risposta di un modulo in un foglio, o mandare un avviso per ogni nuovo ordine. Sono prevedibili e facili da controllare, e molti ormai permettono di aggiungere passaggi con l'AI."],
        },
        {
          title: "Quando conviene un agente?",
          text: ["Un agente serve quando qualcuno deve leggere e capire prima di agire. Un'email come \"il pacco è arrivato rotto e venerdì parto\" richiede di trovare l'ordine, controllare le condizioni di reso e scrivere una risposta precisa. Descrivere ogni caso simile con una regola diventa presto ingestibile."],
        },
        {
          title: "Si possono usare insieme?",
          text: ["Sì, e spesso è la soluzione migliore: automazioni per i passaggi fissi, agenti per messaggi e decisioni, una persona per le approvazioni. AgentCloud fa parte del gruppo degli agenti: lavorano in chat o a orari fissati e possono aspettare la tua conferma prima di modificare qualcosa."],
        },
      ],
      faq: [
        { q: "ChatGPT è un agente AI?", a: "Un assistente in chat risponde soprattutto dentro una conversazione. Si comporta da agente quando può usare strumenti e completare più passaggi verso un obiettivo, una funzione che molti assistenti ormai offrono in qualche forma." },
        { q: "Un agente AI è più affidabile di un'automazione?", a: "Non nei passaggi fissi: lì una regola dà sempre lo stesso risultato. L'agente è più flessibile, quindi ha bisogno di limiti chiari, approvazioni e un registro di ciò che ha fatto." },
      ],
    },
    "ai-agent-cost": {
      title: "Quanto costa un agente AI per una piccola impresa?",
      metaTitle: "Quanto costa un agente AI? Prezzi spiegati",
      description: "Cosa si paga con un agente AI: abbonamento, consumo, configurazione e tempo di controllo. Con i prezzi AgentCloud e le domande da fare.",
      answer: `Un agente AI già pronto si paga di solito con un abbonamento mensile che include una quota di utilizzo; uno costruito su misura ha anche costi di sviluppo e manutenzione. Con AgentCloud i piani vanno da ${price(cheapest.priceMonthly, "it")} a ${price(largest.priceMonthly, "it")} al mese IVA esclusa, dopo ${TRIAL.days} giorni di prova gratuita.`,
      sections: [
        {
          title: "Da cosa è composto il costo?",
          text: ["L'abbonamento è solo una parte. Prima di confrontare due offerte guarda tutte queste voci:"],
          list: [
            "Abbonamento: la quota fissa mensile, a volte per utente o per agente.",
            "Consumo: messaggi, crediti, operazioni o conversazioni. Controlla cosa succede quando finiscono.",
            "Configurazione: gratis se la fai tu, a pagamento se la fa un consulente.",
            "Il tuo tempo: scrivere le istruzioni e controllare i risultati, soprattutto nelle prime settimane.",
            "Altri strumenti: alcuni collegamenti richiedono un piano a pagamento dell'app collegata.",
          ],
        },
        {
          title: "I prezzi di AgentCloud",
          text: [
            "Prezzi mensili IVA esclusa. Con la fatturazione annuale si paga il 20% in meno.",
          ],
          table: {
            headers: ["Piano", "Al mese", "Crediti al mese"],
            rows: [
              [FREE_TIER.name, price(0, "it"), `Prova di ${TRIAL.days} giorni, poi solo l'assistente`],
              ...PLANS.map((p) => [p.name, price(p.priceMonthly, "it"), credits(p.credits, "it")]),
            ],
          },
        },
        {
          title: "Come capire se conviene?",
          text: [
            "Prendi una sola attività e moltiplica le ore che ti porta via ogni mese per il valore di un'ora del tuo tempo. Poi togli il tempo che passi a controllare il lavoro dell'agente.",
            "Esempio: 4 ore al mese a 25 € l'ora valgono 100 €. Se il controllo richiede un'ora, il risparmio è di 75 € al mese, da confrontare con il costo completo del servizio.",
          ],
        },
        {
          title: "Le domande da fare a ogni fornitore",
          text: ["Le risposte contano più del prezzo in evidenza:"],
          list: [
            "Cosa copre esattamente un credito, un'operazione o una conversazione?",
            "Arrivato al limite, il servizio si ferma o paghi un extra?",
            "Puoi disdire in qualsiasi momento ed esportare i tuoi dati?",
            "I collegamenti che ti servono sono inclusi nel piano?",
          ],
        },
      ],
      faq: [
        { q: "Esiste un agente AI gratis per piccole imprese?", a: `Molte piattaforme hanno un piano gratuito o una prova con dei limiti. AgentCloud include tutti gli agenti per ${TRIAL.days} giorni senza carta; dopo, con il piano Free resta il solo assistente.` },
        { q: "Costa meno costruirsi un agente da soli?", a: "Solo se hai già le competenze tecniche. Il modello AI in sé può costare poco, ma collegamenti, sicurezza, prove e manutenzione richiedono lavoro continuo." },
      ],
    },
  },
};
