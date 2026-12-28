/**
 * Testi degli strumenti della chat: automazioni create dalla chat, comandi
 * "/" e chat secondaria sul testo selezionato.
 *
 * Vivono qui e non nei dizionari core perché sono usati solo dalla chat: un
 * modulo a parte resta fuori dal dizionario caricato da ogni pagina. Le
 * cinque lingue core hanno il testo completo; le altre ricadono sull'inglese
 * (stessa regola dei dizionari parziali).
 */

import zh from "./translations/zh/chat-tools";
import ja from "./translations/ja/chat-tools";
import ru from "./translations/ru/chat-tools";
import fi from "./translations/fi/chat-tools";
import ro from "./translations/ro/chat-tools";
import hu from "./translations/hu/chat-tools";
import ar from "./translations/ar/chat-tools";
import sk from "./translations/sk/chat-tools";
import pl from "./translations/pl/chat-tools";
import el from "./translations/el/chat-tools";

export type SlashCommandId = "plan" | "agent" | "connect" | "brain" | "approvals" | "compact" | "stop";

export type ChatToolsCopy = {
  launcher: {
    title: string;
    changes: string;
    browser: string;
    files: string;
    terminal: string;
    sideChat: string;
    background: string;
    desktopOnly: string;
    back: string;
    fullscreen: string;
    exitFullscreen: string;
  };
  video: {
    loading: string;
    retry: string;
    download: string;
    saveTo: string;
    saved: string;
    saveFailed: string;
    keep: string;
    imageFailed: string;
    uploading: string;
    uploadFailed: string;
    needsPlan: string;
    tooLarge: string;
    errors: Record<"plan" | "limit" | "busy" | "gone" | "failed", string>;
  };
  sandbox: {
    title: string;
    linux: string;
    placeholder: string;
    run: string;
    stop: string;
    you: string;
    agent: string;
    exitCode: string;
    running: string;
    done: string;
    failed: string;
    interrupted: string;
    killed: string;
    background: string;
    hiddenLines: string;
    stateRunning: string;
    stateStopped: string;
    stateNone: string;
    startHint: string;
    emptyHint: string;
    upgradeTitle: string;
    upgradeBody: string;
    upgradeCta: string;
    disabled: string;
    loginRequired: string;
    busy: string;
    limit: string;
    rate: string;
    error: string;
    turnOff: string;
    expiresIn: string;
  };
  changes: {
    title: string;
    empty: string;
    sandbox: string;
    chatFiles: string;
    binary: string;
    loading: string;
    added: string;
    modified: string;
    deleted: string;
    renamed: string;
    untracked: string;
    stoppedHint: string;
    back: string;
    error: string;
  };
  files: {
    title: string;
    empty: string;
    stopped: string;
    truncated: string;
    protected: string;
    tooLarge: string;
    capped: string;
    binary: string;
    outputs: string;
    loading: string;
    error: string;
    back: string;
  };
  summary: {
    title: string;
    context: string;
    environment: string;
    background: string;
    connectors: string;
    changes: string;
    customize: string;
    hide: string;
    show: string;
    moveUp: string;
    moveDown: string;
    reset: string;
    dragHandle: string;
    details: string;
    noBackground: string;
    openPanel: string;
    sandboxLabel: string;
    desktopFolder: string;
    noChanges: string;
    hiddenSections: string;
  };
  scheduled: {
    title: string;
    subtitle: string;
    newAction: string;
    manage: string;
    runNow: string;
    runStarted: string;
    runFailed: string;
    active: string;
    paused: string;
    nextRun: string;
    sessions: string;
    noSessions: string;
    empty: string;
    emptyHint: string;
    loadError: string;
    retry: string;
  };
  notifPrompt: {
    title: string;
    subtitle: string;
    footnote: string;
    done: string;
    close: string;
  };
  automation: {
    menuLabel: string;
    repeatDaily: string;
    repeatMonday: string;
    onOrder: string;
    soon: string;
    fromChat: string;
    dialogTitle: string;
    dialogSubtitle: string;
    name: string;
    namePlaceholder: string;
    agent: string;
    instructions: string;
    instructionsPlaceholder: string;
    instructionsFromChat: string;
    when: string;
    hourly: string;
    daily: string;
    weekdays: string;
    weekly: string;
    time: string;
    weekday: string;
    timezone: string;
    preview: string;
    previewEmpty: string;
    create: string;
    creating: string;
    cancel: string;
    close: string;
    created: string;
    createdHint: string;
    openSchedules: string;
    noAgents: string;
    browseAgents: string;
    loginRequired: string;
    login: string;
    errorTooFrequent: string;
    errorAgentNotOwned: string;
    errorInstructions: string;
    errorName: string;
    errorLimit: string;
    errorGeneric: string;
  };
  /** Contesto della conversazione e compattazione. */
  context: {
    usage: string;
    tokens: string;
    messages: string;
    summary: string;
    system: string;
    tools: string;
    free: string;
    autoAt: string;
    compactNow: string;
    compacting: string;
    compacted: string;
    compactedCount: string;
    showSummary: string;
    hideSummary: string;
    nothingToCompact: string;
    failed: string;
    estimate: string;
    indicator: string;
  };
  slash: {
    title: string;
    hint: string;
    /** Nome del comando nella lingua (senza "/"). */
    names: Record<SlashCommandId, string>;
    descriptions: Record<SlashCommandId, string>;
    /** Suggerimento mostrato dopo il nome, es. "<app>". */
    args: Partial<Record<SlashCommandId, string>>;
    nothingToStop: string;
    stopped: string;
    agentNotFound: string;
    pickAgent: string;
    generalAssistant: string;
    noMatches: string;
  };
  sideChat: {
    reply: string;
    askAside: string;
    title: string;
    subtitle: string;
    quoted: string;
    placeholder: string;
    send: string;
    stop: string;
    close: string;
    insert: string;
    error: string;
    you: string;
    assistant: string;
  };
  browser: {
    open: string;
    newTab: string;
    closeTab: string;
    back: string;
    forward: string;
    reload: string;
    address: string;
    secure: string;
    insecure: string;
    options: string;
    clearData: string;
    fullscreen: string;
    exitFullscreen: string;
    close: string;
    resize: string;
    agentActive: string;
    stop: string;
  };
  workspace: {
    open: string;
    tabBrowser: string;
    tabTerminal: string;
    tabSessions: string;
    newTerminal: string;
    closeTerminal: string;
    ownerUser: string;
    ownerAgent: string;
    agentCommand: string;
    sessionsEmpty: string;
    sessionsActive: string;
    stopAll: string;
    back: string;
    running: string;
    waiting: string;
    completed: string;
    failed: string;
    stopped: string;
    approvalTitle: string;
    approve: string;
    deny: string;
    messagePlaceholder: string;
    send: string;
    tokens: string;
    seconds: string;
    approvalHint: string;
  };
  voice: {
    listening: string;
    transcribing: string;
    denied: string;
    noMic: string;
    failed: string;
    unavailable: string;
    signIn: string;
  };
  askUser: {
    /** Titolo della card con le domande dell'AI. */
    title: string;
    /** Sotto il titolo: si può anche rispondere a parole nel messaggio. */
    hint: string;
    /** Sotto una domanda a scelta multipla. */
    multiHint: string;
    other: string;
    otherPlaceholder: string;
    submit: string;
    answered: string;
    /** Avviso sopra l'input quando la domanda è fuori vista. */
    waiting: string;
    /** Avanzamento: "{done} di {total}". */
    progress: string;
  };
  /** Card del piano dell'agente. `progress`: "{done} di {total}". */
  plan: { title: string; progress: string; done: string };
  /** Sotto un messaggio scritto mentre l'agente risponde. */
  queue: { waiting: string; merging: string };
  /** Sotto una risposta. `tokens`: "{n} token"; `detail`: {input} e {output}. */
  stats: { tokens: string; detail: string };
  messageActions: Record<"fork" | "pin" | "unpin" | "readAloud" | "stopReading" | "pinned", string>;
  /** Istruzioni salvate (pagina Personalizzazione). */
  memory: Record<"title" | "hint" | "placeholder" | "add" | "empty" | "remove" | "error" | "secret" | "full", string>;
  env: {
    tabEnvironment: string;
    tabOutputs: string;
    permissions: string;
    modeAsk: string;
    modeAutoEdits: string;
    modeFullAuto: string;
    modeAskHint: string;
    modeAutoEditsHint: string;
    modeFullAutoHint: string;
    rules: string;
    rulesEmpty: string;
    allow: string;
    deny: string;
    ruleCommand: string;
    ruleDomain: string;
    ruleWrite: string;
    ruleMcp: string;
    rulePattern: string;
    thisProject: string;
    everywhere: string;
    add: string;
    remove: string;
    folder: string;
    noFolder: string;
    modeDirect: string;
    modeSandbox: string;
    sandboxHint: string;
    sandboxNeedsGit: string;
    changes: string;
    noChanges: string;
    applyAll: string;
    discard: string;
    instructions: string;
    noInstructions: string;
    envVars: string;
    envHint: string;
    envName: string;
    envValue: string;
    envEmpty: string;
    envNoEncryption: string;
    connectors: string;
    remote: string;
    manage: string;
    connected: string;
    disconnected: string;
    error: string;
    connecting: string;
    localServers: string;
    localHint: string;
    serverName: string;
    serverCommand: string;
    addServer: string;
    reconnect: string;
    tools: string;
    desktopOnly: string;
    noRemote: string;
    outputsEmpty: string;
    view: string;
    diff: string;
    applyToFolder: string;
    copy: string;
    copied: string;
    download: string;
    askEdit: string;
    selectHint: string;
    inSandbox: string;
    firstVersion: string;
    report: string;
    approvalAllowOnce: string;
    approvalAllowAlways: string;
    approvalDeny: string;
    approvalFeedback: string;
    approvalRequestedBy: string;
    approvalMore: string;
  };
};

