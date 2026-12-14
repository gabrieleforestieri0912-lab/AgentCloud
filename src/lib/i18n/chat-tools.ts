/**
 * Testi degli strumenti della chat: automazioni create dalla chat, comandi
 * "/" e chat secondaria sul testo selezionato.
 *
 * Vivono qui e non nei dizionari core perché sono usati solo dalla chat: un
 * modulo a parte resta fuori dal dizionario caricato da ogni pagina. Le
 * cinque lingue core hanno il testo completo; le altre ricadono sull'inglese
 * (stessa regola dei dizionari parziali).
 */

export type SlashCommandId = "plan" | "agent" | "connect" | "brain" | "approvals" | "stop";

export type ChatToolsCopy = {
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
};

const it: ChatToolsCopy = {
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
  slash: {
    title: "Comandi",
    hint: "↑↓ per scegliere · Invio per eseguire · Esc per chiudere",
    names: {
      plan: "pianifica",
      agent: "agente",
      connect: "collega",
      brain: "brain",
      approvals: "approvazioni",
      stop: "stop",
    },
    descriptions: {
      plan: "Trasforma una richiesta in un'automazione ricorrente",
      agent: "Cambia l'agente di questa chat",
      connect: "Collega un'app ai tuoi agenti",
      brain: "Apri il contesto aziendale che gli agenti usano",
      approvals: "Vedi le azioni in attesa della tua conferma",
      stop: "Ferma la risposta in corso",
    },
    args: { plan: "<cosa ripetere>", agent: "<nome>", connect: "<app>" },
    nothingToStop: "Nessuna risposta in corso da fermare.",
    stopped: "Risposta fermata.",
    agentNotFound: "Nessun agente con questo nome.",
    pickAgent: "Scegli l'agente",
    generalAssistant: "Assistente generale",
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
};

const en: ChatToolsCopy = {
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
  slash: {
    title: "Commands",
    hint: "↑↓ to choose · Enter to run · Esc to close",
    names: {
      plan: "schedule",
      agent: "agent",
      connect: "connect",
      brain: "brain",
      approvals: "approvals",
      stop: "stop",
    },
    descriptions: {
      plan: "Turn a request into a recurring automation",
      agent: "Switch the agent for this chat",
      connect: "Connect an app to your agents",
      brain: "Open the business context your agents use",
      approvals: "See actions waiting for your confirmation",
      stop: "Stop the current reply",
    },
    args: { plan: "<what to repeat>", agent: "<name>", connect: "<app>" },
    nothingToStop: "There's no reply in progress to stop.",
    stopped: "Reply stopped.",
    agentNotFound: "No agent with that name.",
    pickAgent: "Choose the agent",
    generalAssistant: "General assistant",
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
};

const es: ChatToolsCopy = {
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
  slash: {
    title: "Comandos",
    hint: "↑↓ para elegir · Intro para ejecutar · Esc para cerrar",
    names: {
      plan: "programar",
      agent: "agente",
      connect: "conectar",
      brain: "brain",
      approvals: "aprobaciones",
      stop: "stop",
    },
    descriptions: {
      plan: "Convierte una petición en una automatización recurrente",
      agent: "Cambia el agente de este chat",
      connect: "Conecta una app a tus agentes",
      brain: "Abre el contexto de empresa que usan los agentes",
      approvals: "Ve las acciones que esperan tu confirmación",
      stop: "Detiene la respuesta en curso",
    },
    args: { plan: "<qué repetir>", agent: "<nombre>", connect: "<app>" },
    nothingToStop: "No hay ninguna respuesta en curso.",
    stopped: "Respuesta detenida.",
    agentNotFound: "Ningún agente con ese nombre.",
    pickAgent: "Elige el agente",
    generalAssistant: "Asistente general",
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
};

const de: ChatToolsCopy = {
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
  slash: {
    title: "Befehle",
    hint: "↑↓ zum Auswählen · Enter zum Ausführen · Esc zum Schließen",
    names: {
      plan: "planen",
      agent: "agent",
      connect: "verbinden",
      brain: "brain",
      approvals: "freigaben",
      stop: "stop",
    },
    descriptions: {
      plan: "Eine Anfrage in eine wiederkehrende Automatisierung verwandeln",
      agent: "Den Agenten dieses Chats wechseln",
      connect: "Eine App mit deinen Agenten verbinden",
      brain: "Den Unternehmenskontext öffnen, den die Agenten nutzen",
      approvals: "Aktionen sehen, die auf deine Bestätigung warten",
      stop: "Die laufende Antwort stoppen",
    },
    args: { plan: "<was wiederholen>", agent: "<Name>", connect: "<App>" },
    nothingToStop: "Es läuft keine Antwort, die gestoppt werden kann.",
    stopped: "Antwort gestoppt.",
    agentNotFound: "Kein Agent mit diesem Namen.",
    pickAgent: "Agent auswählen",
    generalAssistant: "Allgemeiner Assistent",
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
};

const fr: ChatToolsCopy = {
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
  slash: {
    title: "Commandes",
    hint: "↑↓ pour choisir · Entrée pour exécuter · Échap pour fermer",
    names: {
      plan: "planifier",
      agent: "agent",
      connect: "connecter",
      brain: "brain",
      approvals: "approbations",
      stop: "stop",
    },
    descriptions: {
      plan: "Transformer une demande en automatisation récurrente",
      agent: "Changer l'agent de ce chat",
      connect: "Connecter une app à vos agents",
      brain: "Ouvrir le contexte d'entreprise utilisé par les agents",
      approvals: "Voir les actions en attente de votre confirmation",
      stop: "Arrêter la réponse en cours",
    },
    args: { plan: "<quoi répéter>", agent: "<nom>", connect: "<app>" },
    nothingToStop: "Aucune réponse en cours à arrêter.",
    stopped: "Réponse arrêtée.",
    agentNotFound: "Aucun agent avec ce nom.",
    pickAgent: "Choisir l'agent",
    generalAssistant: "Assistant général",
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
};

const COPY: Record<string, ChatToolsCopy> = { it, en, es, de, fr };

export function chatToolsCopy(locale: string): ChatToolsCopy {
  return COPY[locale] ?? en;
}

/** Nomi inglesi dei comandi: validi in ogni lingua, oltre a quelli locali. */
export const SLASH_COMMAND_ENGLISH_NAMES: Record<SlashCommandId, string> = en.slash.names;
