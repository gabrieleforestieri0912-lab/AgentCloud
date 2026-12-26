/**
 * Testi della pagina impostazioni di un agente (/agents/[slug]/settings).
 * Modulo a parte come ./chat-tools: lingue core complete, le altre in inglese.
 */

import type { ActionGroupId } from "@/lib/agents/agent-settings";
import zh from "./translations/zh/agent-settings";
import ja from "./translations/ja/agent-settings";
import ru from "./translations/ru/agent-settings";
import fi from "./translations/fi/agent-settings";
import ro from "./translations/ro/agent-settings";
import hu from "./translations/hu/agent-settings";
import ar from "./translations/ar/agent-settings";
import sk from "./translations/sk/agent-settings";
import pl from "./translations/pl/agent-settings";
import el from "./translations/el/agent-settings";

type Level = { name: string; desc: string };

export type AgentSettingsCopy = {
  title: string;
  subtitle: string;
  scope: string;
  notOwned: string;
  nameTitle: string;
  nameHint: string;
  levelTitle: string;
  levelHint: string;
  levels: Record<"L0" | "L1" | "L2" | "L3", Level>;
  defaultBadge: string;
  promotion: string;
  actionsTitle: string;
  actionsHint: string;
  askFirst: string;
  actAndNotify: string;
  blocked: string;
  noActions: string;
  groups: Record<ActionGroupId, string>;
  budgetTitle: string;
  budgetHint: string;
  credits: string;
  steps: string;
  notifyTitle: string;
  notifyApprovals: string;
  notifyActions: string;
  notifySms: string;
  comingSoon: string;
  notifyTelegram: string;
  tgNeedsLink: string;
  tgTitle: string;
  tgHint: string;
  tgConnect: string;
  tgWaiting: string;
  tgConnected: string;
  tgDisconnect: string;
  smsPhoneTitle: string;
  smsPhoneHint: string;
  smsPhonePlaceholder: string;
  smsSendCode: string;
  smsCodeSent: string;
  smsCodeLabel: string;
  smsConfirm: string;
  smsChange: string;
  smsRemove: string;
  smsNeedsPhone: string;
  smsInvalidPhone: string;
  smsInvalidCode: string;
  smsRateLimited: string;
  save: string;
  saving: string;
  saved: string;
  error: string;
  loadError: string;
  openApprovals: string;
  openSchedules: string;
  settingsLink: string;
};