const it: ChatToolsCopy = {
  launcher: {
    title: "Pannelli",
    changes: "Modifiche",
    browser: "Browser",
    files: "File",
    terminal: "Terminale",
    sideChat: "Chat laterale",
    background: "Attività in background",
    desktopOnly: "Solo app desktop",
    back: "Tutti i pannelli",
    fullscreen: "Schermo intero",
    exitFullscreen: "Esci da schermo intero",
  },
  video: {
    loading: "Carico il video… {n}%",
    retry: "Riprova",
    download: "Scarica",
    saveTo: "Salva in {folder}",
    saved: "Salvato in {folder}: {name}",
    saveFailed: "Non riesco a salvare il video nella cartella. Controlla che esista ancora e che ci sia spazio.",
    keep: "Scaricalo o salvalo: i file di una chat vengono eliminati dopo 30 giorni senza usarla.",
    imageFailed: "Non riesco ad aprire l'immagine. Se la chat è rimasta ferma a lungo, chiedi all'agente di rifarla.",
    errors: {
      plan: "Per aprire i video serve un abbonamento attivo.",
      limit: "Hai raggiunto il limite di oggi. Riprova domani.",
      busy: "Il servizio video è occupato. Riprova tra qualche minuto.",
      gone: "Questo video non c'è più: la chat è rimasta ferma troppo a lungo. Chiedi all'agente di rifarlo.",
      failed: "Non riesco ad aprire il video.",
    },
    uploading: "Carico… {n}%",
    uploadFailed: "Caricamento non riuscito",
    needsPlan: "Video e audio si possono usare con un abbonamento attivo.",
    tooLarge: "{name} supera i 200 MB.",
  },
  sandbox: {
    title: "Terminale",
    linux: "Linux isolato di questa chat",
    placeholder: "Scrivi un comando…",
    run: "Esegui",
    stop: "Stop",
    you: "Tu",
    agent: "AI",
    exitCode: "exit {code}",
    running: "in corso",
    done: "completato",
    failed: "errore",
    interrupted: "interrotto: la macchina si è spenta",
    killed: "fermato",
    background: "in background",
    hiddenLines: "{n} righe precedenti nascoste",
    stateRunning: "Accesa",
    stateStopped: "Spenta",
    stateNone: "Non ancora creata",
    startHint: "Si accende da sola al primo comando, tuo o dell'AI.",
    emptyHint: "Chiedi all'AI di eseguire qualcosa, o scrivi tu un comando qui sotto.",
    upgradeTitle: "Il terminale è incluso nei piani a pagamento",
    upgradeBody: "Con un abbonamento l'AI può eseguire codice, installare pacchetti e modificare file in una macchina isolata solo per questa chat.",
    upgradeCta: "Scegli un piano",
    disabled: "Il terminale non è disponibile al momento.",
    loginRequired: "Accedi per usare il terminale.",
    busy: "Ambiente occupato, riprova tra poco.",
    limit: "Hai raggiunto il limite giornaliero di accensioni. Riprova domani.",
    rate: "Troppi comandi in poco tempo: aspetta qualche secondo.",
    error: "Il comando non è partito. Riprova.",
    turnOff: "Spegni",
    expiresIn: "si spegne tra {min} min",
  },
  changes: {
    title: "Modifiche",
    empty: "Nessuna modifica per ora.",
    sandbox: "Sandbox",
    chatFiles: "File della chat",
    binary: "binario",
    loading: "Carico le modifiche…",
    added: "aggiunto",
    modified: "modificato",
    deleted: "eliminato",
    renamed: "rinominato",
    untracked: "nuovo",
    stoppedHint: "La sandbox è spenta: le modifiche compaiono quando si riaccende.",
    back: "Torna all'elenco",
    error: "Impossibile leggere le modifiche.",
  },
  files: {
    title: "File",
    empty: "Cartella vuota.",
    stopped: "La sandbox è spenta: i file compaiono quando si riaccende.",
    truncated: "Il file è lungo: qui vedi solo la prima parte.",
    protected: "Può contenere password o chiavi: non si apre qui.",
    tooLarge: "File troppo grande per l'anteprima.",
    capped: "Sono mostrati solo i primi 500 elementi.",
    binary: "File binario: anteprima non disponibile.",
    outputs: "Output della chat",
    loading: "Carico…",
    error: "Impossibile leggere il file.",
    back: "Indietro",
  },
  summary: {
    title: "Riepilogo",
    context: "Contesto",
    environment: "Ambiente",
    background: "Attività in background",
    connectors: "Connettori",
    changes: "Modifiche",
    customize: "Personalizza",
    hide: "Nascondi",
    show: "Mostra",
    moveUp: "Sposta su",
    moveDown: "Sposta giù",
    reset: "Ripristina ordine",
    dragHandle: "Trascina per riordinare",
    details: "Dettagli",
    noBackground: "Nessuna attività in corso.",
    openPanel: "Apri pannello",
    sandboxLabel: "Sandbox",
    desktopFolder: "Cartella collegata",
    noChanges: "Nessuna modifica.",
    hiddenSections: "Sezioni nascoste",
  },
  scheduled: {
    title: "Azioni pianificate",
    subtitle: "Lavori che gli agenti ripetono da soli. Ogni esecuzione è una sessione che puoi ripercorrere passo per passo.",
    newAction: "Nuova azione",
    manage: "Gestisci",
    runNow: "Esegui ora",
    runStarted: "Avviata: la sessione compare qui tra pochi secondi.",
    runFailed: "Non è stato possibile avviare l'azione. Riprova.",
    active: "Attiva",
    paused: "In pausa",
    nextRun: "Prossima esecuzione",
    sessions: "Sessioni",
    noSessions: "Ancora nessuna sessione: la prima parte alla prossima esecuzione.",
    empty: "Nessuna azione pianificata",
    emptyHint: "Chiedi a un agente di ripetere un lavoro ogni giorno o ogni settimana: ogni esecuzione diventa una sessione da rivedere.",
    loadError: "Non è stato possibile caricare le azioni pianificate.",
    retry: "Riprova",
  },
  notifPrompt: {
    title: "Quali notifiche vuoi ricevere?",
    subtitle: "Gli agenti lavorano anche quando non sei in chat. Tieni attivi gli aggiornamenti che ti servono, il resto resta in silenzio.",
    footnote: "Puoi cambiarle quando vuoi da Impostazioni › Notifiche.",
    done: "Fatto",
    close: "Chiudi",
  },
  automation: {
    menuLabel: "Automatizza",
    repeatDaily: "Ripeti ogni giorno",
    repeatMonday: "Ripeti ogni lunedì",
    onOrder: "Esegui quando arriva un ordine",
    soon: "Presto",
    fromChat: "Trasforma questa chat in automazione",
    dialogTitle: "Nuova automazione",
    dialogSubtitle: "L'agente ripete queste istruzioni da solo, anche quando non sei online.",
    name: "Nome",
    namePlaceholder: "es. Report vendite del lunedì",
    agent: "Agente",
    instructions: "Istruzioni",
    instructionsPlaceholder: "Cosa deve fare l'agente a ogni esecuzione…",
    instructionsFromChat: "Prese da questa chat: rileggile prima di salvare.",
    when: "Quando",
    hourly: "Ogni ora",
    daily: "Ogni giorno",
    weekdays: "Giorni lavorativi",
    weekly: "Una volta a settimana",
    time: "Orario",
    weekday: "Giorno",
    timezone: "Fuso orario",
    preview: "Prossime esecuzioni",
    previewEmpty: "Nessuna esecuzione in programma con queste impostazioni.",
    create: "Crea automazione",
    creating: "Creazione…",
    cancel: "Annulla",
    close: "Chiudi",
    created: "Automazione creata",
    createdHint: "La trovi in Automazioni: puoi metterla in pausa, modificarla o eseguirla subito.",
    openSchedules: "Apri automazioni",
    noAgents: "Per automatizzare serve almeno un agente attivo sul tuo account.",
    browseAgents: "Scegli un agente",
    loginRequired: "Accedi per creare automazioni.",
    login: "Accedi",
    errorTooFrequent: "La frequenza minima è una volta all'ora.",
    errorAgentNotOwned: "Questo agente non è attivo sul tuo account.",
    errorInstructions: "Scrivi cosa deve fare l'agente.",
    errorName: "Dai un nome all'automazione (massimo 120 caratteri).",
    errorLimit: "Hai raggiunto il numero massimo di automazioni.",
    errorGeneric: "Non è stato possibile creare l'automazione. Riprova.",
  },
  context: {
    usage: "Utilizzo pari a {percent}%",
    tokens: "{used} / {limit}",
    messages: "Messaggi",
    summary: "Riepilogo",
    system: "Prompt di sistema",
    tools: "Strumenti",
    free: "Spazio libero",
    autoAt: "Compattazione automatica all'{percent}%",
    compactNow: "Compatta ora",
    compacting: "Compattazione in corso…",
    compacted: "Conversazione compattata",
    compactedCount: "{count} messaggi riassunti",
    showSummary: "Mostra riepilogo",
    hideSummary: "Nascondi riepilogo",
    nothingToCompact: "La conversazione è ancora corta: niente da compattare.",
    failed: "Compattazione non riuscita: la conversazione resta intera.",
    estimate: "Stima: i token sono calcolati in modo approssimato.",
    indicator: "Contesto usato: {percent}%",
  },
  slash: {
    title: "Comandi",
    hint: "↑↓ per scegliere · Invio per eseguire · Esc per chiudere",
    names: {
      plan: "pianifica",
      agent: "agente",
      connect: "collega",
      brain: "brain",
      approvals: "approvazioni",
      compact: "compatta",
      stop: "stop",
    },
    descriptions: {
      plan: "Trasforma una richiesta in un'automazione ricorrente",
      agent: "Cambia l'agente di questa chat",
      connect: "Collega un'app ai tuoi agenti",
      brain: "Apri il contesto aziendale che gli agenti usano",
      approvals: "Vedi le azioni in attesa della tua conferma",
      compact: "Riassumi i messaggi più vecchi per liberare contesto",
      stop: "Ferma la risposta in corso",
    },
    args: { plan: "<cosa ripetere>", agent: "<nome>", connect: "<app>" },
    nothingToStop: "Nessuna risposta in corso da fermare.",
    stopped: "Risposta fermata.",
    agentNotFound: "Nessun agente con questo nome.",
    pickAgent: "Scegli l'agente",
    generalAssistant: "Cloudy",
    noMatches: "Nessun comando trovato",
  },
  sideChat: {
    reply: "Rispondi",
    askAside: "Chat secondaria",
    title: "Chat secondaria",
    subtitle: "Domande su questo passaggio. Non finiscono nella conversazione principale.",
    quoted: "Passaggio selezionato",
    placeholder: "Chiedi qualcosa su questo passaggio…",
    send: "Invia",
    stop: "Ferma",
    close: "Chiudi",
    insert: "Porta nella chat",
    error: "Risposta non disponibile, riprova.",
    you: "Tu",
    assistant: "AgentCloud",
  },
  browser: {
    open: "Browser",
    newTab: "Nuova scheda",
    closeTab: "Chiudi scheda",
    back: "Indietro",
    forward: "Avanti",
    reload: "Ricarica",
    address: "Cerca o scrivi un indirizzo",
    secure: "Connessione sicura",
    insecure: "Connessione non sicura",
    options: "Opzioni",
    clearData: "Cancella cookie e dati",
    fullscreen: "Schermo intero",
    exitFullscreen: "Esci da schermo intero",
    close: "Chiudi browser",
    resize: "Ridimensiona",
    agentActive: "Agente attivo",
    stop: "Ferma",
  },
  workspace: {
    open: "Spazio di lavoro",
    tabBrowser: "Browser",
    tabTerminal: "Terminale",
    tabSessions: "Sessioni",
    newTerminal: "Nuovo terminale",
    closeTerminal: "Chiudi terminale",
    ownerUser: "Tu",
    ownerAgent: "Agente",
    agentCommand: "L'agente sta eseguendo un comando",
    sessionsEmpty: "Nessun sotto-agente. L'agente li avvia per i compiti lunghi o paralleli.",
    sessionsActive: "{n} in esecuzione",
    stopAll: "Ferma tutti",
    back: "Indietro",
    running: "In esecuzione",
    waiting: "In attesa di approvazione",
    completed: "Completato",
    failed: "Non riuscito",
    stopped: "Fermato",
    approvalTitle: "Il sotto-agente chiede di eseguire",
    approve: "Approva",
    deny: "Rifiuta",
    messagePlaceholder: "Scrivi al sotto-agente…",
    send: "Invia",
    tokens: "token",
    seconds: "s",
    approvalHint: "Rispondi nella finestra di sistema aperta dall'app.",
  },
  voice: {
    listening: "In ascolto…",
    transcribing: "Trascrizione…",
    denied: "Consenti l'accesso al microfono per dettare.",
    noMic: "Nessun microfono trovato.",
    failed: "Trascrizione non riuscita. Riprova.",
    unavailable: "Dettatura non disponibile al momento.",
    signIn: "Accedi per usare la dettatura.",
  },
  askUser: {
    waiting: "Serve la tua risposta",
    title: "Qualche domanda per capire meglio",
    hint: "Scegli un'opzione o scrivi la tua risposta. Puoi anche rispondere nel messaggio.",
    multiHint: "Puoi sceglierne più di una",
    other: "Altro",
    otherPlaceholder: "Scrivi la tua risposta",
    submit: "Invia risposte",
    answered: "Risposte inviate",
    progress: "{done} di {total}",
  },
  plan: {
    title: "Piano",
    progress: "{done} di {total}",
    done: "fatto",
  },
  messageActions: {
    fork: "Biforca da qui",
    pin: "Fissa",
    unpin: "Non fissare più",
    readAloud: "Leggi ad alta voce",
    stopReading: "Ferma la lettura",
    pinned: "Fissati",
  },
  stats: {
    tokens: "{n} token",
    detail: "Token letti: {input} · scritti: {output}",
  },
  memory: {
    title: "Memoria",
    hint: "Le istruzioni che dai agli agenti restano qui e valgono per tutti. Quando ne scrivi una in chat, l'agente la riconosce e la salva da solo.",
    placeholder: "Scrivi un'istruzione, per esempio: rispondi sempre in modo breve",
    add: "Aggiungi",
    empty: "Ancora nessuna istruzione salvata.",
    remove: "Elimina",
    error: "Operazione non riuscita. Riprova.",
    secret: "Password, chiavi e numeri di carta non si salvano in memoria.",
    full: "Memoria piena: elimina un'istruzione per aggiungerne un'altra.",
  },
  queue: {
    waiting: "In coda: parte quando finisce questa risposta",
    merging: "Si aggiunge alla richiesta in corso",
  },
  env: {
    tabEnvironment: "Ambiente",
    tabOutputs: "Output",
    permissions: "Permessi",
    modeAsk: "Chiedi sempre",
    modeAutoEdits: "Approva modifiche",
    modeFullAuto: "Autonomo",
    modeAskHint: "Chiede prima di ogni modifica, comando o azione del browser.",
    modeAutoEditsHint: "Modifica i file da solo; chiede per comandi, siti nuovi e connettori.",
    modeFullAutoHint: "Fa da solo; le azioni critiche chiedono comunque.",
    rules: "Regole",
    rulesEmpty: "Nessuna regola.",
    allow: "Consenti sempre",
    deny: "Blocca sempre",
    ruleCommand: "Comando",
    ruleDomain: "Dominio",
    ruleWrite: "File",
    ruleMcp: "Connettore",
    rulePattern: "es. npm test",
    thisProject: "Questo progetto",
    everywhere: "Ovunque",
    add: "Aggiungi",
    remove: "Rimuovi",
    folder: "Cartella di lavoro",
    noFolder: "Collega una cartella dal menu + della chat (app desktop).",
    modeDirect: "Diretta",
    modeSandbox: "Sandbox (git worktree)",
    sandboxHint: "L'agente lavora su una copia: la cartella cambia solo quando applichi.",
    sandboxNeedsGit: "La sandbox richiede un repository git.",
    changes: "{n} modifiche in sandbox",
    noChanges: "Nessuna modifica in sandbox.",
    applyAll: "Applica tutto",
    discard: "Scarta",
    instructions: "Istruzioni di progetto: {file}",
    noInstructions: "Nessun AGENTS.md: aggiungilo nella cartella per dare regole all'agente.",
    envVars: "Variabili d'ambiente",
    envHint: "Cifrate sul computer e iniettate solo nei comandi: l'agente non vede i valori.",
    envName: "NOME",
    envValue: "valore",
    envEmpty: "Nessuna variabile.",
    envNoEncryption: "Cifratura non disponibile su questo sistema.",
    connectors: "Connettori",
    remote: "Servizi collegati",
    manage: "Gestisci collegamenti",
    connected: "Connesso",
    disconnected: "Disconnesso",
    error: "Errore",
    connecting: "Connessione…",
    localServers: "Server MCP locali (stdio)",
    localHint: "Programmi sul tuo computer, es. npx -y @modelcontextprotocol/server-filesystem .",
    serverName: "Nome",
    serverCommand: "Comando",
    addServer: "Aggiungi server",
    reconnect: "Riconnetti",
    tools: "{n} tool",
    desktopOnly: "Disponibile nell'app desktop.",
    noRemote: "Nessun servizio collegato.",
    outputsEmpty: "Qui compaiono i file scritti dall'agente e i report dei subagenti.",
    view: "Contenuto",
    diff: "Differenze",
    applyToFolder: "Applica alla cartella",
    copy: "Copia",
    copied: "Copiato",
    download: "Scarica",
    askEdit: "Chiedi modifica",
    selectHint: "Seleziona una parte del testo per chiedere una modifica mirata.",
    inSandbox: "in sandbox",
    firstVersion: "Prima versione: niente da confrontare.",
    report: "Report",
    approvalAllowOnce: "Consenti una volta",
    approvalAllowAlways: "Consenti sempre per questo progetto",
    approvalDeny: "Rifiuta",
    approvalFeedback: "Feedback per l'agente (facoltativo)",
    approvalRequestedBy: "Richiesto da {agent}",
    approvalMore: "altre {n} righe",
  },
};

