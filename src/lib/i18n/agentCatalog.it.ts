/**
 * Overlay italiano del catalogo agenti (slug → campi di display localizzati).
 *
 * Il contenuto canonico vive in `src/lib/agents.ts` in inglese; questi dati lo
 * sovrascrivono tramite `localizeAgent()` quando la lingua attiva è l'italiano.
 * Il badge NON è qui: è una proprietà canonica dell'agente e viene tradotta da
 * `localizeBadge()` in `./agentCatalog.ts`.
 */
import type { AgentLocalization } from "./agentCatalog";

export const AGENT_LOCALIZATIONS_IT: Record<string, AgentLocalization> = {
  "email-manager": {
    name: "Agente Gestione Email",
    shortName: "Agente Gestione Email",
    category: "Business e operazioni",
    description:
      "Metti in ordine la casella, non perdere mai un impegno importante e ricevi un riepilogo quotidiano.",
    longDescription:
      "L'agente Gestione Email porta ordine nella tua casella e tiene sotto controllo ogni impegno. Smista i messaggi in arrivo, etichetta e archivia ciò che conta, scrive risposte chiare da approvare e sorveglia scadenze, riunioni e follow-up nascosti nelle conversazioni - trasformandoli in impegni tracciati con promemoria. Riepiloga la giornata in un breve digest, segnala ciò che richiede una decisione e segue ogni follow-up fino a conclusione. Collegato a Gmail, Google Calendar, Outlook e Slack, ti fa risparmiare ore di gestione email ogni settimana: rispondi a ciò che conta e nessun appuntamento importante ti sfugge.",
    industry: "Founder, dirigenti e professionisti",
    tasks: [
      "Smistamento casella",
      "Bozze di risposta",
      "Monitoraggio impegni",
      "Riepilogo email quotidiano",
    ],
    workflow: [
      "Analizza la casella",
      "Smista e archivia",
      "Traccia gli impegni",
      "Consegna il riepilogo",
    ],
  },
  "business-manager": {
    name: "Agente Gestione Aziendale",
    shortName: "Agente Gestione Aziendale",
    category: "Business e operazioni",
    description:
      "Un COO in chat: report, pianificazione e supporto alle decisioni.",
    longDescription:
      "L'Agente Gestione Aziendale funge da capo di gabinetto per imprenditori e founder. Legge i tuoi dati operativi, redige report dirigenziali, coordina il lavoro tra team e supporta pianificazione e decisioni. Collegato a Google Calendar, Gmail, Sheets e Slack, trasforma fogli sparsi e aggiornamenti di stato in un quadro chiaro del business - così i leader hanno numeri e narrativa per decidere più in fretta e far crescere l'azienda senza lasciare nulla per strada.",
    industry: "PMI e founder",
    tasks: [
      "Report dirigenziali",
      "Analisi dati operativi",
      "Coordinamento trasversale",
      "Raccomandazioni strategiche",
    ],
    workflow: [
      "Sincronizza Sheets+Calendar",
      "Analizza KPI",
      "Crea deck 10 slide",
      "Proponi 3 azioni",
    ],
  },
  "seo-agent": {
    name: "Agente Contenuti SEO",
    shortName: "Agente Contenuti SEO",
    category: "Marketing e vendite",
    description:
      "Scrivi articoli strutturati e orientati alle keyword che si posizionano davvero.",
    longDescription:
      "L'agente contenuti SEO ricerca gli argomenti, analizza per cosa si posizionano i competitor e produce articoli completi e ottimizzati per le keyword. Pianifica l'architettura H1/H2, inserisce le keyword target in modo naturale e aggiunge automaticamente meta description e link interni. Collegato a Google Analytics, Google Docs e Notion, aiuta il team contenuti a pubblicare di più, posizionarsi prima e convertire meglio - con ogni pezzo mirato a una reale intenzione di ricerca.",
    industry: "Team content marketing",
    tasks: [
      "Ricerca keyword",
      "Analisi competitor",
      "Scrittura articoli",
      "Ottimizzazione meta",
    ],
    workflow: [
      "Trova le keyword",
      "Studia i competitor",
      "Scrivi l'articolo",
      "Ottimizza i meta dati",
    ],
  },
  "personal-assistant": {
    name: "Agente Organizzazione Personale",
    shortName: "Agente Organizzazione Personale",
    category: "Business e operazioni",
    description:
      "Pianifica la giornata, svuota la lista attività e recupera ore ogni settimana.",
    longDescription:
      "L'assistente personale organizza la tua giornata come farebbe un grande supporto. Pianifica il calendario, gestisce le liste di attività, riassume note e documenti, blocca tempo per il lavoro profondo e suggerisce in modo proattivo cosa affrontare per primo. Collegato a Google Calendar, Gmail, Notion e Slack, tiene sulla giusta rotta professionisti e solopreneur impegnati - aiutandoti a recuperare diverse ore a settimana togliendoti le piccole logiche operative della giornata.",
    industry: "Professionisti e solopreneur",
    tasks: [
      "Pianificazione giornata",
      "Gestione attività",
      "Ricerca e sintesi",
      "Bozze e documenti",
    ],
    workflow: [
      "Ascolta la richiesta",
      "Organizza i compiti",
      "Esegui con gli strumenti",
      "Proponi i prossimi passi",
    ],
  },
  "calendar-booking": {
    name: "Agente Prenotazioni",
    shortName: "Agente Prenotazioni",
    category: "Business e operazioni",
    description:
      "Trova gli orari liberi, prenota le riunioni e invia gli inviti in automatico.",
    longDescription:
      "L'agente Prenotazioni gestisce la pianificazione end-to-end. Cerca la disponibilità sui calendari dei partecipanti, propone gli slot migliori, prenota la riunione, conferma i presenti e allega il link video. Collegato a Google Calendar, Outlook e Slack, elimina l'interminabile botta e risposta 'quando ti va?' - un vero risparmio di tempo per vendite consulenziali, servizi e qualsiasi team che vive di chiamate prenotate.",
    industry: "Studi professionali, cliniche, consulenti e saloni",
    tasks: [
      "Cerca disponibilità",
      "Proposta slot",
      "Prenotazione eventi",
      "Link video automatici",
    ],
    workflow: [
      "Controlla la disponibilità",
      "Proponi gli slot",
      "Conferma i dettagli",
      "Prenota e conferma",
    ],
  },
  "lead-capture": {
    name: "Agente Acquisizione Contatti",
    shortName: "Agente Acquisizione Contatti",
    category: "Marketing e vendite",
    description:
      "Cattura ogni lead, arricchiscilo e avvisa le vendite in pochi secondi.",
    longDescription:
      "L'agente Acquisizione Contatti non lascia mai scappare un prospect. Raccoglie i dettagli da form, chat e sito, arricchisce i contatti con dati firmografici e contestuali e avvisa il team vendite con un alert su Slack e il prossimo passo consigliato. Collegato a Slack, HubSpot, Google Sheets e Google Forms, trasforma le tue fonti di lead in una pipeline sempre attiva - così le vendite reagiscono subito e nessuna richiesta in entrata resta senza risposta.",
    industry: "Vendite e lead generation",
    tasks: [
      "Cattura lead",
      "Arricchimento contatti",
      "Notifica al team vendite",
      "Riepilogo lead",
    ],
    workflow: [
      "Identifica il lead",
      "Valida i dati",
      "Arricchisci il contatto",
      "Notifica le vendite",
    ],
  },
  "support-agent": {
    name: "Agente Supporto Clienti",
    shortName: "Agente Supporto Clienti",
    category: "Assistenza clienti",
    description:
      "Rispondi a ogni ticket 24/7 e passa a te solo ciò che richiede una persona.",
    longDescription:
      "L'agente Supporto risolve i problemi dei tuoi clienti 24 ore su 24. Addestrato sulla tua knowledge base, risponde ai ticket in pochi secondi, scrive risposte accurate, classifica ogni problema e passa al tuo team solo i casi che richiedono davvero una persona. Collegato a Gmail, Shopify e Slack, riduce nettamente il tempo di prima risposta e il backlog dei ticket - permettendoti un supporto rapido e costante senza aumentare l'organico.",
    industry: "Team assistenza clienti",
    tasks: [
      "Risposte 24/7",
      "Classificazione ticket",
      "Bozze di risposta",
      "Escalation casi complessi",
    ],
    workflow: [
      "Leggi il ticket",
      "Cerca nella knowledge base",
      "Scrivi la risposta",
      "Escalada se necessario",
    ],
  },
  copywriter: {
    name: "Agente Copywriter",
    shortName: "Agente Copywriter",
    category: "Design e contenuti",
    description:
      "Scrivi copy che convertono su landing, annunci ed email.",
    longDescription:
      "L'agente Copywriter scrive le parole che trasformano i visitatori in clienti. Produce copy adattato alla piattaforma per landing page, annunci, email e UI di prodotto - con più varianti pronte per i test A/B. Integrato con Google Docs, Mailchimp e Notion, elimina l'attesa del freelance e dei brief, dando al team marketing copy in linea col brand in pochi minuti e la varietà di varianti necessaria per ottimizzare davvero la conversione.",
    industry: "Team marketing e prodotto",
    tasks: [
      "Copy landing",
      "Copy annunci",
      "Copy email",
      "Microcopy UI",
    ],
    workflow: [
      "Analizza il brand",
      "Definisci il tono",
      "Scrivi le varianti",
      "Consegna per i test",
    ],
  },
  "finance-manager": {
    name: "Agente Finanze",
    shortName: "Agente Finanze",
    category: "E-commerce e finanza",
    description:
      "Tieni sotto controllo fatture, spese e cash flow - senza il caos dei fogli di calcolo.",
    longDescription:
      "L'Agente Finanze tiene in ordine i numeri della tua azienda. Concilia entrate e uscite, prepara fatture chiare e messaggi di sollecito di pagamento da approvare, e trasforma i dati sparsi in un briefing del cash flow in linguaggio semplice: cosa è entrato, cosa è uscito, cosa è in scadenza e cosa prioritizzare. Segnala le anomalie invece di nasconderle, si collega a Google Drive, Excel e Slack, e non inventa mai cifre - così founder e piccoli team hanno una panoramica finanziaria affidabile in pochi minuti invece del caos dei fogli di calcolo.",
    industry: "PMI e founder",
    tasks: [
      "Fatture e pagamenti",
      "Tracciamento spese",
      "Report cash flow",
      "Solleciti di pagamento",
    ],
    workflow: [
      "Concilia i dati",
      "Traccia le spese",
      "Prepara le fatture",
      "Riporta il cash flow",
    ],
  },
  "shopify-agent": {
    name: "Agente Shopify",
    shortName: "Agente Shopify",
    category: "E-commerce e finanza",
    description:
      "Cerca i prodotti, crea link al carrello e controlla gli ordini del tuo store.",
    longDescription:
      "L'agente Shopify gestisce il commerce conversazionale del tuo negozio. Cerca nel catalogo, costruisce link diretti al carrello per specifiche varianti, controlla lo stato degli ordini in modo sicuro con numero ordine ed email e segnala la disponibilità in pochi secondi. Collegato al tuo store Shopify, a Slack ed email, dà allo shopper la risposta e il passo successivo all'istante - trasformando una domanda sui prodotti in un link d'acquisto a tutti gli effetti invece che in una conversazione senza sbocco.",
    industry: "Negozi Shopify",
    tasks: [
      "Ricerca prodotti",
      "Link carrello",
      "Stato ordini",
      "Sicurezza dati",
    ],
    workflow: [
      "Analizza best seller",
      "Crea 3 prodotti",
      "Configura sconto ESTATE20",
      "Genera link carrello",
    ],
  },
  // --- Nuovi agenti aggiunti per il catalogo esteso (10 disponibili + 5 prossimamente) ---
  "quote-agent": {
    name: "Agente Preventivi",
    shortName: "Agente Preventivi",
    category: "E-commerce e finanza",
    description:
      "Raccoglie requisiti in chat, calcola subtotale, IVA e sconti e invia preventivi formali via email.",
    longDescription:
      "L'Agente Preventivi guida i potenziali clienti nella definizione dei servizi richiesti, genera istantaneamente una stima trasparente con calcolo delle imposte e, su richiesta dell'utente, trasmette una proposta formale via email con allegato di riepilogo.",
    industry: "PMI, artigiani, officine e agenzie",
    tasks: [
      "Raccolta specifiche del progetto",
      "Calcolo dettagliato subtotale e IVA",
      "Applicazione sconti personalizzati",
      "Invio preventivo formale via email",
    ],
    workflow: [
      "Raccogli voci di spesa",
      "Calcola totale e imposte",
      "Mostra anteprima al cliente",
      "Invia proposta via email",
    ],
  },
  "reviews-agent": {
    name: "Agente Recensioni e Reputazione",
    shortName: "Agente Recensioni",
    category: "Assistenza clienti",
    description:
      "Legge le recensioni che incolli o carichi, ne capisce il tono e prepara risposte personalizzate ed empatiche.",
    longDescription:
      "L'Agente Recensioni e Reputazione protegge e valorizza la reputazione del tuo locale o attività. Analizza le recensioni che gli dai, individua le criticità ricorrenti e propone risposte gentili e mirate, da pubblicare tu. Il collegamento diretto a Google Business Profile è in arrivo.",
    industry: "Ristoranti, hotel, negozi e attività locali",
    tasks: [
      "Analisi delle recensioni",
      "Analisi del sentiment clienti",
      "Bozze di risposta personalizzate",
      "Gestione tempestiva feedback critici",
    ],
    workflow: [
      "Leggi le recensioni condivise",
      "Analizza tono e valutazione",
      "Redigi risposta professionale",
      "Consegna la risposta da pubblicare",
    ],
  },
  "hr-recruiter": {
    name: "Agente Selezione del Personale",
    shortName: "Agente Selezione Personale",
    category: "Business e operazioni",
    description:
      "Automatizza la selezione del personale: screening CV, prequalifica candidati e organizzazione colloqui.",
    longDescription:
      "L'Agente Selezione del Personale accelera il processo di assunzione per la tua azienda. Analizza i curricula ricevuti confrontandoli con i requisiti della posizione, formula domande di prequalifica e pianifica i primi colloqui su Calendar.",
    industry: "PMI in crescita, agenzie e reparti risorse umane",
    tasks: [
      "Screening automatico dei CV",
      "Confronto competenze e job description",
      "Comunicazioni e feedback candidati",
      "Pianificazione interviste e colloqui",
    ],
    workflow: [
      "Ricevi candidature",
      "Estrai competenze chiave",
      "Assegna punteggio di adeguatezza",
      "Pianifica primo colloquio",
    ],
  },
  "social-media-agent": {
    name: "Agente Social Media",
    shortName: "Agente Social Media",
    category: "Design e contenuti",
    description:
      "Pianifica il calendario editoriale social, crea caption ingaggianti, suggerisce hashtag e analizza i trend.",
    longDescription:
      "L'Agente Social Media è il tuo copywriter e planner dedicato per Instagram, LinkedIn, TikTok e Facebook. Propone idee di post basate sui trend del momento, scrive testi coinvolgenti con hashtag mirati e organizza il piano editoriale settimanale.",
    industry: "Brand, negozi, agenzie e content creator",
    tasks: [
      "Piani editoriali settimanali",
      "Copy per post Instagram e LinkedIn",
      "Ricerca hashtag e trend di settore",
      "Adattamento formati per canale",
    ],
    workflow: [
      "Individua argomenti di tendenza",
      "Redigi testi con call to action",
      "Seleziona hashtag ottimali",
      "Pianifica sul calendario social",
    ],
  },
  "order-shipping-manager": {
    name: "Agente Ordini e Spedizioni",
    shortName: "Agente Ordini e Spedizioni",
    category: "E-commerce e finanza",
    industry: "E-commerce, brand DTC e store online",
    description:
      "Segue ordini e spedizioni del tuo store, segnala i ritardi e prepara gli aggiornamenti di tracking per i clienti.",
    longDescription:
      "L'agente Controllo Ordini e Spedizioni segue ogni acquisto dal checkout alla consegna. Legge da Shopify o WooCommerce lo stato degli ordini, l'evasione e i numeri di tracking, individua gli ordini in ritardo o fermi e prepara per i clienti aggiornamenti chiari, inviati solo dopo la tua approvazione.",
    tasks: [
      "Stato di ordini ed evasione a colpo d'occhio",
      "Numeri e link di tracking presi dal tuo store",
      "Avvisi sugli ordini in ritardo o non evasi",
      "Email di aggiornamento ai clienti, inviate su tua approvazione",
    ],
    workflow: [
      "Legge gli ordini dallo store",
      "Controlla evasione e tracking",
      "Segnala gli ordini in ritardo o fermi",
      "Prepara gli aggiornamenti per i clienti, da approvare",
    ],
  },
  "cart-recovery-agent": {
    name: "Agente Marketing e Recupero Carrelli",
    shortName: "Agente Marketing",
    category: "Marketing e vendite",
    industry: "Store online, brand e-commerce e merchant",
    description:
      "Trova i checkout abbandonati del tuo store, crea codici sconto e link al carrello personali e invia le email di recupero dopo la tua approvazione.",
    longDescription:
      "L'Assistente Marketing trasforma i checkout abbandonati in vendite. Legge da Shopify i checkout non completati, crea per ogni cliente un codice sconto e un link al carrello personali e prepara le email di recupero, inviate dal tuo Gmail. Approvi tutto il gruppo con un clic, e la dashboard conta i carrelli recuperati con i suoi codici.",
    tasks: [
      "Checkout abbandonati letti dal tuo store Shopify",
      "Codici sconto e link al carrello personali",
      "Email di recupero dal tuo Gmail, approvate con un clic",
      "Conteggio dei carrelli recuperati con i suoi codici sconto",
    ],
    workflow: [
      "Legge i checkout abbandonati",
      "Crea codice sconto e link al carrello per ogni cliente",
      "Invia le email di recupero dopo la tua approvazione",
      "Conta i carrelli recuperati",
    ],
  },
  "inventory-logistics": {
    name: "Agente Magazzino e Logistica",
    shortName: "Agente Magazzino",
    category: "E-commerce e finanza",
    description:
      "Monitora le scorte in magazzino, allerta sui prodotti sottoscorta e traccia le spedizioni dei fornitori.",
    longDescription:
      "L'Agente Magazzino e Logistica evita rotture di stock e ritardi nelle consegne. Controlla le giacenze di magazzino in tempo reale, calcola i tempi ottimali di riordino merci e monitora le spedizioni in transito segnalando tempestivamente le anomalie.",
    industry: "E-commerce, rivenditori e magazzini fisici",
    tasks: [
      "Controllo livelli scorte magazzino",
      "Avvisi automatici di sottoscorta",
      "Previsione volumi di riordino",
      "Tracciamento stato spedizioni merci",
    ],
    workflow: [
      "Verifica giacenze attuali",
      "Calcola velocità di vendita",
      "Allerta su articoli critici",
      "Genera bozza ordine fornitore",
    ],
  },
  "email-agent": {
    name: "Agente Email",
    shortName: "Agente Email",
    category: "Business e operazioni",
    description:
      "Legge, classifica e gestisce le email operative: risposte AI, bozze e inoltro a te di ciò che conta.",
    longDescription:
      "L'Agente Email azzera la casella senza lavoro manuale. Classifica ogni messaggio in arrivo, genera risposte AI per le richieste di routine, estrae richieste e task, prepara bozze pronte all'invio e scala solo le email importanti che richiedono una decisione umana. Collegato a Gmail e Outlook, impara tono e priorità settimana dopo settimana.",
    industry: "Qualsiasi azienda sommersa dalle email",
    tasks: [
      "Classificazione automatica email",
      "Risposte generate dall'AI",
      "Estrazione richieste e task",
      "Bozze e inoltro a te dei casi importanti",
    ],
    workflow: [
      "Legge la posta in arrivo",
      "Classifica per intento",
      "Redige o risponde in automatico",
      "Scala ciò che conta",
    ],
  },
  "whatsapp-agent": {
    name: "Agente WhatsApp",
    shortName: "Agente WhatsApp",
    category: "Assistenza clienti",
    description:
      "Gestisce in automatico le conversazioni WhatsApp: risponde, qualifica lead e prenota appuntamenti.",
    longDescription:
      "L'Agente WhatsApp incontra i clienti dove già sono. Risponde subito alle domande frequenti, qualifica i nuovi lead con follow-up naturali, raccoglie le informazioni che servono al team, prenota appuntamenti sul calendario e passa la conversazione a un operatore umano quando conta — salvando ogni lead direttamente nel CRM.",
    industry: "Attività locali, cliniche, negozi e servizi",
    tasks: [
      "Risposte immediate ai clienti",
      "Qualifica lead in chat",
      "Prenotazione appuntamenti",
      "Passaggio a operatori umani",
    ],
    workflow: [
      "Risponde al primo messaggio",
      "Qualifica l'esigenza",
      "Prenota o raccoglie dettagli",
      "Passa di mano o salva nel CRM",
    ],
  },
  "invoice-agent": {
    name: "Agente Fatture",
    shortName: "Agente Fatture",
    category: "E-commerce e finanza",
    description:
      "Automatizza l'intero ciclo fatture: generazione, estrazione dati, invio e solleciti.",
    longDescription:
      "L'Agente Fatture chiude il cerchio dal lavoro fatto ai soldi incassati. Genera fatture pulite dai tuoi documenti, controlla totali e dati fiscali, le invia ai clienti, monitora lo stato dei pagamenti e sollecita le fatture scadute con promemoria automatici e gentili — così nulla si perde e il cash flow resta sano.",
    industry: "Freelance, PMI e agenzie",
    tasks: [
      "Generazione fatture",
      "Estrazione dati dai documenti",
      "Invio e monitoraggio clienti",
      "Solleciti per scaduti",
    ],
    workflow: [
      "Estrae i dati di fatturazione",
      "Genera la fattura",
      "Invia al cliente",
      "Traccia e sollecita",
    ],
  },
  "analytics-agent": {
    name: "Agente Analisi Dati",
    shortName: "Agente Analisi Dati",
    category: "AI e dati",
    description:
      "Trasforma i dati aziendali in decisioni: report KPI, anomalie e raccomandazioni in chiaro.",
    longDescription:
      "L'Agente Analisi Dati osserva i tuoi numeri al posto tuo. Collegato a Google Analytics, Sheets, Shopify e CRM, produce report giornalieri e settimanali con KPI, variazioni e anomalie — spiegati in linguaggio chiaro con prossimi passi concreti. Il briefing del lunedì si scrive da solo.",
    industry: "E-commerce, team marketing e founder",
    tasks: [
      "Report KPI giornalieri e settimanali",
      "Rilevazione anomalie e trend",
      "Confronto col periodo precedente",
      "Raccomandazioni in linguaggio chiaro",
    ],
    workflow: [
      "Sincronizza le sorgenti dati",
      "Calcola KPI e variazioni",
      "Segnala anomalie",
      "Scrive il briefing",
    ],
  },
  "crm-agent": {
    name: "Agente CRM",
    shortName: "Agente CRM",
    category: "Marketing e vendite",
    description:
      "Tiene aggiornato il CRM da solo: lead, contatti, deal e suggerimenti di follow-up.",
    longDescription:
      "L'Agente CRM mette fine alle pipeline ferme. Crea lead da ogni canale, aggiorna contatti e deal man mano che si muovono, assegna punteggi e instrada i lead ai commerciali giusti, registra ogni attività e ti segnala i lead dormienti con follow-up suggeriti. Perfetto con l'Agente Acquisizione Contatti per una pipeline del tutto automatica.",
    industry: "Team vendite e agenzie",
    tasks: [
      "Creazione e instradamento lead",
      "Aggiornamento contatti e deal",
      "Registrazione attività",
      "Follow-up su lead dormienti",
    ],
    workflow: [
      "Cattura ogni segnale",
      "Aggiorna i record",
      "Assegna punteggi e proprietari",
      "Suggerisce la prossima mossa",
    ],
  },
  "document-agent": {
    name: "Agente Documenti",
    shortName: "Agente Documenti",
    category: "AI e dati",
    description:
      "Capisce ogni documento: legge PDF, estrae dati, riassume e risponde alle domande.",
    longDescription:
      "L'Agente Documenti è il tuo lettore per preventivi, contratti, fatture e manuali. Carica un PDF e ottieni dati strutturati, confronti fianco a fianco, riassunti in chiaro e risposte fondate sul documento — per poi generare un nuovo documento pronto all'invio. Carica, analizza, agisci.",
    industry: "Agenzie, studi e PMI con contratti",
    tasks: [
      "Lettura e riassunto PDF",
      "Estrazione dati strutturati",
      "Confronto documenti",
      "Domande e risposte sui file",
    ],
    workflow: [
      "Carica il documento",
      "Estrae i dati chiave",
      "Riassume e confronta",
      "Genera il risultato",
    ],
  },
  "research-agent": {
    name: "Agente Ricerche",
    shortName: "Agente Ricerche",
    category: "AI e dati",
    description:
      "Ricerca qualsiasi cosa, in automatico: cerca, confronta e verifica con report citati.",
    longDescription:
      "L'Agente Ricerche fa il lavoro profondo al posto tuo. Chiedi i principali competitor di un mercato e lui cerca sul web, apre e legge le fonti, estrae prezzi, servizi e recensioni, confronta tutto fianco a fianco, verifica le affermazioni e consegna un report strutturato con fonti — pronto per la tua prossima decisione.",
    industry: "Founder, marketer e analisti",
    tasks: [
      "Ricerca competitor sul web",
      "Confronto prezzi e recensioni",
      "Verifica delle fonti",
      "Report strutturati con citazioni",
    ],
    workflow: [
      "Cerca sul web",
      "Apre e legge le fonti",
      "Confronta e verifica",
      "Consegna il report",
    ],
  },
  "network-marketing": {
    name: "Agente Network Marketing",
    shortName: "Agente Network Marketing",
    category: "Marketing e vendite",
    description:
      "Il tuo assistente per lista contatti, follow-up, presentazioni e team: più conversazioni vere, zero spam, tutto in regola.",
    longDescription:
      "L'Agente Network Marketing è il coach e il segretario operativo dell'incaricato alle vendite dirette. Organizza la lista contatti con promemoria di follow-up, scrive bozze di approccio personalizzate (sempre da approvare), prenota presentazioni, gestisce clienti e riordini, crea piani di onboarding 30/60/90 per i nuovi incaricati e controlla ogni bozza prima che esca: niente promesse di guadagno, niente claim di salute, niente spam. Ogni invio verso terzi è una bozza che approvi tu.",
    industry: "Incaricati alle vendite dirette, team leader, consulenti indipendenti",
    tasks: [
      "Lista contatti e pipeline con promemoria follow-up",
      "Messaggi di approccio e follow-up personalizzati (su tua approvazione)",
      "Inviti e prenotazione presentazioni",
      "Onboarding e coaching per i nuovi incaricati",
    ],
    workflow: [
      "Costruisci la lista",
      "Scrivi bozze conformi",
      "Prenota la presentazione",
      "Segui e fai crescere il team",
    ],
  },
  "webdev-agent": {
    name: "Agente Sviluppo Web",
    shortName: "Agente Sviluppo Web",
    category: "Sviluppo",
    description:
      "Esplora il tuo codice, pianifica, modifica i file e consegna le modifiche con una pull request su GitHub.",
    longDescription:
      "L'Agente Sviluppo Web è un compagno di sviluppo per il tuo progetto web. Collega un repository GitHub dalla chat: legge il README e il codice reale, propone un piano breve, fa modifiche piccole e mirate su un branch dedicato, esegue lint, build e test del progetto e apre una pull request con una descrizione chiara. Ogni scrittura passa dalla tua conferma: nulla finisce sul branch principale senza revisione. Repository non collegato? Prosegue comunque: esamina il codice che gli viene condiviso in chat, spiega gli errori e prepara funzioni, snippet e piani di refactoring.",
    industry: "Fondatori, indie maker e piccoli team senza sviluppatori dedicati",
    tasks: [
      "Esplorazione del codice e piani di implementazione brevi",
      "Modifiche mirate su un branch dedicato",
      "Lint, type-check, build e test prima della consegna",
      "Pull request con cosa, perché, come testare e rischi",
    ],
    workflow: [
      "Collega il repository e descrivi la modifica",
      "L'agente esplora il codice e propone un piano",
      "Le modifiche arrivano sul branch di feature, conferma dopo conferma",
      "L'agente verifica e apre la pull request",
    ],
  },
  "web-store-architect": {
    name: "Agente Web & Store",
    shortName: "Agente Web & Store",
    category: "Design e contenuti",
    description:
      "Costruisce la tua landing page o il tuo store dal brief: layout moderno, testi scritti per i tuoi clienti, checkout e raccolta contatti già collegati.",
    longDescription:
      "L'Architetto Web & Store trasforma il brief del progetto e il brand kit in un sito che converte. Compone le pagine da una libreria di sezioni curate (hero, benefici, recensioni, prodotti, FAQ, raccolta contatti), scrive i testi per il tuo cliente ideale e applica palette e tono di voce. Il checkout passa da Shopify, WooCommerce o un link di pagamento e i nuovi contatti arrivano subito agli altri agenti del progetto. Chiedi modifiche in chat (\"rendilo più minimal e aggiungi le recensioni\") ed esporta il sito quando vuoi.",
    industry: "Brand, negozi e attività di servizi che hanno bisogno di un sito che vende",
    tasks: ["Landing page e store costruiti dal tuo brief", "Testi per hero, benefici, schede prodotto e FAQ", "Checkout e raccolta contatti collegati al progetto", "Modifiche in chat, con tutte le versioni salvate"],
    workflow: ["Descrivi il progetto o parti dal tuo brief", "L'agente propone struttura, testi e stile", "Chiedi modifiche in chat e confronta le versioni", "Esporta il sito o pubblicalo"],
  },
};