const it: AgentSettingsCopy = {
  title: "Impostazioni di {name}",
  subtitle: "Decidi quanto può fare da solo questo agente, quanto può spendere e quando avvisarti.",
  scope:
    "Valgono per il lavoro automatico: automazioni pianificate, «Esegui ora» e deleghe tra agenti. In chat sei tu a chiedere l'azione, quindi l'agente la esegue subito.",
  notOwned: "Questo agente non è ancora attivo sul tuo account: le impostazioni valgono da quando lo attivi.",
  nameTitle: "Nome dell'agente",
  nameHint: "Dagli un nome tuo: lo vedi solo tu. Lascia vuoto per usare quello standard.",
  levelTitle: "Livello di autonomia",
  levelHint: "Riguarda le azioni con effetti, come inviare email o modificare il negozio. Leggere e analizzare è sempre libero.",
  levels: {
    L0: { name: "Osserva", desc: "Non esegue azioni con effetti: ti racconta cosa avrebbe fatto." },
    L1: { name: "Propone", desc: "Prepara l'azione e aspetta la tua approvazione." },
    L2: { name: "Agisce e avvisa", desc: "Esegue l'azione e ti manda una notifica." },
    L3: { name: "Autonomo", desc: "Esegue da solo, entro il budget che imposti qui sotto." },
  },
  defaultBadge: "Predefinito",
  promotion: "Hai approvato 10 azioni di fila senza modifiche: puoi lasciarlo agire con la sola notifica.",
  actionsTitle: "Azioni che richiedono conferma",
  actionsHint: "Per ogni tipo di azione scegli se l'agente deve chiederti prima. Vince sul livello generale.",
  askFirst: "Chiedi prima",
  actAndNotify: "Agisci e avvisa",
  blocked: "Bloccata",
  noActions: "Questo agente legge e analizza soltanto: non ha azioni da confermare.",
  groups: {
    email: "Inviare o cancellare email",
    store: "Modificare il negozio (prodotti, sconti, magazzino)",
    sales: "Lead, preventivi e fatture",
    calendar: "Prenotare o cancellare eventi in calendario",
    sheets: "Scrivere nei fogli di calcolo",
    social: "Pubblicare post e rispondere alle recensioni",
    files: "Creare file, documenti ed eseguire codice",
    platform: "Collegare app e aggiungere al carrello",
  },
  budgetTitle: "Budget per esecuzione",
  budgetHint: "Un'esecuzione si ferma appena raggiunge uno di questi limiti.",
  credits: "Crediti massimi",
  steps: "Passi massimi",
  notifyTitle: "Notifiche",
  notifyApprovals: "Quando chiede un'approvazione (anche via email)",
  notifyActions: "Quando completa un'azione",
  notifySms: "Anche via SMS al mio telefono",
  comingSoon: "Prossimamente",
  notifyTelegram: "Anche su Telegram",
  tgNeedsLink: "Collega Telegram qui sotto per attivarlo.",
  tgTitle: "Telegram",
  tgHint: "Gratis. Una sola chat per tutti gli agenti: ognuno sceglie qui sopra se scriverti.",
  tgConnect: "Collega Telegram",
  tgWaiting: "Nel bot premi «Avvia», poi torna qui: il collegamento si completa da solo.",
  tgConnected: "Telegram collegato",
  tgDisconnect: "Scollega",
  smsPhoneTitle: "Telefono per gli SMS",
  smsPhoneHint: "Un solo numero per tutti gli agenti. Ogni agente sceglie qui sopra se scriverti.",
  smsPhonePlaceholder: "+39 333 123 4567",
  smsSendCode: "Invia codice",
  smsCodeSent: "Abbiamo mandato un codice di 6 cifre al {phone}.",
  smsCodeLabel: "Codice",
  smsConfirm: "Conferma",
  smsChange: "Cambia numero",
  smsRemove: "Rimuovi",
  smsNeedsPhone: "Collega un numero qui sotto per ricevere gli SMS.",
  smsInvalidPhone: "Scrivi il numero con il prefisso internazionale, es. +39.",
  smsInvalidCode: "Codice errato o scaduto. Richiedine uno nuovo.",
  smsRateLimited: "Troppi tentativi. Riprova tra un'ora.",
  save: "Salva",
  saving: "Salvataggio…",
  saved: "Salvato",
  error: "Non è stato possibile salvare. Riprova.",
  loadError: "Impostazioni non disponibili in questo momento.",
  openApprovals: "Approvazioni",
  openSchedules: "Automazioni",
  settingsLink: "Impostazioni",
};