const en: ChatToolsCopy = {
  launcher: {
    title: "Panels",
    changes: "Changes",
    browser: "Browser",
    files: "Files",
    terminal: "Terminal",
    sideChat: "Side chat",
    background: "Background tasks",
    desktopOnly: "Desktop app only",
    back: "All panels",
    fullscreen: "Full screen",
    exitFullscreen: "Exit full screen",
  },
  video: {
    loading: "Loading the video… {n}%",
    retry: "Retry",
    download: "Download",
    saveTo: "Save to {folder}",
    saved: "Saved to {folder}: {name}",
    saveFailed: "The video could not be saved to the folder. Check that it still exists and has free space.",
    keep: "Download or save it: a chat's files are deleted after 30 days without using it.",
    imageFailed: "The image could not be opened. If the chat was idle for a long time, ask the agent to make it again.",
    errors: {
      plan: "You need an active subscription to open videos.",
      limit: "You reached today's limit. Try again tomorrow.",
      busy: "The video service is busy. Try again in a few minutes.",
      gone: "This video is gone: the chat was idle for too long. Ask the agent to make it again.",
      failed: "The video could not be opened.",
    },
    uploading: "Uploading… {n}%",
    uploadFailed: "Upload failed",
    needsPlan: "You need an active subscription to use video and audio.",
    tooLarge: "{name} is larger than 200 MB.",
  },
  sandbox: {
    title: "Terminal",
    linux: "This chat's isolated Linux",
    placeholder: "Type a command…",
    run: "Run",
    stop: "Stop",
    you: "You",
    agent: "AI",
    exitCode: "exit {code}",
    running: "running",
    done: "done",
    failed: "error",
    interrupted: "interrupted: the machine stopped",
    killed: "stopped",
    background: "in background",
    hiddenLines: "{n} earlier lines hidden",
    stateRunning: "On",
    stateStopped: "Off",
    stateNone: "Not created yet",
    startHint: "It starts by itself on the first command, yours or the AI's.",
    emptyHint: "Ask the AI to run something, or type a command below.",
    upgradeTitle: "The terminal is included in paid plans",
    upgradeBody: "With a subscription the AI can run code, install packages and edit files in a machine isolated for this chat.",
    upgradeCta: "Choose a plan",
    disabled: "The terminal isn't available right now.",
    loginRequired: "Sign in to use the terminal.",
    busy: "The environment is busy, try again shortly.",
    limit: "You reached today's start limit. Try again tomorrow.",
    rate: "Too many commands at once: wait a few seconds.",
    error: "The command didn't start. Try again.",
    turnOff: "Turn off",
    expiresIn: "turns off in {min} min",
  },
  changes: {
    title: "Changes",
    empty: "No changes yet.",
    sandbox: "Sandbox",
    chatFiles: "Chat files",
    binary: "binary",
    loading: "Loading changes…",
    added: "added",
    modified: "modified",
    deleted: "deleted",
    renamed: "renamed",
    untracked: "new",
    stoppedHint: "The sandbox is off: changes show up when it starts again.",
    back: "Back to the list",
    error: "Couldn't read the changes.",
  },
  files: {
    title: "Files",
    empty: "Empty folder.",
    stopped: "The sandbox is off: files show up when it starts again.",
    truncated: "This file is long: only the first part is shown.",
    protected: "It may contain passwords or keys, so it doesn't open here.",
    tooLarge: "This file is too large to preview.",
    capped: "Only the first 500 items are shown.",
    binary: "Binary file: no preview.",
    outputs: "Chat outputs",
    loading: "Loading…",
    error: "Couldn't read the file.",
    back: "Back",
  },
  summary: {
    title: "Summary",
    context: "Context",
    environment: "Environment",
    background: "Background tasks",
    connectors: "Connectors",
    changes: "Changes",
    customize: "Customize",
    hide: "Hide",
    show: "Show",
    moveUp: "Move up",
    moveDown: "Move down",
    reset: "Reset order",
    dragHandle: "Drag to reorder",
    details: "Details",
    noBackground: "Nothing running.",
    openPanel: "Open panel",
    sandboxLabel: "Sandbox",
    desktopFolder: "Linked folder",
    noChanges: "No changes.",
    hiddenSections: "Hidden sections",
  },
  scheduled: {
    title: "Scheduled actions",
    subtitle: "Work your agents repeat on their own. Each run is a session you can replay step by step.",
    newAction: "New action",
    manage: "Manage",
    runNow: "Run now",
    runStarted: "Started: the session shows up here in a few seconds.",
    runFailed: "The action couldn't be started. Try again.",
    active: "Active",
    paused: "Paused",
    nextRun: "Next run",
    sessions: "Sessions",
    noSessions: "No sessions yet: the first one starts at the next run.",
    empty: "No scheduled actions",
    emptyHint: "Ask an agent to repeat a task every day or every week: each run becomes a session you can review.",
    loadError: "Scheduled actions couldn't be loaded.",
    retry: "Try again",
  },
  notifPrompt: {
    title: "Which notifications do you want?",
    subtitle: "Agents keep working when you're not in the chat. Keep the updates you need on, and the rest stays quiet.",
    footnote: "You can change them anytime in Settings › Notifications.",
    done: "Done",
    close: "Close",
  },
  automation: {
    menuLabel: "Automate",
    repeatDaily: "Repeat every day",
    repeatMonday: "Repeat every Monday",
    onOrder: "Run when an order comes in",
    soon: "Soon",
    fromChat: "Turn this chat into an automation",
    dialogTitle: "New automation",
    dialogSubtitle: "The agent repeats these instructions on its own, even when you're offline.",
    name: "Name",
    namePlaceholder: "e.g. Monday sales report",
    agent: "Agent",
    instructions: "Instructions",
    instructionsPlaceholder: "What the agent should do on every run…",
    instructionsFromChat: "Taken from this chat: review them before saving.",
    when: "When",
    hourly: "Every hour",
    daily: "Every day",
    weekdays: "Weekdays",
    weekly: "Once a week",
    time: "Time",
    weekday: "Day",
    timezone: "Time zone",
    preview: "Next runs",
    previewEmpty: "No runs scheduled with these settings.",
    create: "Create automation",
    creating: "Creating…",
    cancel: "Cancel",
    close: "Close",
    created: "Automation created",
    createdHint: "You'll find it in Automations: pause it, edit it or run it now.",
    openSchedules: "Open automations",
    noAgents: "To automate you need at least one active agent on your account.",
    browseAgents: "Choose an agent",
    loginRequired: "Sign in to create automations.",
    login: "Sign in",
    errorTooFrequent: "The minimum frequency is once an hour.",
    errorAgentNotOwned: "This agent isn't active on your account.",
    errorInstructions: "Write what the agent should do.",
    errorName: "Give the automation a name (up to 120 characters).",
    errorLimit: "You've reached the maximum number of automations.",
    errorGeneric: "The automation couldn't be created. Please try again.",
  },
  context: {
    usage: "{percent}% used",
    tokens: "{used} / {limit}",
    messages: "Messages",
    summary: "Summary",
    system: "System prompt",
    tools: "Tools",
    free: "Free space",
    autoAt: "Auto-compact at {percent}%",
    compactNow: "Compact now",
    compacting: "Compacting…",
    compacted: "Conversation compacted",
    compactedCount: "{count} messages summarized",
    showSummary: "Show summary",
    hideSummary: "Hide summary",
    nothingToCompact: "This conversation is still short: nothing to compact.",
    failed: "Couldn't compact: the conversation stays as it is.",
    estimate: "Estimate: token counts are approximate.",
    indicator: "Context used: {percent}%",
  },
  slash: {
    title: "Commands",
    hint: "↑↓ to choose · Enter to run · Esc to close",
    names: {
      plan: "schedule",
      agent: "agent",
      connect: "connect",
      brain: "brain",
      approvals: "approvals",
      compact: "compact",
      stop: "stop",
    },
    descriptions: {
      plan: "Turn a request into a recurring automation",
      agent: "Switch the agent for this chat",
      connect: "Connect an app to your agents",
      brain: "Open the business context your agents use",
      approvals: "See actions waiting for your confirmation",
      compact: "Summarize older messages to free up context",
      stop: "Stop the current reply",
    },
    args: { plan: "<what to repeat>", agent: "<name>", connect: "<app>" },
    nothingToStop: "There's no reply in progress to stop.",
    stopped: "Reply stopped.",
    agentNotFound: "No agent with that name.",
    pickAgent: "Choose the agent",
    generalAssistant: "Cloudy",
    noMatches: "No commands found",
  },
  sideChat: {
    reply: "Reply",
    askAside: "Side chat",
    title: "Side chat",
    subtitle: "Questions about this passage. They stay out of the main conversation.",
    quoted: "Selected passage",
    placeholder: "Ask something about this passage…",
    send: "Send",
    stop: "Stop",
    close: "Close",
    insert: "Bring into chat",
    error: "Reply unavailable, please try again.",
    you: "You",
    assistant: "AgentCloud",
  },
  browser: {
    open: "Browser",
    newTab: "New tab",
    closeTab: "Close tab",
    back: "Back",
    forward: "Forward",
    reload: "Reload",
    address: "Search or type an address",
    secure: "Secure connection",
    insecure: "Not secure",
    options: "Options",
    clearData: "Clear cookies and data",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit fullscreen",
    close: "Close browser",
    resize: "Resize",
    agentActive: "Agent active",
    stop: "Stop",
  },
  workspace: {
    open: "Workspace",
    tabBrowser: "Browser",
    tabTerminal: "Terminal",
    tabSessions: "Sessions",
    newTerminal: "New terminal",
    closeTerminal: "Close terminal",
    ownerUser: "You",
    ownerAgent: "Agent",
    agentCommand: "The agent is running a command",
    sessionsEmpty: "No sub-agents yet. The agent starts them for long or parallel tasks.",
    sessionsActive: "{n} running",
    stopAll: "Stop all",
    back: "Back",
    running: "Running",
    waiting: "Waiting for approval",
    completed: "Completed",
    failed: "Failed",
    stopped: "Stopped",
    approvalTitle: "The sub-agent wants to run",
    approve: "Approve",
    deny: "Deny",
    messagePlaceholder: "Message the sub-agent…",
    send: "Send",
    tokens: "tokens",
    seconds: "s",
    approvalHint: "Answer in the system window the app opened.",
  },
  voice: {
    listening: "Listening…",
    transcribing: "Transcribing…",
    denied: "Allow microphone access to dictate.",
    noMic: "No microphone found.",
    failed: "Transcription failed. Try again.",
    unavailable: "Dictation is unavailable right now.",
    signIn: "Sign in to use dictation.",
  },
  askUser: {
    waiting: "Your answer is needed",
    title: "A few questions to get this right",
    hint: "Pick an option or write your own answer. You can also reply in the message box.",
    multiHint: "You can pick more than one",
    other: "Other",
    otherPlaceholder: "Write your answer",
    submit: "Send answers",
    answered: "Answers sent",
    progress: "{done} of {total}",
  },
  plan: {
    title: "Plan",
    progress: "{done} of {total}",
    done: "done",
  },
  messageActions: {
    fork: "Fork from here",
    pin: "Pin",
    unpin: "Unpin",
    readAloud: "Read aloud",
    stopReading: "Stop reading",
    pinned: "Pinned",
  },
  stats: {
    tokens: "{n} tokens",
    detail: "Tokens read: {input} · written: {output}",
  },
  memory: {
    title: "Memory",
    hint: "The instructions you give your agents stay here and apply to all of them. When you write one in chat, the agent recognizes it and saves it by itself.",
    placeholder: "Write an instruction, for example: always keep replies short",
    add: "Add",
    empty: "No saved instructions yet.",
    remove: "Delete",
    error: "That didn't work. Try again.",
    secret: "Passwords, keys and card numbers are never saved in memory.",
    full: "Memory is full: delete an instruction to add another.",
  },
  queue: {
    waiting: "Queued: sent when this reply is finished",
    merging: "Being added to the current request",
  },
  env: {
    tabEnvironment: "Environment",
    tabOutputs: "Outputs",
    permissions: "Permissions",
    modeAsk: "Ask every time",
    modeAutoEdits: "Auto-accept edits",
    modeFullAuto: "Full auto",
    modeAskHint: "Asks before every edit, command or browser action.",
    modeAutoEditsHint: "Edits files on its own; asks for commands, new sites and connectors.",
    modeFullAutoHint: "Works on its own; critical actions still ask.",
    rules: "Rules",
    rulesEmpty: "No rules.",
    allow: "Always allow",
    deny: "Always block",
    ruleCommand: "Command",
    ruleDomain: "Domain",
    ruleWrite: "File",
    ruleMcp: "Connector",
    rulePattern: "e.g. npm test",
    thisProject: "This project",
    everywhere: "Everywhere",
    add: "Add",
    remove: "Remove",
    folder: "Working folder",
    noFolder: "Link a folder from the chat's + menu (desktop app).",
    modeDirect: "Direct",
    modeSandbox: "Sandbox (git worktree)",
    sandboxHint: "The agent works on a copy: the folder changes only when you apply.",
    sandboxNeedsGit: "Sandbox mode needs a git repository.",
    changes: "{n} changes in the sandbox",
    noChanges: "No changes in the sandbox.",
    applyAll: "Apply all",
    discard: "Discard",
    instructions: "Project instructions: {file}",
    noInstructions: "No AGENTS.md: add one to the folder to give the agent rules.",
    envVars: "Environment variables",
    envHint: "Encrypted on this computer and injected only into commands: the agent never sees the values.",
    envName: "NAME",
    envValue: "value",
    envEmpty: "No variables.",
    envNoEncryption: "Encryption is not available on this system.",
    connectors: "Connectors",
    remote: "Connected services",
    manage: "Manage connections",
    connected: "Connected",
    disconnected: "Disconnected",
    error: "Error",
    connecting: "Connecting…",
    localServers: "Local MCP servers (stdio)",
    localHint: "Programs on your computer, e.g. npx -y @modelcontextprotocol/server-filesystem .",
    serverName: "Name",
    serverCommand: "Command",
    addServer: "Add server",
    reconnect: "Reconnect",
    tools: "{n} tools",
    desktopOnly: "Available in the desktop app.",
    noRemote: "No connected services.",
    outputsEmpty: "Files the agent writes and sub-agent reports show up here.",
    view: "Content",
    diff: "Changes",
    applyToFolder: "Apply to folder",
    copy: "Copy",
    copied: "Copied",
    download: "Download",
    askEdit: "Ask for a change",
    selectHint: "Select part of the text to ask for a targeted change.",
    inSandbox: "in sandbox",
    firstVersion: "First version: nothing to compare.",
    report: "Report",
    approvalAllowOnce: "Allow once",
    approvalAllowAlways: "Always allow for this project",
    approvalDeny: "Deny",
    approvalFeedback: "Feedback for the agent (optional)",
    approvalRequestedBy: "Requested by {agent}",
    approvalMore: "{n} more lines",
  },
};

