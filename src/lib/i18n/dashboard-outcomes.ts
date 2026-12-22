/**
 * Testi della sezione "Risultati" della dashboard.
 * Modulo a parte come ./chat-tools: lingue core complete, le altre in inglese.
 */

import zh from "./translations/zh/dashboard-outcomes";
import ja from "./translations/ja/dashboard-outcomes";
import ru from "./translations/ru/dashboard-outcomes";
import fi from "./translations/fi/dashboard-outcomes";
import ro from "./translations/ro/dashboard-outcomes";
import hu from "./translations/hu/dashboard-outcomes";
import ar from "./translations/ar/dashboard-outcomes";
import sk from "./translations/sk/dashboard-outcomes";
import pl from "./translations/pl/dashboard-outcomes";
import el from "./translations/el/dashboard-outcomes";

export type DashboardOutcomesCopy = {
  sectionLabel: string;
  /** Frase intorno al numero: "Questo mese gli agenti ti hanno fatto risparmiare circa" … */
  savedLead: string;
  savedTail: string;
  hoursUnit: string;
  minutesUnit: string;
  savedNone: string;
  /** "{actions} azioni completate in {runs} richieste" */
  actionsLine: string;
  estimateNote: string;
  /** Recupero carrelli: "{recovered} carrelli recuperati su {sent} email inviate" */
  cartsLine: string;
  cartsLineOne: string;
  nextTitle: string;
  nextEmpty: string;
  nextEmptyCta: string;
  allSchedules: string;
  fixTitle: string;
  fixNone: string;
  fixApprovalsOne: string;
  fixApprovalsMany: string;
  fixApprovalsCta: string;
  fixScheduleLine: string;
  fixScheduleCta: string;
  fixIntegrationLine: string;
  fixIntegrationCta: string;
  fixRunLineOne: string;
  fixRunLineMany: string;
  fixRunCta: string;
};

const it: DashboardOutcomesCopy = {
  sectionLabel: "Risultati",
  savedLead: "Questo mese gli agenti ti hanno fatto risparmiare circa",
  savedTail: "di lavoro.",
  hoursUnit: "h",
  minutesUnit: "min",
  savedNone: "Questo mese gli agenti non hanno ancora lavorato per te. Parti da una richiesta in chat o da un'automazione.",
  actionsLine: "{actions} azioni completate in {runs} richieste",
  estimateNote: "Stima: {perRun} minuti per richiesta completata e {perAction} per ogni azione eseguita.",
  cartsLine: "{recovered} carrelli recuperati su {sent} email di recupero questo mese",
  cartsLineOne: "1 carrello recuperato su {sent} email di recupero questo mese",
  nextTitle: "Prossime esecuzioni",
  nextEmpty: "Nessuna automazione in programma.",
  nextEmptyCta: "Crea un'automazione",
  allSchedules: "Tutte le automazioni",
  fixTitle: "Da sistemare",
  fixNone: "Niente da sistemare: le automazioni girano e le connessioni rispondono.",
  fixApprovalsOne: "1 azione aspetta la tua approvazione",
  fixApprovalsMany: "{n} azioni aspettano la tua approvazione",
  fixApprovalsCta: "Rivedi",
  fixScheduleLine: "«{name}» non va a buon fine da {n} esecuzioni",
  fixScheduleCta: "Controlla",
  fixIntegrationLine: "La connessione a {provider} non risponde",
  fixIntegrationCta: "Ricollega",
  fixRunLineOne: "{agent}: un'esecuzione non riuscita",
  fixRunLineMany: "{agent}: {n} esecuzioni non riuscite",
  fixRunCta: "Vedi errore",
};

const en: DashboardOutcomesCopy = {
  sectionLabel: "Results",
  savedLead: "This month your agents saved you about",
  savedTail: "of work.",
  hoursUnit: "h",
  minutesUnit: "min",
  savedNone: "Your agents haven't worked for you yet this month. Start from a request in chat or an automation.",
  actionsLine: "{actions} actions completed across {runs} requests",
  estimateNote: "Estimate: {perRun} minutes per completed request and {perAction} per action taken.",
  cartsLine: "{recovered} carts recovered from {sent} recovery emails this month",
  cartsLineOne: "1 cart recovered from {sent} recovery emails this month",
  nextTitle: "Next runs",
  nextEmpty: "No automations scheduled.",
  nextEmptyCta: "Create an automation",
  allSchedules: "All automations",
  fixTitle: "Needs attention",
  fixNone: "Nothing to fix: automations are running and connections respond.",
  fixApprovalsOne: "1 action is waiting for your approval",
  fixApprovalsMany: "{n} actions are waiting for your approval",
  fixApprovalsCta: "Review",
  fixScheduleLine: "“{name}” has failed {n} runs in a row",
  fixScheduleCta: "Check",
  fixIntegrationLine: "The {provider} connection isn't responding",
  fixIntegrationCta: "Reconnect",
  fixRunLineOne: "{agent}: one run failed",
  fixRunLineMany: "{agent}: {n} runs failed",
  fixRunCta: "See error",
};