const en: AgentSettingsCopy = {
  title: "{name} settings",
  subtitle: "Decide how much this agent can do on its own, how much it can spend and when to tell you.",
  scope:
    "These apply to automatic work: scheduled automations, “Run now” and hand-offs between agents. In chat you ask for the action yourself, so the agent runs it straight away.",
  notOwned: "This agent isn't active on your account yet: the settings apply once you activate it.",
  nameTitle: "Agent name",
  nameHint: "Give it a name of your own: only you see it. Leave empty to use the standard one.",
  levelTitle: "Autonomy level",
  levelHint: "It covers actions with effects, like sending email or changing your store. Reading and analysing is always allowed.",
  levels: {
    L0: { name: "Observe", desc: "Doesn't run actions with effects: tells you what it would have done." },
    L1: { name: "Propose", desc: "Prepares the action and waits for your approval." },
    L2: { name: "Act and notify", desc: "Runs the action and sends you a notification." },
    L3: { name: "Autonomous", desc: "Acts on its own, within the budget you set below." },
  },
  defaultBadge: "Default",
  promotion: "You approved 10 actions in a row without changes: you can let it act with a notification only.",
  actionsTitle: "Actions that need confirmation",
  actionsHint: "For each kind of action choose whether the agent should ask you first. This overrides the general level.",
  askFirst: "Ask first",
  actAndNotify: "Act and notify",
  blocked: "Blocked",
  noActions: "This agent only reads and analyses: it has no actions to confirm.",
  groups: {
    email: "Send or delete email",
    store: "Change the store (products, discounts, inventory)",
    sales: "Leads, quotes and invoices",
    calendar: "Book or delete calendar events",
    sheets: "Write to spreadsheets",
    social: "Publish posts and reply to reviews",
    files: "Create files and documents, run code",
    platform: "Connect apps and add to cart",
  },
  budgetTitle: "Budget per run",
  budgetHint: "A run stops as soon as it reaches one of these limits.",
  credits: "Maximum credits",
  steps: "Maximum steps",
  notifyTitle: "Notifications",
  notifyApprovals: "When it asks for an approval (also by email)",
  notifyActions: "When it completes an action",
  notifySms: "Also by text message to my phone",
  comingSoon: "Coming soon",
  notifyTelegram: "Also on Telegram",
  tgNeedsLink: "Connect Telegram below to turn this on.",
  tgTitle: "Telegram",
  tgHint: "Free. One chat for all your agents: each one chooses above whether to message you.",
  tgConnect: "Connect Telegram",
  tgWaiting: "In the bot, press “Start”, then come back here: it connects on its own.",
  tgConnected: "Telegram connected",
  tgDisconnect: "Disconnect",
  smsPhoneTitle: "Phone for text messages",
  smsPhoneHint: "One number for all your agents. Each agent chooses above whether to text you.",
  smsPhonePlaceholder: "+1 555 123 4567",
  smsSendCode: "Send code",
  smsCodeSent: "We sent a 6-digit code to {phone}.",
  smsCodeLabel: "Code",
  smsConfirm: "Confirm",
  smsChange: "Change number",
  smsRemove: "Remove",
  smsNeedsPhone: "Add a number below to get text messages.",
  smsInvalidPhone: "Enter the number with its country code, e.g. +1.",
  smsInvalidCode: "Wrong or expired code. Request a new one.",
  smsRateLimited: "Too many attempts. Try again in an hour.",
  save: "Save",
  saving: "Saving…",
  saved: "Saved",
  error: "Couldn't save. Please try again.",
  loadError: "Settings aren't available right now.",
  openApprovals: "Approvals",
  openSchedules: "Automations",
  settingsLink: "Settings",
};