const es: ChatToolsCopy = {
  launcher: {
    title: "Paneles",
    changes: "Cambios",
    browser: "Navegador",
    files: "Archivos",
    terminal: "Terminal",
    sideChat: "Chat lateral",
    background: "Tareas en segundo plano",
    desktopOnly: "Solo app de escritorio",
    back: "Todos los paneles",
    fullscreen: "Pantalla completa",
    exitFullscreen: "Salir de pantalla completa",
  },
  video: {
    loading: "Cargando el vídeo… {n}%",
    retry: "Reintentar",
    download: "Descargar",
    saveTo: "Guardar en {folder}",
    saved: "Guardado en {folder}: {name}",
    saveFailed: "No se ha podido guardar el vídeo en la carpeta. Comprueba que siga existiendo y que haya espacio.",
    keep: "Descárgalo o guárdalo: los archivos de un chat se eliminan tras 30 días sin usarlo.",
    imageFailed: "No se pudo abrir la imagen. Si el chat ha estado mucho tiempo inactivo, pide al agente que la haga de nuevo.",
    errors: {
      plan: "Necesitas una suscripción activa para abrir vídeos.",
      limit: "Has alcanzado el límite de hoy. Vuelve a intentarlo mañana.",
      busy: "El servicio de vídeo está ocupado. Inténtalo en unos minutos.",
      gone: "Este vídeo ya no existe: el chat ha estado parado demasiado tiempo. Pide al agente que lo rehaga.",
      failed: "No se ha podido abrir el vídeo.",
    },
    uploading: "Subiendo… {n}%",
    uploadFailed: "Error al subir",
    needsPlan: "Necesitas una suscripción activa para usar vídeo y audio.",
    tooLarge: "{name} supera los 200 MB.",
  },
  sandbox: {
    title: "Terminal",
    linux: "Linux aislado de este chat",
    placeholder: "Escribe un comando…",
    run: "Ejecutar",
    stop: "Detener",
    you: "Tú",
    agent: "IA",
    exitCode: "salida {code}",
    running: "en curso",
    done: "completado",
    failed: "error",
    interrupted: "interrumpido: la máquina se apagó",
    killed: "detenido",
    background: "en segundo plano",
    hiddenLines: "{n} líneas anteriores ocultas",
    stateRunning: "Encendida",
    stateStopped: "Apagada",
    stateNone: "Aún no creada",
    startHint: "Se enciende sola con el primer comando, tuyo o de la IA.",
    emptyHint: "Pide a la IA que ejecute algo o escribe un comando abajo.",
    upgradeTitle: "El terminal está incluido en los planes de pago",
    upgradeBody: "Con una suscripción la IA puede ejecutar código, instalar paquetes y editar archivos en una máquina aislada solo para este chat.",
    upgradeCta: "Elegir un plan",
    disabled: "El terminal no está disponible ahora.",
    loginRequired: "Inicia sesión para usar el terminal.",
    busy: "Entorno ocupado, inténtalo en un momento.",
    limit: "Has alcanzado el límite diario de encendidos. Vuelve mañana.",
    rate: "Demasiados comandos seguidos: espera unos segundos.",
    error: "El comando no se inició. Inténtalo de nuevo.",
    turnOff: "Apagar",
    expiresIn: "se apaga en {min} min",
  },
  changes: {
    title: "Cambios",
    empty: "Aún no hay cambios.",
    sandbox: "Sandbox",
    chatFiles: "Archivos del chat",
    binary: "binario",
    loading: "Cargando cambios…",
    added: "añadido",
    modified: "modificado",
    deleted: "eliminado",
    renamed: "renombrado",
    untracked: "nuevo",
    stoppedHint: "El sandbox está apagado: los cambios aparecen cuando se enciende.",
    back: "Volver a la lista",
    error: "No se pudieron leer los cambios.",
  },
  files: {
    title: "Archivos",
    empty: "Carpeta vacía.",
    stopped: "El sandbox está apagado: los archivos aparecen cuando se enciende.",
    truncated: "El archivo es largo: solo se muestra la primera parte.",
    protected: "Puede contener contraseñas o claves: no se abre aquí.",
    tooLarge: "Archivo demasiado grande para la vista previa.",
    capped: "Solo se muestran los primeros 500 elementos.",
    binary: "Archivo binario: sin vista previa.",
    outputs: "Resultados del chat",
    loading: "Cargando…",
    error: "No se pudo leer el archivo.",
    back: "Atrás",
  },
  summary: {
    title: "Resumen",
    context: "Contexto",
    environment: "Entorno",
    background: "Tareas en segundo plano",
    connectors: "Conectores",
    changes: "Cambios",
    customize: "Personalizar",
    hide: "Ocultar",
    show: "Mostrar",
    moveUp: "Subir",
    moveDown: "Bajar",
    reset: "Restablecer orden",
    dragHandle: "Arrastra para reordenar",
    details: "Detalles",
    noBackground: "Nada en curso.",
    openPanel: "Abrir panel",
    sandboxLabel: "Sandbox",
    desktopFolder: "Carpeta vinculada",
    noChanges: "Sin cambios.",
    hiddenSections: "Secciones ocultas",
  },
  scheduled: {
    title: "Acciones programadas",
    subtitle: "Tareas que los agentes repiten solos. Cada ejecución es una sesión que puedes revisar paso a paso.",
    newAction: "Nueva acción",
    manage: "Gestionar",
    runNow: "Ejecutar ahora",
    runStarted: "Iniciada: la sesión aparece aquí en unos segundos.",
    runFailed: "No se pudo iniciar la acción. Inténtalo de nuevo.",
    active: "Activa",
    paused: "En pausa",
    nextRun: "Próxima ejecución",
    sessions: "Sesiones",
    noSessions: "Aún no hay sesiones: la primera empieza en la próxima ejecución.",
    empty: "No hay acciones programadas",
    emptyHint: "Pide a un agente que repita una tarea cada día o cada semana: cada ejecución se convierte en una sesión que puedes revisar.",
    loadError: "No se pudieron cargar las acciones programadas.",
    retry: "Reintentar",
  },
  notifPrompt: {
    title: "¿Qué notificaciones quieres recibir?",
    subtitle: "Los agentes siguen trabajando cuando no estás en el chat. Deja activas las novedades que necesitas; el resto queda en silencio.",
    footnote: "Puedes cambiarlas cuando quieras en Ajustes › Notificaciones.",
    done: "Hecho",
    close: "Cerrar",
  },
  automation: {
    menuLabel: "Automatizar",
    repeatDaily: "Repetir cada día",
    repeatMonday: "Repetir cada lunes",
    onOrder: "Ejecutar cuando llega un pedido",
    soon: "Pronto",
    fromChat: "Convertir este chat en automatización",
    dialogTitle: "Nueva automatización",
    dialogSubtitle: "El agente repite estas instrucciones solo, incluso cuando no estás conectado.",
    name: "Nombre",
    namePlaceholder: "p. ej. Informe de ventas del lunes",
    agent: "Agente",
    instructions: "Instrucciones",
    instructionsPlaceholder: "Qué debe hacer el agente en cada ejecución…",
    instructionsFromChat: "Tomadas de este chat: revísalas antes de guardar.",
    when: "Cuándo",
    hourly: "Cada hora",
    daily: "Cada día",
    weekdays: "Días laborables",
    weekly: "Una vez por semana",
    time: "Hora",
    weekday: "Día",
    timezone: "Zona horaria",
    preview: "Próximas ejecuciones",
    previewEmpty: "No hay ejecuciones programadas con estos ajustes.",
    create: "Crear automatización",
    creating: "Creando…",
    cancel: "Cancelar",
    close: "Cerrar",
    created: "Automatización creada",
    createdHint: "La encontrarás en Automatizaciones: puedes pausarla, editarla o ejecutarla ahora.",
    openSchedules: "Abrir automatizaciones",
    noAgents: "Para automatizar necesitas al menos un agente activo en tu cuenta.",
    browseAgents: "Elegir un agente",
    loginRequired: "Inicia sesión para crear automatizaciones.",
    login: "Iniciar sesión",
    errorTooFrequent: "La frecuencia mínima es una vez por hora.",
    errorAgentNotOwned: "Este agente no está activo en tu cuenta.",
    errorInstructions: "Escribe qué debe hacer el agente.",
    errorName: "Pon un nombre a la automatización (máximo 120 caracteres).",
    errorLimit: "Has alcanzado el número máximo de automatizaciones.",
    errorGeneric: "No se pudo crear la automatización. Inténtalo de nuevo.",
  },
  context: {
    usage: "Uso del {percent}%",
    tokens: "{used} / {limit}",
    messages: "Mensajes",
    summary: "Resumen",
    system: "Prompt del sistema",
    tools: "Herramientas",
    free: "Espacio libre",
    autoAt: "Compactación automática al {percent}%",
    compactNow: "Compactar ahora",
    compacting: "Compactando…",
    compacted: "Conversación compactada",
    compactedCount: "{count} mensajes resumidos",
    showSummary: "Mostrar resumen",
    hideSummary: "Ocultar resumen",
    nothingToCompact: "La conversación aún es corta: no hay nada que compactar.",
    failed: "No se pudo compactar: la conversación queda completa.",
    estimate: "Estimación: los tokens se calculan de forma aproximada.",
    indicator: "Contexto usado: {percent}%",
  },
  slash: {
    title: "Comandos",
    hint: "↑↓ para elegir · Intro para ejecutar · Esc para cerrar",
    names: {
      plan: "programar",
      agent: "agente",
      connect: "conectar",
      brain: "brain",
      approvals: "aprobaciones",
      compact: "compactar",
      stop: "stop",
    },
    descriptions: {
      plan: "Convierte una petición en una automatización recurrente",
      agent: "Cambia el agente de este chat",
      connect: "Conecta una app a tus agentes",
      brain: "Abre el contexto de empresa que usan los agentes",
      approvals: "Ve las acciones que esperan tu confirmación",
      compact: "Resume los mensajes más antiguos para liberar contexto",
      stop: "Detiene la respuesta en curso",
    },
    args: { plan: "<qué repetir>", agent: "<nombre>", connect: "<app>" },
    nothingToStop: "No hay ninguna respuesta en curso.",
    stopped: "Respuesta detenida.",
    agentNotFound: "Ningún agente con ese nombre.",
    pickAgent: "Elige el agente",
    generalAssistant: "Cloudy",
    noMatches: "No se encontraron comandos",
  },
  sideChat: {
    reply: "Responder",
    askAside: "Chat secundario",
    title: "Chat secundario",
    subtitle: "Preguntas sobre este fragmento. No entran en la conversación principal.",
    quoted: "Fragmento seleccionado",
    placeholder: "Pregunta algo sobre este fragmento…",
    send: "Enviar",
    stop: "Detener",
    close: "Cerrar",
    insert: "Llevar al chat",
    error: "Respuesta no disponible, inténtalo de nuevo.",
    you: "Tú",
    assistant: "AgentCloud",
  },
  browser: {
    open: "Navegador",
    newTab: "Nueva pestaña",
    closeTab: "Cerrar pestaña",
    back: "Atrás",
    forward: "Adelante",
    reload: "Recargar",
    address: "Busca o escribe una dirección",
    secure: "Conexión segura",
    insecure: "No seguro",
    options: "Opciones",
    clearData: "Borrar cookies y datos",
    fullscreen: "Pantalla completa",
    exitFullscreen: "Salir de pantalla completa",
    close: "Cerrar navegador",
    resize: "Redimensionar",
    agentActive: "Agente activo",
    stop: "Detener",
  },
  workspace: {
    open: "Espacio de trabajo",
    tabBrowser: "Navegador",
    tabTerminal: "Terminal",
    tabSessions: "Sesiones",
    newTerminal: "Nueva terminal",
    closeTerminal: "Cerrar terminal",
    ownerUser: "Tú",
    ownerAgent: "Agente",
    agentCommand: "El agente está ejecutando un comando",
    sessionsEmpty: "Aún no hay subagentes. El agente los inicia para tareas largas o paralelas.",
    sessionsActive: "{n} en ejecución",
    stopAll: "Detener todos",
    back: "Atrás",
    running: "En ejecución",
    waiting: "Esperando aprobación",
    completed: "Completado",
    failed: "Fallido",
    stopped: "Detenido",
    approvalTitle: "El subagente quiere ejecutar",
    approve: "Aprobar",
    deny: "Rechazar",
    messagePlaceholder: "Escribe al subagente…",
    send: "Enviar",
    tokens: "tokens",
    seconds: "s",
    approvalHint: "Responde en la ventana del sistema que abrió la app.",
  },
  voice: {
    listening: "Escuchando…",
    transcribing: "Transcribiendo…",
    denied: "Permite el acceso al micrófono para dictar.",
    noMic: "No se encontró ningún micrófono.",
    failed: "No se pudo transcribir. Inténtalo de nuevo.",
    unavailable: "El dictado no está disponible ahora.",
    signIn: "Inicia sesión para usar el dictado.",
  },
  askUser: {
    waiting: "Se necesita tu respuesta",
    title: "Algunas preguntas para entenderte mejor",
    hint: "Elige una opción o escribe tu respuesta. También puedes responder en el mensaje.",
    multiHint: "Puedes elegir más de una",
    other: "Otro",
    otherPlaceholder: "Escribe tu respuesta",
    submit: "Enviar respuestas",
    answered: "Respuestas enviadas",
    progress: "{done} de {total}",
  },
  plan: {
    title: "Plan",
    progress: "{done} de {total}",
    done: "hecho",
  },
  messageActions: {
    fork: "Bifurcar desde aquí",
    pin: "Fijar",
    unpin: "Dejar de fijar",
    readAloud: "Leer en voz alta",
    stopReading: "Detener la lectura",
    pinned: "Fijados",
  },
  stats: {
    tokens: "{n} tokens",
    detail: "Tokens leídos: {input} · escritos: {output}",
  },
  memory: {
    title: "Memoria",
    hint: "Las instrucciones que das a tus agentes se guardan aquí y valen para todos. Cuando escribes una en el chat, el agente la reconoce y la guarda solo.",
    placeholder: "Escribe una instrucción, por ejemplo: responde siempre de forma breve",
    add: "Añadir",
    empty: "Aún no hay instrucciones guardadas.",
    remove: "Eliminar",
    error: "No se ha podido completar. Inténtalo de nuevo.",
    secret: "Las contraseñas, claves y números de tarjeta no se guardan en la memoria.",
    full: "Memoria llena: elimina una instrucción para añadir otra.",
  },
  queue: {
    waiting: "En cola: se envía cuando termine esta respuesta",
    merging: "Se añade a la solicitud en curso",
  },
  env: {
    tabEnvironment: "Entorno",
    tabOutputs: "Resultados",
    permissions: "Permisos",
    modeAsk: "Preguntar siempre",
    modeAutoEdits: "Aceptar ediciones",
    modeFullAuto: "Autónomo",
    modeAskHint: "Pregunta antes de cada edición, comando o acción del navegador.",
    modeAutoEditsHint: "Edita archivos solo; pregunta por comandos, sitios nuevos y conectores.",
    modeFullAutoHint: "Trabaja solo; las acciones críticas siguen preguntando.",
    rules: "Reglas",
    rulesEmpty: "Sin reglas.",
    allow: "Permitir siempre",
    deny: "Bloquear siempre",
    ruleCommand: "Comando",
    ruleDomain: "Dominio",
    ruleWrite: "Archivo",
    ruleMcp: "Conector",
    rulePattern: "p. ej. npm test",
    thisProject: "Este proyecto",
    everywhere: "En todas partes",
    add: "Añadir",
    remove: "Quitar",
    folder: "Carpeta de trabajo",
    noFolder: "Vincula una carpeta desde el menú + del chat (app de escritorio).",
    modeDirect: "Directa",
    modeSandbox: "Sandbox (git worktree)",
    sandboxHint: "El agente trabaja en una copia: la carpeta cambia solo cuando aplicas.",
    sandboxNeedsGit: "El sandbox necesita un repositorio git.",
    changes: "{n} cambios en el sandbox",
    noChanges: "Sin cambios en el sandbox.",
    applyAll: "Aplicar todo",
    discard: "Descartar",
    instructions: "Instrucciones del proyecto: {file}",
    noInstructions: "Sin AGENTS.md: añádelo a la carpeta para dar reglas al agente.",
    envVars: "Variables de entorno",
    envHint: "Cifradas en este equipo e inyectadas solo en los comandos: el agente no ve los valores.",
    envName: "NOMBRE",
    envValue: "valor",
    envEmpty: "Sin variables.",
    envNoEncryption: "El cifrado no está disponible en este sistema.",
    connectors: "Conectores",
    remote: "Servicios conectados",
    manage: "Gestionar conexiones",
    connected: "Conectado",
    disconnected: "Desconectado",
    error: "Error",
    connecting: "Conectando…",
    localServers: "Servidores MCP locales (stdio)",
    localHint: "Programas en tu equipo, p. ej. npx -y @modelcontextprotocol/server-filesystem .",
    serverName: "Nombre",
    serverCommand: "Comando",
    addServer: "Añadir servidor",
    reconnect: "Reconectar",
    tools: "{n} herramientas",
    desktopOnly: "Disponible en la app de escritorio.",
    noRemote: "Sin servicios conectados.",
    outputsEmpty: "Aquí aparecen los archivos que escribe el agente y los informes de los subagentes.",
    view: "Contenido",
    diff: "Cambios",
    applyToFolder: "Aplicar a la carpeta",
    copy: "Copiar",
    copied: "Copiado",
    download: "Descargar",
    askEdit: "Pedir un cambio",
    selectHint: "Selecciona parte del texto para pedir un cambio concreto.",
    inSandbox: "en sandbox",
    firstVersion: "Primera versión: nada que comparar.",
    report: "Informe",
    approvalAllowOnce: "Permitir una vez",
    approvalAllowAlways: "Permitir siempre en este proyecto",
    approvalDeny: "Rechazar",
    approvalFeedback: "Comentario para el agente (opcional)",
    approvalRequestedBy: "Lo pide {agent}",
    approvalMore: "{n} líneas más",
  },
};