const es: DashboardOutcomesCopy = {
  sectionLabel: "Resultados",
  savedLead: "Este mes tus agentes te han ahorrado unas",
  savedTail: "de trabajo.",
  hoursUnit: "h",
  minutesUnit: "min",
  savedNone: "Este mes tus agentes aún no han trabajado para ti. Empieza con una petición en el chat o una automatización.",
  actionsLine: "{actions} acciones completadas en {runs} peticiones",
  estimateNote: "Estimación: {perRun} minutos por petición completada y {perAction} por cada acción realizada.",
  cartsLine: "{recovered} carritos recuperados de {sent} emails de recuperación este mes",
  cartsLineOne: "1 carrito recuperado de {sent} emails de recuperación este mes",
  nextTitle: "Próximas ejecuciones",
  nextEmpty: "Ninguna automatización programada.",
  nextEmptyCta: "Crear una automatización",
  allSchedules: "Todas las automatizaciones",
  fixTitle: "Por resolver",
  fixNone: "Nada que resolver: las automatizaciones funcionan y las conexiones responden.",
  fixApprovalsOne: "1 acción espera tu aprobación",
  fixApprovalsMany: "{n} acciones esperan tu aprobación",
  fixApprovalsCta: "Revisar",
  fixScheduleLine: "«{name}» ha fallado {n} ejecuciones seguidas",
  fixScheduleCta: "Revisar",
  fixIntegrationLine: "La conexión con {provider} no responde",
  fixIntegrationCta: "Reconectar",
  fixRunLineOne: "{agent}: una ejecución fallida",
  fixRunLineMany: "{agent}: {n} ejecuciones fallidas",
  fixRunCta: "Ver error",
};

const de: DashboardOutcomesCopy = {
  sectionLabel: "Ergebnisse",
  savedLead: "Diesen Monat haben dir deine Agenten etwa",
  savedTail: "Arbeit erspart.",
  hoursUnit: "Std.",
  minutesUnit: "Min.",
  savedNone: "Deine Agenten haben diesen Monat noch nicht für dich gearbeitet. Starte mit einer Anfrage im Chat oder einer Automation.",
  actionsLine: "{actions} Aktionen in {runs} Anfragen erledigt",
  estimateNote: "Schätzung: {perRun} Minuten pro erledigter Anfrage und {perAction} pro ausgeführter Aktion.",
  cartsLine: "{recovered} Warenkörbe aus {sent} Wiederherstellungs-E-Mails diesen Monat zurückgewonnen",
  cartsLineOne: "1 Warenkorb aus {sent} Wiederherstellungs-E-Mails diesen Monat zurückgewonnen",
  nextTitle: "Nächste Ausführungen",
  nextEmpty: "Keine Automationen geplant.",
  nextEmptyCta: "Automation erstellen",
  allSchedules: "Alle Automationen",
  fixTitle: "Zu erledigen",
  fixNone: "Nichts zu tun: Automationen laufen und Verbindungen antworten.",
  fixApprovalsOne: "1 Aktion wartet auf deine Freigabe",
  fixApprovalsMany: "{n} Aktionen warten auf deine Freigabe",
  fixApprovalsCta: "Prüfen",
  fixScheduleLine: "„{name}“ ist {n}-mal in Folge fehlgeschlagen",
  fixScheduleCta: "Prüfen",
  fixIntegrationLine: "Die Verbindung zu {provider} antwortet nicht",
  fixIntegrationCta: "Neu verbinden",
  fixRunLineOne: "{agent}: eine Ausführung fehlgeschlagen",
  fixRunLineMany: "{agent}: {n} Ausführungen fehlgeschlagen",
  fixRunCta: "Fehler ansehen",
};

const fr: DashboardOutcomesCopy = {
  sectionLabel: "Résultats",
  savedLead: "Ce mois-ci, tes agents t'ont fait gagner environ",
  savedTail: "de travail.",
  hoursUnit: "h",
  minutesUnit: "min",
  savedNone: "Tes agents n'ont pas encore travaillé pour toi ce mois-ci. Commence par une demande dans le chat ou une automatisation.",
  actionsLine: "{actions} actions réalisées sur {runs} demandes",
  estimateNote: "Estimation : {perRun} minutes par demande terminée et {perAction} par action effectuée.",
  cartsLine: "{recovered} paniers récupérés sur {sent} e-mails de relance ce mois-ci",
  cartsLineOne: "1 panier récupéré sur {sent} e-mails de relance ce mois-ci",
  nextTitle: "Prochaines exécutions",
  nextEmpty: "Aucune automatisation programmée.",
  nextEmptyCta: "Créer une automatisation",
  allSchedules: "Toutes les automatisations",
  fixTitle: "À régler",
  fixNone: "Rien à régler : les automatisations tournent et les connexions répondent.",
  fixApprovalsOne: "1 action attend ton approbation",
  fixApprovalsMany: "{n} actions attendent ton approbation",
  fixApprovalsCta: "Examiner",
  fixScheduleLine: "« {name} » a échoué {n} fois de suite",
  fixScheduleCta: "Vérifier",
  fixIntegrationLine: "La connexion à {provider} ne répond pas",
  fixIntegrationCta: "Reconnecter",
  fixRunLineOne: "{agent} : une exécution a échoué",
  fixRunLineMany: "{agent} : {n} exécutions ont échoué",
  fixRunCta: "Voir l'erreur",
};

const COPY: Record<string, DashboardOutcomesCopy> = {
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

export function dashboardOutcomesCopy(locale: string): DashboardOutcomesCopy {
  return COPY[locale] ?? en;
}
