/**
 * Testi operativi degli agenti fuori dalle loro pagine: azioni in attesa
 * (chat e campanella), stato dell'agente in chat ("Esegui ora", ultima
 * esecuzione) e pagina Automazioni senza agenti.
 * Modulo a parte come ./chat-tools: lingue core complete, le altre in inglese.
 */

import zh from "./translations/zh/agent-ops";
import ja from "./translations/ja/agent-ops";
import ru from "./translations/ru/agent-ops";
import fi from "./translations/fi/agent-ops";
import ro from "./translations/ro/agent-ops";
import hu from "./translations/hu/agent-ops";
import ar from "./translations/ar/agent-ops";
import sk from "./translations/sk/agent-ops";
import pl from "./translations/pl/agent-ops";
import el from "./translations/el/agent-ops";

export type AgentOpsCopy = {
  approvals: {
    /** "{n} azioni in attesa" */
    pendingOne: string;
    pendingMany: string;
    review: string;
    hide: string;
    approve: string;
    reject: string;
    approved: string;
    rejected: string;
    openAll: string;
    error: string;
    thisChat: string;
    previewLabel: string;
    /** "{agent} vuole: {action}" */
    proposes: string;
    listLabel: string;
  };
  status: {
    runNow: string;
    running: string;
    started: string;
    lastRun: string;
    never: string;
    nextRun: string;
    noSchedule: string;
    createSchedule: string;
    chooseSchedule: string;
    viewRun: string;
    statusSucceeded: string;
    statusFailed: string;
    statusRunning: string;
    statusWaiting: string;
    statusQueued: string;
    statusCancelled: string;
    errorRateLimited: string;
    errorBusy: string;
    errorGeneric: string;
  };
  schedulesEmpty: {
    title: string;
    body: string;
    cta: string;
  };
};

const it: AgentOpsCopy = {
  approvals: {
    pendingOne: "1 azione in attesa",
    pendingMany: "{n} azioni in attesa",
    review: "Rivedi",
    hide: "Chiudi",
    approve: "Approva",
    reject: "Rifiuta",
    approved: "Approvata",
    rejected: "Rifiutata",
    openAll: "Apri tutte le approvazioni",
    error: "Decisione non salvata. Riprova.",
    thisChat: "In questa chat",
    previewLabel: "Leggi il testo che verrà inviato",
    proposes: "{agent} vuole: {action}",
    listLabel: "Azioni in attesa di approvazione",
  },
  status: {
    runNow: "Esegui ora",
    running: "Avvio…",
    started: "Avviata: la trovi in Mission Control",
    lastRun: "Ultima esecuzione",
    never: "mai eseguito",
    nextRun: "Prossima",
    noSchedule: "Nessuna automazione per questo agente",
    createSchedule: "Crea automazione",
    chooseSchedule: "Quale automazione eseguire?",
    viewRun: "Vedi dettagli",
    statusSucceeded: "riuscita",
    statusFailed: "non riuscita",
    statusRunning: "in corso",
    statusWaiting: "in attesa di approvazione",
    statusQueued: "in coda",
    statusCancelled: "annullata",
    errorRateLimited: "Troppe esecuzioni manuali nell'ultima ora. Riprova più tardi.",
    errorBusy: "Questa automazione sta già girando.",
    errorGeneric: "Non è partita. Riprova.",
  },
  schedulesEmpty: {
    title: "Serve un agente attivo",
    body: "Le automazioni sono lavori che un agente fa da solo, agli orari che scegli. Attiva un agente dal marketplace e torna qui per pianificarlo.",
    cta: "Scegli un agente",
  },
};

const en: AgentOpsCopy = {
  approvals: {
    pendingOne: "1 action waiting",
    pendingMany: "{n} actions waiting",
    review: "Review",
    hide: "Close",
    approve: "Approve",
    reject: "Reject",
    approved: "Approved",
    rejected: "Rejected",
    openAll: "Open all approvals",
    error: "Decision not saved. Try again.",
    thisChat: "In this chat",
    previewLabel: "Read the text that will be sent",
    proposes: "{agent} wants to: {action}",
    listLabel: "Actions waiting for approval",
  },
  status: {
    runNow: "Run now",
    running: "Starting…",
    started: "Started: follow it in Mission Control",
    lastRun: "Last run",
    never: "never run",
    nextRun: "Next",
    noSchedule: "No automations for this agent",
    createSchedule: "Create automation",
    chooseSchedule: "Which automation should run?",
    viewRun: "View details",
    statusSucceeded: "succeeded",
    statusFailed: "failed",
    statusRunning: "running",
    statusWaiting: "waiting for approval",
    statusQueued: "queued",
    statusCancelled: "cancelled",
    errorRateLimited: "Too many manual runs in the last hour. Try again later.",
    errorBusy: "This automation is already running.",
    errorGeneric: "It didn't start. Try again.",
  },
  schedulesEmpty: {
    title: "You need an active agent",
    body: "Automations are jobs an agent does on its own, at the times you choose. Activate an agent from the marketplace and come back here to schedule it.",
    cta: "Choose an agent",
  },
};