const de: ChatToolsCopy = {
  launcher: {
    title: "Bereiche",
    changes: "Änderungen",
    browser: "Browser",
    files: "Dateien",
    terminal: "Terminal",
    sideChat: "Seitenchat",
    background: "Hintergrundaufgaben",
    desktopOnly: "Nur Desktop-App",
    back: "Alle Bereiche",
    fullscreen: "Vollbild",
    exitFullscreen: "Vollbild beenden",
  },
  video: {
    loading: "Video wird geladen… {n}%",
    retry: "Erneut versuchen",
    download: "Herunterladen",
    saveTo: "In {folder} speichern",
    saved: "In {folder} gespeichert: {name}",
    saveFailed: "Das Video konnte nicht im Ordner gespeichert werden. Prüfe, ob er noch existiert und genug Platz hat.",
    keep: "Lade es herunter oder speichere es: Dateien eines Chats werden nach 30 Tagen ohne Nutzung gelöscht.",
    imageFailed: "Das Bild konnte nicht geöffnet werden. Wenn der Chat lange ungenutzt war, bitte den Agenten, es neu zu erstellen.",
    errors: {
      plan: "Zum Öffnen von Videos brauchst du ein aktives Abo.",
      limit: "Du hast das heutige Limit erreicht. Versuche es morgen wieder.",
      busy: "Der Videodienst ist ausgelastet. Versuche es in ein paar Minuten erneut.",
      gone: "Dieses Video gibt es nicht mehr: Der Chat war zu lange inaktiv. Bitte den Agenten, es neu zu erstellen.",
      failed: "Das Video konnte nicht geöffnet werden.",
    },
    uploading: "Wird hochgeladen… {n}%",
    uploadFailed: "Hochladen fehlgeschlagen",
    needsPlan: "Für Video und Audio brauchst du ein aktives Abo.",
    tooLarge: "{name} ist größer als 200 MB.",
  },
  sandbox: {
    title: "Terminal",
    linux: "Isoliertes Linux dieses Chats",
    placeholder: "Befehl eingeben…",
    run: "Ausführen",
    stop: "Stopp",
    you: "Du",
    agent: "KI",
    exitCode: "Exit {code}",
    running: "läuft",
    done: "fertig",
    failed: "Fehler",
    interrupted: "unterbrochen: die Maschine wurde gestoppt",
    killed: "gestoppt",
    background: "im Hintergrund",
    hiddenLines: "{n} frühere Zeilen ausgeblendet",
    stateRunning: "An",
    stateStopped: "Aus",
    stateNone: "Noch nicht erstellt",
    startHint: "Startet von selbst beim ersten Befehl, deinem oder dem der KI.",
    emptyHint: "Bitte die KI, etwas auszuführen, oder gib unten einen Befehl ein.",
    upgradeTitle: "Das Terminal ist in den kostenpflichtigen Plänen enthalten",
    upgradeBody: "Mit einem Abo kann die KI Code ausführen, Pakete installieren und Dateien bearbeiten – in einer Maschine nur für diesen Chat.",
    upgradeCta: "Plan wählen",
    disabled: "Das Terminal ist gerade nicht verfügbar.",
    loginRequired: "Melde dich an, um das Terminal zu nutzen.",
    busy: "Die Umgebung ist ausgelastet, versuch es gleich noch einmal.",
    limit: "Tageslimit für Starts erreicht. Versuch es morgen wieder.",
    rate: "Zu viele Befehle auf einmal: warte ein paar Sekunden.",
    error: "Der Befehl wurde nicht gestartet. Versuch es noch einmal.",
    turnOff: "Ausschalten",
    expiresIn: "schaltet sich in {min} Min. ab",
  },
  changes: {
    title: "Änderungen",
    empty: "Noch keine Änderungen.",
    sandbox: "Sandbox",
    chatFiles: "Dateien des Chats",
    binary: "binär",
    loading: "Änderungen werden geladen…",
    added: "hinzugefügt",
    modified: "geändert",
    deleted: "gelöscht",
    renamed: "umbenannt",
    untracked: "neu",
    stoppedHint: "Die Sandbox ist aus: Änderungen erscheinen, sobald sie wieder läuft.",
    back: "Zurück zur Liste",
    error: "Änderungen konnten nicht gelesen werden.",
  },
  files: {
    title: "Dateien",
    empty: "Leerer Ordner.",
    stopped: "Die Sandbox ist aus: Dateien erscheinen, sobald sie wieder läuft.",
    truncated: "Die Datei ist lang: Hier steht nur der erste Teil.",
    protected: "Sie kann Passwörter oder Schlüssel enthalten und wird hier nicht geöffnet.",
    tooLarge: "Die Datei ist zu groß für die Vorschau.",
    capped: "Nur die ersten 500 Einträge werden angezeigt.",
    binary: "Binärdatei: keine Vorschau.",
    outputs: "Ergebnisse des Chats",
    loading: "Wird geladen…",
    error: "Datei konnte nicht gelesen werden.",
    back: "Zurück",
  },
  summary: {
    title: "Übersicht",
    context: "Kontext",
    environment: "Umgebung",
    background: "Hintergrundaufgaben",
    connectors: "Konnektoren",
    changes: "Änderungen",
    customize: "Anpassen",
    hide: "Ausblenden",
    show: "Einblenden",
    moveUp: "Nach oben",
    moveDown: "Nach unten",
    reset: "Reihenfolge zurücksetzen",
    dragHandle: "Zum Sortieren ziehen",
    details: "Details",
    noBackground: "Nichts läuft.",
    openPanel: "Bereich öffnen",
    sandboxLabel: "Sandbox",
    desktopFolder: "Verknüpfter Ordner",
    noChanges: "Keine Änderungen.",
    hiddenSections: "Ausgeblendete Bereiche",
  },
  scheduled: {
    title: "Geplante Aktionen",
    subtitle: "Aufgaben, die deine Agenten selbst wiederholen. Jede Ausführung ist eine Sitzung, die du Schritt für Schritt nachverfolgen kannst.",
    newAction: "Neue Aktion",
    manage: "Verwalten",
    runNow: "Jetzt ausführen",
    runStarted: "Gestartet: Die Sitzung erscheint in wenigen Sekunden hier.",
    runFailed: "Die Aktion konnte nicht gestartet werden. Versuche es erneut.",
    active: "Aktiv",
    paused: "Pausiert",
    nextRun: "Nächste Ausführung",
    sessions: "Sitzungen",
    noSessions: "Noch keine Sitzungen: Die erste startet bei der nächsten Ausführung.",
    empty: "Keine geplanten Aktionen",
    emptyHint: "Bitte einen Agenten, eine Aufgabe täglich oder wöchentlich zu wiederholen: Jede Ausführung wird zu einer Sitzung, die du ansehen kannst.",
    loadError: "Die geplanten Aktionen konnten nicht geladen werden.",
    retry: "Erneut versuchen",
  },
  notifPrompt: {
    title: "Welche Benachrichtigungen möchtest du erhalten?",
    subtitle: "Agenten arbeiten weiter, auch wenn du nicht im Chat bist. Lass die Updates an, die du brauchst – der Rest bleibt still.",
    footnote: "Du kannst sie jederzeit unter Einstellungen › Benachrichtigungen ändern.",
    done: "Fertig",
    close: "Schließen",
  },
  automation: {
    menuLabel: "Automatisieren",
    repeatDaily: "Jeden Tag wiederholen",
    repeatMonday: "Jeden Montag wiederholen",
    onOrder: "Ausführen, wenn eine Bestellung eingeht",
    soon: "Bald",
    fromChat: "Diesen Chat in eine Automatisierung verwandeln",
    dialogTitle: "Neue Automatisierung",
    dialogSubtitle: "Der Agent wiederholt diese Anweisungen selbstständig, auch wenn du offline bist.",
    name: "Name",
    namePlaceholder: "z. B. Umsatzbericht am Montag",
    agent: "Agent",
    instructions: "Anweisungen",
    instructionsPlaceholder: "Was der Agent bei jeder Ausführung tun soll…",
    instructionsFromChat: "Aus diesem Chat übernommen: vor dem Speichern prüfen.",
    when: "Wann",
    hourly: "Stündlich",
    daily: "Täglich",
    weekdays: "Werktags",
    weekly: "Einmal pro Woche",
    time: "Uhrzeit",
    weekday: "Tag",
    timezone: "Zeitzone",
    preview: "Nächste Ausführungen",
    previewEmpty: "Mit diesen Einstellungen ist keine Ausführung geplant.",
    create: "Automatisierung erstellen",
    creating: "Wird erstellt…",
    cancel: "Abbrechen",
    close: "Schließen",
    created: "Automatisierung erstellt",
    createdHint: "Du findest sie unter Automatisierungen: pausieren, bearbeiten oder sofort ausführen.",
    openSchedules: "Automatisierungen öffnen",
    noAgents: "Zum Automatisieren brauchst du mindestens einen aktiven Agenten in deinem Konto.",
    browseAgents: "Agent auswählen",
    loginRequired: "Melde dich an, um Automatisierungen zu erstellen.",
    login: "Anmelden",
    errorTooFrequent: "Die minimale Häufigkeit ist einmal pro Stunde.",
    errorAgentNotOwned: "Dieser Agent ist in deinem Konto nicht aktiv.",
    errorInstructions: "Schreib, was der Agent tun soll.",
    errorName: "Gib der Automatisierung einen Namen (höchstens 120 Zeichen).",
    errorLimit: "Du hast die maximale Anzahl an Automatisierungen erreicht.",
    errorGeneric: "Die Automatisierung konnte nicht erstellt werden. Bitte erneut versuchen.",
  },
  context: {
    usage: "{percent}% genutzt",
    tokens: "{used} / {limit}",
    messages: "Nachrichten",
    summary: "Zusammenfassung",
    system: "System-Prompt",
    tools: "Werkzeuge",
    free: "Freier Platz",
    autoAt: "Automatisch kompaktieren bei {percent}%",
    compactNow: "Jetzt kompaktieren",
    compacting: "Wird kompaktiert…",
    compacted: "Unterhaltung kompaktiert",
    compactedCount: "{count} Nachrichten zusammengefasst",
    showSummary: "Zusammenfassung anzeigen",
    hideSummary: "Zusammenfassung ausblenden",
    nothingToCompact: "Die Unterhaltung ist noch kurz: nichts zu kompaktieren.",
    failed: "Kompaktieren fehlgeschlagen: die Unterhaltung bleibt vollständig.",
    estimate: "Schätzung: Token werden näherungsweise berechnet.",
    indicator: "Genutzter Kontext: {percent}%",
  },
  slash: {
    title: "Befehle",
    hint: "↑↓ zum Auswählen · Enter zum Ausführen · Esc zum Schließen",
    names: {
      plan: "planen",
      agent: "agent",
      connect: "verbinden",
      brain: "brain",
      approvals: "freigaben",
      compact: "kompaktieren",
      stop: "stop",
    },
    descriptions: {
      plan: "Eine Anfrage in eine wiederkehrende Automatisierung verwandeln",
      agent: "Den Agenten dieses Chats wechseln",
      connect: "Eine App mit deinen Agenten verbinden",
      brain: "Den Unternehmenskontext öffnen, den die Agenten nutzen",
      approvals: "Aktionen sehen, die auf deine Bestätigung warten",
      compact: "Ältere Nachrichten zusammenfassen, um Kontext freizugeben",
      stop: "Die laufende Antwort stoppen",
    },
    args: { plan: "<was wiederholen>", agent: "<Name>", connect: "<App>" },
    nothingToStop: "Es läuft keine Antwort, die gestoppt werden kann.",
    stopped: "Antwort gestoppt.",
    agentNotFound: "Kein Agent mit diesem Namen.",
    pickAgent: "Agent auswählen",
    generalAssistant: "Cloudy",
    noMatches: "Keine Befehle gefunden",
  },
  sideChat: {
    reply: "Antworten",
    askAside: "Nebenchat",
    title: "Nebenchat",
    subtitle: "Fragen zu dieser Passage. Sie landen nicht in der Hauptunterhaltung.",
    quoted: "Ausgewählte Passage",
    placeholder: "Frag etwas zu dieser Passage…",
    send: "Senden",
    stop: "Stoppen",
    close: "Schließen",
    insert: "In den Chat übernehmen",
    error: "Antwort nicht verfügbar, bitte erneut versuchen.",
    you: "Du",
    assistant: "AgentCloud",
  },
  browser: {
    open: "Browser",
    newTab: "Neuer Tab",
    closeTab: "Tab schließen",
    back: "Zurück",
    forward: "Vorwärts",
    reload: "Neu laden",
    address: "Suchen oder Adresse eingeben",
    secure: "Sichere Verbindung",
    insecure: "Nicht sicher",
    options: "Optionen",
    clearData: "Cookies und Daten löschen",
    fullscreen: "Vollbild",
    exitFullscreen: "Vollbild beenden",
    close: "Browser schließen",
    resize: "Größe ändern",
    agentActive: "Agent aktiv",
    stop: "Stopp",
  },
  workspace: {
    open: "Arbeitsbereich",
    tabBrowser: "Browser",
    tabTerminal: "Terminal",
    tabSessions: "Sitzungen",
    newTerminal: "Neues Terminal",
    closeTerminal: "Terminal schließen",
    ownerUser: "Du",
    ownerAgent: "Agent",
    agentCommand: "Der Agent führt einen Befehl aus",
    sessionsEmpty: "Noch keine Sub-Agenten. Der Agent startet sie für lange oder parallele Aufgaben.",
    sessionsActive: "{n} aktiv",
    stopAll: "Alle stoppen",
    back: "Zurück",
    running: "Läuft",
    waiting: "Wartet auf Freigabe",
    completed: "Abgeschlossen",
    failed: "Fehlgeschlagen",
    stopped: "Gestoppt",
    approvalTitle: "Der Sub-Agent möchte ausführen",
    approve: "Freigeben",
    deny: "Ablehnen",
    messagePlaceholder: "Nachricht an den Sub-Agenten…",
    send: "Senden",
    tokens: "Tokens",
    seconds: "s",
    approvalHint: "Antworte im Systemfenster, das die App geöffnet hat.",
  },
  voice: {
    listening: "Hört zu…",
    transcribing: "Wird transkribiert…",
    denied: "Erlaube den Mikrofonzugriff zum Diktieren.",
    noMic: "Kein Mikrofon gefunden.",
    failed: "Transkription fehlgeschlagen. Versuche es erneut.",
    unavailable: "Diktieren ist gerade nicht verfügbar.",
    signIn: "Melde dich an, um zu diktieren.",
  },
  askUser: {
    waiting: "Deine Antwort wird gebraucht",
    title: "Ein paar Fragen, damit es passt",
    hint: "Wähle eine Option oder schreib deine eigene Antwort. Du kannst auch im Nachrichtenfeld antworten.",
    multiHint: "Mehrfachauswahl möglich",
    other: "Andere",
    otherPlaceholder: "Deine Antwort",
    submit: "Antworten senden",
    answered: "Antworten gesendet",
    progress: "{done} von {total}",
  },
  plan: {
    title: "Plan",
    progress: "{done} von {total}",
    done: "erledigt",
  },
  messageActions: {
    fork: "Ab hier verzweigen",
    pin: "Anheften",
    unpin: "Loslösen",
    readAloud: "Vorlesen",
    stopReading: "Vorlesen stoppen",
    pinned: "Angeheftet",
  },
  stats: {
    tokens: "{n} Token",
    detail: "Gelesene Token: {input} · geschriebene: {output}",
  },
  memory: {
    title: "Gedächtnis",
    hint: "Anweisungen an deine Agenten bleiben hier und gelten für alle. Schreibst du eine im Chat, erkennt der Agent sie und speichert sie selbst.",
    placeholder: "Schreibe eine Anweisung, zum Beispiel: Antworte immer kurz",
    add: "Hinzufügen",
    empty: "Noch keine Anweisungen gespeichert.",
    remove: "Löschen",
    error: "Das hat nicht geklappt. Versuche es erneut.",
    secret: "Passwörter, Schlüssel und Kartennummern werden nie gespeichert.",
    full: "Gedächtnis voll: Lösche eine Anweisung, um eine neue hinzuzufügen.",
  },
  queue: {
    waiting: "In der Warteschlange: wird nach dieser Antwort gesendet",
    merging: "Wird zur laufenden Anfrage hinzugefügt",
  },
  env: {
    tabEnvironment: "Umgebung",
    tabOutputs: "Ausgaben",
    permissions: "Berechtigungen",
    modeAsk: "Immer fragen",
    modeAutoEdits: "Änderungen erlauben",
    modeFullAuto: "Autonom",
    modeAskHint: "Fragt vor jeder Änderung, jedem Befehl und jeder Browser-Aktion.",
    modeAutoEditsHint: "Ändert Dateien selbst; fragt bei Befehlen, neuen Websites und Konnektoren.",
    modeFullAutoHint: "Arbeitet selbstständig; kritische Aktionen fragen trotzdem.",
    rules: "Regeln",
    rulesEmpty: "Keine Regeln.",
    allow: "Immer erlauben",
    deny: "Immer blockieren",
    ruleCommand: "Befehl",
    ruleDomain: "Domain",
    ruleWrite: "Datei",
    ruleMcp: "Konnektor",
    rulePattern: "z. B. npm test",
    thisProject: "Dieses Projekt",
    everywhere: "Überall",
    add: "Hinzufügen",
    remove: "Entfernen",
    folder: "Arbeitsordner",
    noFolder: "Verknüpfe einen Ordner über das +-Menü des Chats (Desktop-App).",
    modeDirect: "Direkt",
    modeSandbox: "Sandbox (git worktree)",
    sandboxHint: "Der Agent arbeitet an einer Kopie: Der Ordner ändert sich erst, wenn du übernimmst.",
    sandboxNeedsGit: "Die Sandbox braucht ein Git-Repository.",
    changes: "{n} Änderungen in der Sandbox",
    noChanges: "Keine Änderungen in der Sandbox.",
    applyAll: "Alles übernehmen",
    discard: "Verwerfen",
    instructions: "Projektanweisungen: {file}",
    noInstructions: "Keine AGENTS.md: Lege eine im Ordner an, um dem Agenten Regeln zu geben.",
    envVars: "Umgebungsvariablen",
    envHint: "Auf diesem Computer verschlüsselt und nur in Befehle eingefügt: Der Agent sieht die Werte nie.",
    envName: "NAME",
    envValue: "Wert",
    envEmpty: "Keine Variablen.",
    envNoEncryption: "Verschlüsselung ist auf diesem System nicht verfügbar.",
    connectors: "Konnektoren",
    remote: "Verbundene Dienste",
    manage: "Verbindungen verwalten",
    connected: "Verbunden",
    disconnected: "Getrennt",
    error: "Fehler",
    connecting: "Verbinde…",
    localServers: "Lokale MCP-Server (stdio)",
    localHint: "Programme auf deinem Computer, z. B. npx -y @modelcontextprotocol/server-filesystem .",
    serverName: "Name",
    serverCommand: "Befehl",
    addServer: "Server hinzufügen",
    reconnect: "Neu verbinden",
    tools: "{n} Tools",
    desktopOnly: "In der Desktop-App verfügbar.",
    noRemote: "Keine verbundenen Dienste.",
    outputsEmpty: "Hier erscheinen die Dateien des Agenten und die Berichte der Sub-Agenten.",
    view: "Inhalt",
    diff: "Änderungen",
    applyToFolder: "In den Ordner übernehmen",
    copy: "Kopieren",
    copied: "Kopiert",
    download: "Herunterladen",
    askEdit: "Änderung anfragen",
    selectHint: "Markiere einen Teil des Textes, um eine gezielte Änderung anzufragen.",
    inSandbox: "in der Sandbox",
    firstVersion: "Erste Version: nichts zu vergleichen.",
    report: "Bericht",
    approvalAllowOnce: "Einmal erlauben",
    approvalAllowAlways: "Für dieses Projekt immer erlauben",
    approvalDeny: "Ablehnen",
    approvalFeedback: "Feedback für den Agenten (optional)",
    approvalRequestedBy: "Angefragt von {agent}",
    approvalMore: "{n} weitere Zeilen",
  },
};