const es: AgentSettingsCopy = {
  title: "Ajustes de {name}",
  subtitle: "Decide cuánto puede hacer solo este agente, cuánto puede gastar y cuándo avisarte.",
  scope:
    "Se aplican al trabajo automático: automatizaciones programadas, «Ejecutar ahora» y delegaciones entre agentes. En el chat eres tú quien pide la acción, así que el agente la ejecuta enseguida.",
  notOwned: "Este agente aún no está activo en tu cuenta: los ajustes se aplicarán cuando lo actives.",
  nameTitle: "Nombre del agente",
  nameHint: "Ponle un nombre propio: solo lo ves tú. Déjalo vacío para usar el estándar.",
  levelTitle: "Nivel de autonomía",
  levelHint: "Afecta a las acciones con efectos, como enviar correos o modificar la tienda. Leer y analizar siempre está permitido.",
  levels: {
    L0: { name: "Observa", desc: "No ejecuta acciones con efectos: te cuenta lo que habría hecho." },
    L1: { name: "Propone", desc: "Prepara la acción y espera tu aprobación." },
    L2: { name: "Actúa y avisa", desc: "Ejecuta la acción y te envía una notificación." },
    L3: { name: "Autónomo", desc: "Actúa solo, dentro del presupuesto que fijes abajo." },
  },
  defaultBadge: "Predeterminado",
  promotion: "Has aprobado 10 acciones seguidas sin cambios: puedes dejar que actúe solo con notificación.",
  actionsTitle: "Acciones que requieren confirmación",
  actionsHint: "Para cada tipo de acción elige si el agente debe preguntarte antes. Prevalece sobre el nivel general.",
  askFirst: "Preguntar antes",
  actAndNotify: "Actuar y avisar",
  blocked: "Bloqueada",
  noActions: "Este agente solo lee y analiza: no tiene acciones que confirmar.",
  groups: {
    email: "Enviar o eliminar correos",
    store: "Modificar la tienda (productos, descuentos, inventario)",
    sales: "Leads, presupuestos y facturas",
    calendar: "Reservar o eliminar eventos del calendario",
    sheets: "Escribir en hojas de cálculo",
    social: "Publicar posts y responder reseñas",
    files: "Crear archivos y documentos, ejecutar código",
    platform: "Conectar apps y añadir al carrito",
  },
  budgetTitle: "Presupuesto por ejecución",
  budgetHint: "Una ejecución se detiene en cuanto alcanza uno de estos límites.",
  credits: "Créditos máximos",
  steps: "Pasos máximos",
  notifyTitle: "Notificaciones",
  notifyApprovals: "Cuando pide una aprobación (también por correo)",
  notifyActions: "Cuando completa una acción",
  notifySms: "También por SMS a mi teléfono",
  comingSoon: "Próximamente",
  notifyTelegram: "También en Telegram",
  tgNeedsLink: "Conecta Telegram abajo para activarlo.",
  tgTitle: "Telegram",
  tgHint: "Gratis. Un solo chat para todos los agentes: cada uno elige arriba si escribirte.",
  tgConnect: "Conectar Telegram",
  tgWaiting: "En el bot pulsa «Iniciar» y vuelve aquí: se conecta solo.",
  tgConnected: "Telegram conectado",
  tgDisconnect: "Desconectar",
  smsPhoneTitle: "Teléfono para los SMS",
  smsPhoneHint: "Un solo número para todos los agentes. Cada agente elige arriba si escribirte.",
  smsPhonePlaceholder: "+34 612 345 678",
  smsSendCode: "Enviar código",
  smsCodeSent: "Hemos enviado un código de 6 cifras al {phone}.",
  smsCodeLabel: "Código",
  smsConfirm: "Confirmar",
  smsChange: "Cambiar número",
  smsRemove: "Quitar",
  smsNeedsPhone: "Añade un número abajo para recibir SMS.",
  smsInvalidPhone: "Escribe el número con el prefijo internacional, p. ej. +34.",
  smsInvalidCode: "Código incorrecto o caducado. Pide uno nuevo.",
  smsRateLimited: "Demasiados intentos. Vuelve a probar en una hora.",
  save: "Guardar",
  saving: "Guardando…",
  saved: "Guardado",
  error: "No se pudo guardar. Inténtalo de nuevo.",
  loadError: "Los ajustes no están disponibles ahora.",
  openApprovals: "Aprobaciones",
  openSchedules: "Automatizaciones",
  settingsLink: "Ajustes",
};