const es: AgentOpsCopy = {
  approvals: {
    pendingOne: "1 acción en espera",
    pendingMany: "{n} acciones en espera",
    review: "Revisar",
    hide: "Cerrar",
    approve: "Aprobar",
    reject: "Rechazar",
    approved: "Aprobada",
    rejected: "Rechazada",
    openAll: "Abrir todas las aprobaciones",
    error: "Decisión no guardada. Inténtalo de nuevo.",
    thisChat: "En este chat",
    previewLabel: "Lee el texto que se enviará",
    proposes: "{agent} quiere: {action}",
    listLabel: "Acciones pendientes de aprobación",
  },
  status: {
    runNow: "Ejecutar ahora",
    running: "Iniciando…",
    started: "Iniciada: síguela en Mission Control",
    lastRun: "Última ejecución",
    never: "nunca ejecutado",
    nextRun: "Próxima",
    noSchedule: "Ninguna automatización para este agente",
    createSchedule: "Crear automatización",
    chooseSchedule: "¿Qué automatización ejecutar?",
    viewRun: "Ver detalles",
    statusSucceeded: "completada",
    statusFailed: "fallida",
    statusRunning: "en curso",
    statusWaiting: "esperando aprobación",
    statusQueued: "en cola",
    statusCancelled: "cancelada",
    errorRateLimited: "Demasiadas ejecuciones manuales en la última hora. Inténtalo más tarde.",
    errorBusy: "Esta automatización ya se está ejecutando.",
    errorGeneric: "No se ha iniciado. Inténtalo de nuevo.",
  },
  schedulesEmpty: {
    title: "Necesitas un agente activo",
    body: "Las automatizaciones son trabajos que un agente hace solo, a las horas que eliges. Activa un agente desde el marketplace y vuelve aquí para programarlo.",
    cta: "Elegir un agente",
  },
};

const de: AgentOpsCopy = {
  approvals: {
    pendingOne: "1 Aktion wartet",
    pendingMany: "{n} Aktionen warten",
    review: "Prüfen",
    hide: "Schließen",
    approve: "Freigeben",
    reject: "Ablehnen",
    approved: "Freigegeben",
    rejected: "Abgelehnt",
    openAll: "Alle Freigaben öffnen",
    error: "Entscheidung nicht gespeichert. Versuche es erneut.",
    thisChat: "In diesem Chat",
    previewLabel: "Text lesen, der gesendet wird",
    proposes: "{agent} möchte: {action}",
    listLabel: "Aktionen, die auf Freigabe warten",
  },
  status: {
    runNow: "Jetzt ausführen",
    running: "Wird gestartet…",
    started: "Gestartet: Verfolge es in Mission Control",
    lastRun: "Letzte Ausführung",
    never: "noch nie ausgeführt",
    nextRun: "Nächste",
    noSchedule: "Keine Automationen für diesen Agenten",
    createSchedule: "Automation erstellen",
    chooseSchedule: "Welche Automation soll laufen?",
    viewRun: "Details ansehen",
    statusSucceeded: "erfolgreich",
    statusFailed: "fehlgeschlagen",
    statusRunning: "läuft",
    statusWaiting: "wartet auf Freigabe",
    statusQueued: "in der Warteschlange",
    statusCancelled: "abgebrochen",
    errorRateLimited: "Zu viele manuelle Ausführungen in der letzten Stunde. Versuche es später erneut.",
    errorBusy: "Diese Automation läuft bereits.",
    errorGeneric: "Nicht gestartet. Versuche es erneut.",
  },
  schedulesEmpty: {
    title: "Du brauchst einen aktiven Agenten",
    body: "Automationen sind Aufgaben, die ein Agent selbst erledigt, zu den Zeiten, die du wählst. Aktiviere einen Agenten im Marketplace und plane ihn dann hier.",
    cta: "Agenten auswählen",
  },
};

const fr: AgentOpsCopy = {
  approvals: {
    pendingOne: "1 action en attente",
    pendingMany: "{n} actions en attente",
    review: "Examiner",
    hide: "Fermer",
    approve: "Approuver",
    reject: "Refuser",
    approved: "Approuvée",
    rejected: "Refusée",
    openAll: "Ouvrir toutes les approbations",
    error: "Décision non enregistrée. Réessaie.",
    thisChat: "Dans ce chat",
    previewLabel: "Lire le texte qui sera envoyé",
    proposes: "{agent} veut : {action}",
    listLabel: "Actions en attente d'approbation",
  },
  status: {
    runNow: "Exécuter maintenant",
    running: "Démarrage…",
    started: "Lancée : suis-la dans Mission Control",
    lastRun: "Dernière exécution",
    never: "jamais exécuté",
    nextRun: "Prochaine",
    noSchedule: "Aucune automatisation pour cet agent",
    createSchedule: "Créer une automatisation",
    chooseSchedule: "Quelle automatisation exécuter ?",
    viewRun: "Voir les détails",
    statusSucceeded: "réussie",
    statusFailed: "échouée",
    statusRunning: "en cours",
    statusWaiting: "en attente d'approbation",
    statusQueued: "en file d'attente",
    statusCancelled: "annulée",
    errorRateLimited: "Trop d'exécutions manuelles au cours de la dernière heure. Réessaie plus tard.",
    errorBusy: "Cette automatisation est déjà en cours.",
    errorGeneric: "Elle n'a pas démarré. Réessaie.",
  },
  schedulesEmpty: {
    title: "Il te faut un agent actif",
    body: "Les automatisations sont des tâches qu'un agent fait seul, aux heures que tu choisis. Active un agent depuis le marketplace et reviens ici pour le planifier.",
    cta: "Choisir un agent",
  },
};

const COPY: Record<string, AgentOpsCopy> = {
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

export function agentOpsCopy(locale: string): AgentOpsCopy {
  return COPY[locale] ?? en;
}