const fr: ChatToolsCopy = {
  launcher: {
    title: "Panneaux",
    changes: "Modifications",
    browser: "Navigateur",
    files: "Fichiers",
    terminal: "Terminal",
    sideChat: "Chat latéral",
    background: "Tâches en arrière-plan",
    desktopOnly: "App de bureau uniquement",
    back: "Tous les panneaux",
    fullscreen: "Plein écran",
    exitFullscreen: "Quitter le plein écran",
  },
  video: {
    loading: "Chargement de la vidéo… {n}%",
    retry: "Réessayer",
    download: "Télécharger",
    saveTo: "Enregistrer dans {folder}",
    saved: "Enregistré dans {folder} : {name}",
    saveFailed: "Impossible d'enregistrer la vidéo dans le dossier. Vérifie qu'il existe toujours et qu'il reste de la place.",
    keep: "Télécharge-la ou enregistre-la : les fichiers d'un chat sont supprimés après 30 jours sans l'utiliser.",
    imageFailed: "Impossible d'ouvrir l'image. Si le chat est resté longtemps inactif, demande à l'agent de la refaire.",
    errors: {
      plan: "Il faut un abonnement actif pour ouvrir les vidéos.",
      limit: "Tu as atteint la limite du jour. Réessaie demain.",
      busy: "Le service vidéo est occupé. Réessaie dans quelques minutes.",
      gone: "Cette vidéo n'existe plus : le chat est resté inactif trop longtemps. Demande à l'agent de la refaire.",
      failed: "Impossible d'ouvrir la vidéo.",
    },
    uploading: "Envoi… {n}%",
    uploadFailed: "Échec de l'envoi",
    needsPlan: "Il faut un abonnement actif pour utiliser la vidéo et l'audio.",
    tooLarge: "{name} dépasse 200 Mo.",
  },
  sandbox: {
    title: "Terminal",
    linux: "Linux isolé de ce chat",
    placeholder: "Saisis une commande…",
    run: "Exécuter",
    stop: "Arrêter",
    you: "Toi",
    agent: "IA",
    exitCode: "sortie {code}",
    running: "en cours",
    done: "terminé",
    failed: "erreur",
    interrupted: "interrompu : la machine s'est arrêtée",
    killed: "arrêté",
    background: "en arrière-plan",
    hiddenLines: "{n} lignes précédentes masquées",
    stateRunning: "Allumée",
    stateStopped: "Éteinte",
    stateNone: "Pas encore créée",
    startHint: "Elle démarre seule à la première commande, la tienne ou celle de l'IA.",
    emptyHint: "Demande à l'IA d'exécuter quelque chose, ou saisis une commande ci-dessous.",
    upgradeTitle: "Le terminal est inclus dans les offres payantes",
    upgradeBody: "Avec un abonnement, l'IA peut exécuter du code, installer des paquets et modifier des fichiers dans une machine isolée pour ce chat.",
    upgradeCta: "Choisir une offre",
    disabled: "Le terminal n'est pas disponible pour le moment.",
    loginRequired: "Connecte-toi pour utiliser le terminal.",
    busy: "Environnement occupé, réessaie dans un instant.",
    limit: "Limite quotidienne de démarrages atteinte. Réessaie demain.",
    rate: "Trop de commandes à la suite : attends quelques secondes.",
    error: "La commande n'a pas démarré. Réessaie.",
    turnOff: "Éteindre",
    expiresIn: "s'éteint dans {min} min",
  },
  changes: {
    title: "Modifications",
    empty: "Aucune modification pour l'instant.",
    sandbox: "Sandbox",
    chatFiles: "Fichiers du chat",
    binary: "binaire",
    loading: "Chargement des modifications…",
    added: "ajouté",
    modified: "modifié",
    deleted: "supprimé",
    renamed: "renommé",
    untracked: "nouveau",
    stoppedHint: "La sandbox est éteinte : les modifications apparaissent à son redémarrage.",
    back: "Retour à la liste",
    error: "Impossible de lire les modifications.",
  },
  files: {
    title: "Fichiers",
    empty: "Dossier vide.",
    stopped: "La sandbox est éteinte : les fichiers apparaissent à son redémarrage.",
    truncated: "Le fichier est long : seule la première partie est affichée.",
    protected: "Il peut contenir des mots de passe ou des clés : il ne s'ouvre pas ici.",
    tooLarge: "Fichier trop volumineux pour l'aperçu.",
    capped: "Seuls les 500 premiers éléments sont affichés.",
    binary: "Fichier binaire : pas d'aperçu.",
    outputs: "Résultats du chat",
    loading: "Chargement…",
    error: "Impossible de lire le fichier.",
    back: "Retour",
  },
  summary: {
    title: "Résumé",
    context: "Contexte",
    environment: "Environnement",
    background: "Tâches en arrière-plan",
    connectors: "Connecteurs",
    changes: "Modifications",
    customize: "Personnaliser",
    hide: "Masquer",
    show: "Afficher",
    moveUp: "Monter",
    moveDown: "Descendre",
    reset: "Rétablir l'ordre",
    dragHandle: "Glisser pour réordonner",
    details: "Détails",
    noBackground: "Rien en cours.",
    openPanel: "Ouvrir le panneau",
    sandboxLabel: "Sandbox",
    desktopFolder: "Dossier lié",
    noChanges: "Aucune modification.",
    hiddenSections: "Sections masquées",
  },
  scheduled: {
    title: "Actions planifiées",
    subtitle: "Des tâches que vos agents répètent seuls. Chaque exécution est une session que vous pouvez revoir étape par étape.",
    newAction: "Nouvelle action",
    manage: "Gérer",
    runNow: "Exécuter maintenant",
    runStarted: "Lancée : la session apparaît ici dans quelques secondes.",
    runFailed: "Impossible de lancer l'action. Réessayez.",
    active: "Active",
    paused: "En pause",
    nextRun: "Prochaine exécution",
    sessions: "Sessions",
    noSessions: "Aucune session pour l'instant : la première démarre à la prochaine exécution.",
    empty: "Aucune action planifiée",
    emptyHint: "Demandez à un agent de répéter une tâche chaque jour ou chaque semaine : chaque exécution devient une session à revoir.",
    loadError: "Impossible de charger les actions planifiées.",
    retry: "Réessayer",
  },
  notifPrompt: {
    title: "Quelles notifications voulez-vous recevoir ?",
    subtitle: "Les agents continuent de travailler quand vous n'êtes pas dans le chat. Gardez les mises à jour utiles, le reste reste silencieux.",
    footnote: "Vous pouvez les modifier à tout moment dans Paramètres › Notifications.",
    done: "Terminé",
    close: "Fermer",
  },
  automation: {
    menuLabel: "Automatiser",
    repeatDaily: "Répéter chaque jour",
    repeatMonday: "Répéter chaque lundi",
    onOrder: "Exécuter à l'arrivée d'une commande",
    soon: "Bientôt",
    fromChat: "Transformer ce chat en automatisation",
    dialogTitle: "Nouvelle automatisation",
    dialogSubtitle: "L'agent répète ces instructions tout seul, même quand vous n'êtes pas en ligne.",
    name: "Nom",
    namePlaceholder: "ex. Rapport des ventes du lundi",
    agent: "Agent",
    instructions: "Instructions",
    instructionsPlaceholder: "Ce que l'agent doit faire à chaque exécution…",
    instructionsFromChat: "Reprises de ce chat : relisez-les avant d'enregistrer.",
    when: "Quand",
    hourly: "Toutes les heures",
    daily: "Chaque jour",
    weekdays: "Jours ouvrés",
    weekly: "Une fois par semaine",
    time: "Heure",
    weekday: "Jour",
    timezone: "Fuseau horaire",
    preview: "Prochaines exécutions",
    previewEmpty: "Aucune exécution prévue avec ces réglages.",
    create: "Créer l'automatisation",
    creating: "Création…",
    cancel: "Annuler",
    close: "Fermer",
    created: "Automatisation créée",
    createdHint: "Vous la trouverez dans Automatisations : mettez-la en pause, modifiez-la ou lancez-la maintenant.",
    openSchedules: "Ouvrir les automatisations",
    noAgents: "Pour automatiser, il faut au moins un agent actif sur votre compte.",
    browseAgents: "Choisir un agent",
    loginRequired: "Connectez-vous pour créer des automatisations.",
    login: "Se connecter",
    errorTooFrequent: "La fréquence minimale est d'une fois par heure.",
    errorAgentNotOwned: "Cet agent n'est pas actif sur votre compte.",
    errorInstructions: "Écrivez ce que l'agent doit faire.",
    errorName: "Donnez un nom à l'automatisation (120 caractères maximum).",
    errorLimit: "Vous avez atteint le nombre maximal d'automatisations.",
    errorGeneric: "Impossible de créer l'automatisation. Réessayez.",
  },
  context: {
    usage: "{percent} % utilisé",
    tokens: "{used} / {limit}",
    messages: "Messages",
    summary: "Résumé",
    system: "Prompt système",
    tools: "Outils",
    free: "Espace libre",
    autoAt: "Compactage automatique à {percent} %",
    compactNow: "Compacter maintenant",
    compacting: "Compactage en cours…",
    compacted: "Conversation compactée",
    compactedCount: "{count} messages résumés",
    showSummary: "Afficher le résumé",
    hideSummary: "Masquer le résumé",
    nothingToCompact: "La conversation est encore courte : rien à compacter.",
    failed: "Compactage impossible : la conversation reste entière.",
    estimate: "Estimation : les tokens sont calculés de façon approximative.",
    indicator: "Contexte utilisé : {percent} %",
  },
  slash: {
    title: "Commandes",
    hint: "↑↓ pour choisir · Entrée pour exécuter · Échap pour fermer",
    names: {
      plan: "planifier",
      agent: "agent",
      connect: "connecter",
      brain: "brain",
      approvals: "approbations",
      compact: "compacter",
      stop: "stop",
    },
    descriptions: {
      plan: "Transformer une demande en automatisation récurrente",
      agent: "Changer l'agent de ce chat",
      connect: "Connecter une app à vos agents",
      brain: "Ouvrir le contexte d'entreprise utilisé par les agents",
      approvals: "Voir les actions en attente de votre confirmation",
      compact: "Résumer les messages les plus anciens pour libérer du contexte",
      stop: "Arrêter la réponse en cours",
    },
    args: { plan: "<quoi répéter>", agent: "<nom>", connect: "<app>" },
    nothingToStop: "Aucune réponse en cours à arrêter.",
    stopped: "Réponse arrêtée.",
    agentNotFound: "Aucun agent avec ce nom.",
    pickAgent: "Choisir l'agent",
    generalAssistant: "Cloudy",
    noMatches: "Aucune commande trouvée",
  },
  sideChat: {
    reply: "Répondre",
    askAside: "Chat secondaire",
    title: "Chat secondaire",
    subtitle: "Questions sur ce passage. Elles restent hors de la conversation principale.",
    quoted: "Passage sélectionné",
    placeholder: "Posez une question sur ce passage…",
    send: "Envoyer",
    stop: "Arrêter",
    close: "Fermer",
    insert: "Ramener dans le chat",
    error: "Réponse indisponible, réessayez.",
    you: "Vous",
    assistant: "AgentCloud",
  },
  browser: {
    open: "Navigateur",
    newTab: "Nouvel onglet",
    closeTab: "Fermer l'onglet",
    back: "Retour",
    forward: "Suivant",
    reload: "Actualiser",
    address: "Rechercher ou saisir une adresse",
    secure: "Connexion sécurisée",
    insecure: "Non sécurisé",
    options: "Options",
    clearData: "Effacer cookies et données",
    fullscreen: "Plein écran",
    exitFullscreen: "Quitter le plein écran",
    close: "Fermer le navigateur",
    resize: "Redimensionner",
    agentActive: "Agent actif",
    stop: "Arrêter",
  },
  workspace: {
    open: "Espace de travail",
    tabBrowser: "Navigateur",
    tabTerminal: "Terminal",
    tabSessions: "Sessions",
    newTerminal: "Nouveau terminal",
    closeTerminal: "Fermer le terminal",
    ownerUser: "Vous",
    ownerAgent: "Agent",
    agentCommand: "L'agent exécute une commande",
    sessionsEmpty: "Aucun sous-agent pour l'instant. L'agent les lance pour les tâches longues ou parallèles.",
    sessionsActive: "{n} en cours",
    stopAll: "Tout arrêter",
    back: "Retour",
    running: "En cours",
    waiting: "En attente d'approbation",
    completed: "Terminé",
    failed: "Échoué",
    stopped: "Arrêté",
    approvalTitle: "Le sous-agent veut exécuter",
    approve: "Approuver",
    deny: "Refuser",
    messagePlaceholder: "Écrire au sous-agent…",
    send: "Envoyer",
    tokens: "tokens",
    seconds: "s",
    approvalHint: "Répondez dans la fenêtre système ouverte par l'app.",
  },
  voice: {
    listening: "À l'écoute…",
    transcribing: "Transcription…",
    denied: "Autorisez l'accès au micro pour dicter.",
    noMic: "Aucun micro trouvé.",
    failed: "Échec de la transcription. Réessayez.",
    unavailable: "La dictée n'est pas disponible pour le moment.",
    signIn: "Connectez-vous pour utiliser la dictée.",
  },
  askUser: {
    waiting: "Votre réponse est attendue",
    title: "Quelques questions pour bien comprendre",
    hint: "Choisis une option ou écris ta réponse. Tu peux aussi répondre dans le message.",
    multiHint: "Tu peux en choisir plusieurs",
    other: "Autre",
    otherPlaceholder: "Écris ta réponse",
    submit: "Envoyer les réponses",
    answered: "Réponses envoyées",
    progress: "{done} sur {total}",
  },
  plan: {
    title: "Plan",
    progress: "{done} sur {total}",
    done: "fait",
  },
  messageActions: {
    fork: "Bifurquer à partir d’ici",
    pin: "Épingler",
    unpin: "Désépingler",
    readAloud: "Lire à voix haute",
    stopReading: "Arrêter la lecture",
    pinned: "Épinglés",
  },
  stats: {
    tokens: "{n} tokens",
    detail: "Tokens lus : {input} · écrits : {output}",
  },
  memory: {
    title: "Mémoire",
    hint: "Les instructions données à vos agents restent ici et valent pour tous. Quand vous en écrivez une dans le chat, l'agent la reconnaît et l'enregistre lui-même.",
    placeholder: "Écrivez une instruction, par exemple : réponds toujours brièvement",
    add: "Ajouter",
    empty: "Aucune instruction enregistrée pour l'instant.",
    remove: "Supprimer",
    error: "L'opération a échoué. Réessayez.",
    secret: "Les mots de passe, clés et numéros de carte ne sont jamais enregistrés.",
    full: "Mémoire pleine : supprimez une instruction pour en ajouter une autre.",
  },
  queue: {
    waiting: "En attente : envoyé à la fin de cette réponse",
    merging: "Ajouté à la demande en cours",
  },
  env: {
    tabEnvironment: "Environnement",
    tabOutputs: "Sorties",
    permissions: "Autorisations",
    modeAsk: "Toujours demander",
    modeAutoEdits: "Accepter les modifications",
    modeFullAuto: "Autonome",
    modeAskHint: "Demande avant chaque modification, commande ou action du navigateur.",
    modeAutoEditsHint: "Modifie les fichiers seul ; demande pour les commandes, nouveaux sites et connecteurs.",
    modeFullAutoHint: "Travaille seul ; les actions critiques demandent quand même.",
    rules: "Règles",
    rulesEmpty: "Aucune règle.",
    allow: "Toujours autoriser",
    deny: "Toujours bloquer",
    ruleCommand: "Commande",
    ruleDomain: "Domaine",
    ruleWrite: "Fichier",
    ruleMcp: "Connecteur",
    rulePattern: "ex. npm test",
    thisProject: "Ce projet",
    everywhere: "Partout",
    add: "Ajouter",
    remove: "Retirer",
    folder: "Dossier de travail",
    noFolder: "Liez un dossier depuis le menu + du chat (application de bureau).",
    modeDirect: "Direct",
    modeSandbox: "Sandbox (git worktree)",
    sandboxHint: "L'agent travaille sur une copie : le dossier ne change que lorsque vous appliquez.",
    sandboxNeedsGit: "La sandbox nécessite un dépôt git.",
    changes: "{n} modifications dans la sandbox",
    noChanges: "Aucune modification dans la sandbox.",
    applyAll: "Tout appliquer",
    discard: "Abandonner",
    instructions: "Instructions du projet : {file}",
    noInstructions: "Pas d'AGENTS.md : ajoutez-en un au dossier pour donner des règles à l'agent.",
    envVars: "Variables d'environnement",
    envHint: "Chiffrées sur cet ordinateur et injectées seulement dans les commandes : l'agent ne voit jamais les valeurs.",
    envName: "NOM",
    envValue: "valeur",
    envEmpty: "Aucune variable.",
    envNoEncryption: "Le chiffrement n'est pas disponible sur ce système.",
    connectors: "Connecteurs",
    remote: "Services connectés",
    manage: "Gérer les connexions",
    connected: "Connecté",
    disconnected: "Déconnecté",
    error: "Erreur",
    connecting: "Connexion…",
    localServers: "Serveurs MCP locaux (stdio)",
    localHint: "Programmes sur votre ordinateur, ex. npx -y @modelcontextprotocol/server-filesystem .",
    serverName: "Nom",
    serverCommand: "Commande",
    addServer: "Ajouter un serveur",
    reconnect: "Reconnecter",
    tools: "{n} outils",
    desktopOnly: "Disponible dans l'application de bureau.",
    noRemote: "Aucun service connecté.",
    outputsEmpty: "Les fichiers écrits par l'agent et les rapports des sous-agents apparaissent ici.",
    view: "Contenu",
    diff: "Modifications",
    applyToFolder: "Appliquer au dossier",
    copy: "Copier",
    copied: "Copié",
    download: "Télécharger",
    askEdit: "Demander une modification",
    selectHint: "Sélectionnez une partie du texte pour demander une modification ciblée.",
    inSandbox: "en sandbox",
    firstVersion: "Première version : rien à comparer.",
    report: "Rapport",
    approvalAllowOnce: "Autoriser une fois",
    approvalAllowAlways: "Toujours autoriser pour ce projet",
    approvalDeny: "Refuser",
    approvalFeedback: "Retour pour l'agent (facultatif)",
    approvalRequestedBy: "Demandé par {agent}",
    approvalMore: "{n} lignes de plus",
  },
};

const COPY: Record<string, ChatToolsCopy> = {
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

export function chatToolsCopy(locale: string): ChatToolsCopy {
  return COPY[locale] ?? en;
}

/** Nomi inglesi dei comandi: validi in ogni lingua, oltre a quelli locali. */
export const SLASH_COMMAND_ENGLISH_NAMES: Record<SlashCommandId, string> = en.slash.names;