const de: AgentSettingsCopy = {
  title: "Einstellungen für {name}",
  subtitle: "Lege fest, wie viel dieser Agent selbst tun darf, wie viel er ausgeben darf und wann er dich benachrichtigt.",
  scope:
    "Gilt für automatische Arbeit: geplante Automatisierungen, „Jetzt ausführen“ und Übergaben zwischen Agenten. Im Chat forderst du die Aktion selbst an, daher führt der Agent sie sofort aus.",
  notOwned: "Dieser Agent ist in deinem Konto noch nicht aktiv: Die Einstellungen gelten, sobald du ihn aktivierst.",
  nameTitle: "Name des Agenten",
  nameHint: "Gib ihm einen eigenen Namen: Nur du siehst ihn. Leer lassen für den Standardnamen.",
  levelTitle: "Autonomiestufe",
  levelHint: "Betrifft Aktionen mit Wirkung, etwa E-Mails senden oder den Shop ändern. Lesen und Analysieren ist immer erlaubt.",
  levels: {
    L0: { name: "Beobachten", desc: "Führt keine Aktionen mit Wirkung aus: sagt dir, was er getan hätte." },
    L1: { name: "Vorschlagen", desc: "Bereitet die Aktion vor und wartet auf deine Freigabe." },
    L2: { name: "Handeln und melden", desc: "Führt die Aktion aus und schickt dir eine Benachrichtigung." },
    L3: { name: "Autonom", desc: "Handelt selbstständig, innerhalb des Budgets unten." },
  },
  defaultBadge: "Standard",
  promotion: "Du hast 10 Aktionen in Folge ohne Änderung freigegeben: Du kannst ihn mit reiner Benachrichtigung handeln lassen.",
  actionsTitle: "Aktionen mit Bestätigung",
  actionsHint: "Wähle für jede Art von Aktion, ob der Agent vorher fragen soll. Das hat Vorrang vor der allgemeinen Stufe.",
  askFirst: "Vorher fragen",
  actAndNotify: "Handeln und melden",
  blocked: "Gesperrt",
  noActions: "Dieser Agent liest und analysiert nur: Es gibt keine Aktionen zu bestätigen.",
  groups: {
    email: "E-Mails senden oder löschen",
    store: "Shop ändern (Produkte, Rabatte, Lager)",
    sales: "Leads, Angebote und Rechnungen",
    calendar: "Kalendertermine buchen oder löschen",
    sheets: "In Tabellen schreiben",
    social: "Beiträge veröffentlichen und auf Bewertungen antworten",
    files: "Dateien und Dokumente erstellen, Code ausführen",
    platform: "Apps verbinden und in den Warenkorb legen",
  },
  budgetTitle: "Budget pro Ausführung",
  budgetHint: "Eine Ausführung stoppt, sobald sie eine dieser Grenzen erreicht.",
  credits: "Maximale Credits",
  steps: "Maximale Schritte",
  notifyTitle: "Benachrichtigungen",
  notifyApprovals: "Wenn er eine Freigabe anfragt (auch per E-Mail)",
  notifyActions: "Wenn er eine Aktion abschließt",
  notifySms: "Auch per SMS an mein Telefon",
  comingSoon: "Demnächst",
  notifyTelegram: "Auch über Telegram",
  tgNeedsLink: "Verbinde Telegram unten, um das zu aktivieren.",
  tgTitle: "Telegram",
  tgHint: "Kostenlos. Ein Chat für alle Agenten: Jeder entscheidet oben, ob er dir schreibt.",
  tgConnect: "Telegram verbinden",
  tgWaiting: "Drück im Bot auf „Starten“ und komm dann zurück: Die Verbindung klappt von selbst.",
  tgConnected: "Telegram verbunden",
  tgDisconnect: "Trennen",
  smsPhoneTitle: "Telefon für SMS",
  smsPhoneHint: "Eine Nummer für alle Agenten. Jeder Agent entscheidet oben, ob er dir schreibt.",
  smsPhonePlaceholder: "+49 151 2345 6789",
  smsSendCode: "Code senden",
  smsCodeSent: "Wir haben einen 6-stelligen Code an {phone} gesendet.",
  smsCodeLabel: "Code",
  smsConfirm: "Bestätigen",
  smsChange: "Nummer ändern",
  smsRemove: "Entfernen",
  smsNeedsPhone: "Füge unten eine Nummer hinzu, um SMS zu erhalten.",
  smsInvalidPhone: "Gib die Nummer mit Ländervorwahl ein, z. B. +49.",
  smsInvalidCode: "Falscher oder abgelaufener Code. Fordere einen neuen an.",
  smsRateLimited: "Zu viele Versuche. Versuch es in einer Stunde erneut.",
  save: "Speichern",
  saving: "Wird gespeichert…",
  saved: "Gespeichert",
  error: "Speichern fehlgeschlagen. Bitte erneut versuchen.",
  loadError: "Einstellungen sind gerade nicht verfügbar.",
  openApprovals: "Freigaben",
  openSchedules: "Automatisierungen",
  settingsLink: "Einstellungen",
};

const fr: AgentSettingsCopy = {
  title: "Réglages de {name}",
  subtitle: "Décidez ce que cet agent peut faire seul, combien il peut dépenser et quand vous prévenir.",
  scope:
    "Ils s'appliquent au travail automatique : automatisations planifiées, « Exécuter maintenant » et délégations entre agents. Dans le chat, c'est vous qui demandez l'action, l'agent l'exécute donc tout de suite.",
  notOwned: "Cet agent n'est pas encore actif sur votre compte : les réglages s'appliqueront dès son activation.",
  nameTitle: "Nom de l'agent",
  nameHint: "Donnez-lui un nom à vous : vous seul le voyez. Laissez vide pour garder le nom standard.",
  levelTitle: "Niveau d'autonomie",
  levelHint: "Il concerne les actions avec effets, comme envoyer des e-mails ou modifier la boutique. Lire et analyser est toujours permis.",
  levels: {
    L0: { name: "Observe", desc: "N'exécute aucune action avec effets : vous dit ce qu'il aurait fait." },
    L1: { name: "Propose", desc: "Prépare l'action et attend votre approbation." },
    L2: { name: "Agit et prévient", desc: "Exécute l'action et vous envoie une notification." },
    L3: { name: "Autonome", desc: "Agit seul, dans la limite du budget fixé ci-dessous." },
  },
  defaultBadge: "Par défaut",
  promotion: "Vous avez approuvé 10 actions d'affilée sans modification : vous pouvez le laisser agir avec une simple notification.",
  actionsTitle: "Actions à confirmer",
  actionsHint: "Pour chaque type d'action, choisissez si l'agent doit vous demander d'abord. Prime sur le niveau général.",
  askFirst: "Demander d'abord",
  actAndNotify: "Agir et prévenir",
  blocked: "Bloquée",
  noActions: "Cet agent lit et analyse uniquement : il n'a aucune action à confirmer.",
  groups: {
    email: "Envoyer ou supprimer des e-mails",
    store: "Modifier la boutique (produits, remises, stock)",
    sales: "Prospects, devis et factures",
    calendar: "Réserver ou supprimer des événements d'agenda",
    sheets: "Écrire dans les feuilles de calcul",
    social: "Publier des posts et répondre aux avis",
    files: "Créer des fichiers et documents, exécuter du code",
    platform: "Connecter des apps et ajouter au panier",
  },
  budgetTitle: "Budget par exécution",
  budgetHint: "Une exécution s'arrête dès qu'elle atteint l'une de ces limites.",
  credits: "Crédits maximum",
  steps: "Étapes maximum",
  notifyTitle: "Notifications",
  notifyApprovals: "Quand il demande une approbation (aussi par e-mail)",
  notifyActions: "Quand il termine une action",
  notifySms: "Aussi par SMS sur mon téléphone",
  comingSoon: "Bientôt",
  notifyTelegram: "Aussi sur Telegram",
  tgNeedsLink: "Connecte Telegram ci-dessous pour l'activer.",
  tgTitle: "Telegram",
  tgHint: "Gratuit. Un seul chat pour tous les agents : chacun choisit ci-dessus s'il t'écrit.",
  tgConnect: "Connecter Telegram",
  tgWaiting: "Dans le bot, appuie sur « Démarrer », puis reviens ici : la connexion se fait toute seule.",
  tgConnected: "Telegram connecté",
  tgDisconnect: "Déconnecter",
  smsPhoneTitle: "Téléphone pour les SMS",
  smsPhoneHint: "Un seul numéro pour tous les agents. Chaque agent choisit ci-dessus s'il t'écrit.",
  smsPhonePlaceholder: "+33 6 12 34 56 78",
  smsSendCode: "Envoyer le code",
  smsCodeSent: "Nous avons envoyé un code à 6 chiffres au {phone}.",
  smsCodeLabel: "Code",
  smsConfirm: "Confirmer",
  smsChange: "Changer de numéro",
  smsRemove: "Retirer",
  smsNeedsPhone: "Ajoute un numéro ci-dessous pour recevoir des SMS.",
  smsInvalidPhone: "Saisis le numéro avec l'indicatif du pays, par ex. +33.",
  smsInvalidCode: "Code erroné ou expiré. Demandes-en un nouveau.",
  smsRateLimited: "Trop de tentatives. Réessaie dans une heure.",
  save: "Enregistrer",
  saving: "Enregistrement…",
  saved: "Enregistré",
  error: "Impossible d'enregistrer. Réessayez.",
  loadError: "Réglages indisponibles pour le moment.",
  openApprovals: "Approbations",
  openSchedules: "Automatisations",
  settingsLink: "Réglages",
};

const COPY: Record<string, AgentSettingsCopy> = {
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

export function agentSettingsCopy(locale: string): AgentSettingsCopy {
  return COPY[locale] ?? en;
}
