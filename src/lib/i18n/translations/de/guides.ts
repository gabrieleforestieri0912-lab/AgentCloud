import type { IntegrationGuide } from "../../../integrations/guides";

const GOOGLE_UNVERIFIED = "Wenn Google „nicht überprüfte App“ anzeigt: Klicke auf „Erweitert“ → „AgentCloud öffnen“ (Advanced → Go to AgentCloud), um sicher fortzufahren.";

const copy: Record<string, IntegrationGuide> = {
  shopify: {
    provider: "shopify",
    whatItDoes: "Verbinde deinen Shop: Der Agent liest Produkte, erstellt Warenkörbe und prüft Bestellungen.",
    time: "2 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Halte die Adresse deines Shops bereit: z. B. dein-shop.myshopify.com. Du musst Admin des Shops sein." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → gib die Domain ein → autorisiere auf Shopify (ein Klick)." },
      { title: "Ausprobieren", desc: "Komm hierher zurück: Du siehst „Verbunden“. Bitte den Agenten: Suche ein Produkt oder erstelle einen Warenkorb." },
    ],
    needHelp: "Wenn ein Fehler erscheint, prüfe die Domain und ob die AgentCloud-App genehmigt ist.",
  },
  github: {
    provider: "github",
    whatItDoes: "Verbinde GitHub: Der Agent liest Repos, PRs und Issues.",
    time: "1 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Du brauchst ein GitHub-Konto. Melde dich vor dem Verbinden auf github.com an." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → autorisiere AgentCloud auf GitHub → komm hierher zurück." },
      { title: "Ausprobieren", desc: "Verbunden. Schreib: Liste meine Repos auf oder erstelle ein Issue." },
    ],
  },
  clickup: {
    provider: "clickup",
    whatItDoes: "Verbinde ClickUp: Der Agent erstellt Aufgaben und organisiert deine Projekte.",
    time: "2 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Du brauchst ein ClickUp-Konto: Auch der Free-Plan reicht. Melde dich zuerst auf clickup.com an." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → wähle den Workspace, den du autorisieren willst → komm hierher zurück." },
      { title: "Ausprobieren", desc: "Verbunden. Schreib: Erstelle eine Testaufgabe in meinem Space." },
    ],
  },
  asana: {
    provider: "asana",
    whatItDoes: "Verbinde Asana: Der Agent erstellt Aufgaben und aktualisiert Projekte.",
    time: "2 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Du brauchst ein Asana-Konto. Melde dich zuerst auf app.asana.com an." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → autorisiere AgentCloud auf Asana → komm hierher zurück." },
      { title: "Ausprobieren", desc: "Verbunden. Schreib: Erstelle eine Testaufgabe in meinem Projekt." },
    ],
  },
  gmail: {
    provider: "gmail",
    whatItDoes: "Verbinde deine E-Mails: Der Agent liest, sortiert und entwirft Antworten.",
    time: "1 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Nutze dein Google-Konto. Du musst kein Passwort kopieren." },
      { title: "Verbinden", desc: "Klicke auf „Google verbinden“ → erlaube Gmail und Calendar (Google-Fenster)." },
      { title: "Ausprobieren", desc: "Du siehst die verbundene E-Mail-Adresse. Schreib: Sortiere die E-Mails von heute." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googlecalendar: {
    provider: "googlecalendar",
    whatItDoes: "Verbinde deinen Kalender: Der Agent bucht Termine und prüft die Verfügbarkeit.",
    time: "1 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Dasselbe Google-Konto wie bei Gmail. Ein Konto genügt." },
      { title: "Verbinden", desc: "Klicke auf „Google verbinden“ → erlaube den Zugriff auf den Kalender." },
      { title: "Ausprobieren", desc: "Verbunden. Probier: Trage morgen um 15 Uhr einen Termin ein." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  hubspot: {
    provider: "hubspot",
    whatItDoes: "Verbinde dein CRM: Der Agent liest und erstellt Kontakte.",
    time: "2 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Du brauchst ein HubSpot-Konto (das kostenlose reicht). Melde dich zuerst an." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → wähle das HubSpot-Konto → autorisiere." },
      { title: "Ausprobieren", desc: "Verbunden. Bitte Lead Capture: Erstelle einen Testkontakt." },
    ],
  },
  notion: {
    provider: "notion",
    whatItDoes: "Verbinde deine Notion-Seiten: Der Agent liest, erstellt und aktualisiert Dokumente.",
    time: "2 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Öffne Notion und halte deinen Workspace bereit." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → wähle die Seiten, die du teilen willst → erlaube den Zugriff." },
      { title: "Ausprobieren", desc: "Verbunden. Schreib: Erstelle in Notion eine Notiz mit der Zusammenfassung von heute." },
    ],
    needHelp: "Wenn du keine Seiten siehst, teile sie in Notion mit der AgentCloud-Integration.",
  },
  googlesheets: {
    provider: "googlesheets",
    whatItDoes: "Verbinde Google Sheets: Der Agent liest, schreibt und erstellt Berichte.",
    time: "1 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Ein Google-Konto. Du musst keine Dateien hochladen." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → erlaube Sheets (Tabellen) bei Google." },
      { title: "Ausprobieren", desc: "Verbunden. Probier: Lies die letzte Zeile meiner Verkaufstabelle." },
    ],
  },
  slack: {
    provider: "slack",
    whatItDoes: "Verbinde Slack: Der Agent sendet Benachrichtigungen an dein Team.",
    time: "2 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Du musst Admin sein oder auf Slack Apps hinzufügen dürfen." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → wähle den Workspace → autorisiere den Bot." },
      { title: "Ausprobieren", desc: "Verbunden. Schreib: Informiere das Team auf Slack über den neuen Lead." },
    ],
  },
  googledrive: {
    provider: "googledrive",
    whatItDoes: "Verbinde Google Drive: Der Agent findet deine Dateien und liest ihren Inhalt.",
    time: "1 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Ein Google-Konto. Du musst keine Dateien hochladen." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → autorisiere Google Drive. Du siehst zwei Punkte: Dateien lesen und Dateien erstellen." },
      { title: "Ausprobieren", desc: "Verbunden. Schreib: Finde mein Budget-Dokument und fasse es zusammen." },
    ],
    needHelp: "Wenn eine Datei nicht erscheint, prüfe, ob sie im Papierkorb liegt und ob der Agent Leserechte hat.",
  },
  airtable: {
    provider: "airtable",
    whatItDoes: "Verbinde Airtable: Der Agent liest deine Bases, Tabellen und Datensätze.",
    time: "2 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Ein Airtable-Konto. Mindestens eine Base muss mit der Integration geteilt sein." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → autorisiere auf Airtable → wähle die Bases, die du teilen willst." },
      { title: "Ausprobieren", desc: "Verbunden. Frag: Wie viele Tabellen hat meine CRM-Base? Dann: Liste die Datensätze mit Status: Offen auf." },
    ],
    needHelp: "Wenn eine Base nicht erscheint, denk daran, dass sie mit der Integration geteilt sein muss: Öffne die Base → „Share“ → füge die Integration hinzu.",
  },
  trello: {
    provider: "trello",
    whatItDoes: "Verbinde Trello: Der Agent liest deine Boards und Karten samt Fälligkeiten.",
    time: "1 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Ein Trello-Konto. Du musst nichts vorbereiten: einfach autorisieren." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → autorisiere auf Trello → „Erlauben“ (Allow). Die Verbindung gilt 30 Tage." },
      { title: "Ausprobieren", desc: "Verbunden. Frag: Welche Boards habe ich? Dann: Liste die Karten auf, die diese Woche fällig sind." },
    ],
    needHelp: "Das Trello-Token läuft nach 30 Tagen ab und verlängert sich nicht von selbst: Wenn der Agent dir sagt, dass die Verbindung abgelaufen ist, klicke erneut auf „Verbinden“.",
  },
  woocommerce: {
    provider: "woocommerce",
    whatItDoes: "Verbinde WooCommerce: Der Agent liest Produkte, Bestellungen und Kunden deines Shops.",
    time: "3 Min.",
    steps: [
      {
        title: "Vorbereiten",
        desc: "Prüfe zwei Dinge, sonst startet es nicht. 1) Einstellungen → Permalinks (Settings → Permalinks): Wähle etwas anderes als „Einfach“ (Plain), sonst existiert die Autorisierungsadresse nicht und WooCommerce antwortet mit 404. 2) Genehmige als Administrator oder Shop-Manager des Shops: Mit einer niedrigeren Rolle meldet WooCommerce, dass dir die Berechtigung fehlt, und zeigt nichts an.",
      },
      {
        title: "Verbinden",
        desc: "Füge unten NUR die Domain deines Shops ein (https://dein-shop.de, ohne /wp-admin) und klicke auf den Button. Du wirst zu WooCommerce weitergeleitet und siehst dort, dass AgentCloud sich mit deinem Shop verbinden möchte, nur mit Leserechten: Prüfe, dass darunter die Domain www.agentcloud.agency steht, und klicke auf „Genehmigen“ (Approve). Du gibst hier keinen Schlüssel ein: WooCommerce erzeugt die Zugangsdaten und sendet sie uns nach der Genehmigung.",
      },
      { title: "Ausprobieren", desc: "Verbunden. Frag: Welche Bestellungen sind in Bearbeitung? Dann: Liste die ausverkauften Produkte auf. Wenn die Karte bei „Freigabe erhalten“ stehen bleibt, lade die Seite neu: Die Zugangsdaten kommen mit einer separaten Anfrage." },
    ],
    needHelp: "Wenn das Autorisierungsfenster nicht erscheint: Prüfe die Permalinks (Einstellungen → Permalinks (Settings → Permalinks), nicht „Einfach“ (Plain)) und die Rolle der genehmigenden Person (Administrator oder Shop-Manager erforderlich). Wenn die Genehmigung klappt, die Karte aber wartet, sind die Zugangsdaten noch nicht angekommen: Lade die Seite neu.",
  },
  mailchimp: {
    provider: "mailchimp",
    whatItDoes: "Verbinde Mailchimp: Der Agent liest deine Zielgruppen, Statistiken und Kampagnen.",
    time: "2 Min.",
    steps: [
      {
        title: "Vorbereiten",
        desc: "Öffne in Mailchimp Account → Extras → OAuth2 → registriere eine Integration. Kopiere API Key und Client Secret.",
      },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → autorisiere auf Mailchimp. Du brauchst keinen bezahlten Plan." },
      { title: "Ausprobieren", desc: "Verbunden. Frag: Wie viele Personen sind in meiner Zielgruppe? Dann: Wie lief die letzte Kampagne?" },
    ],
    needHelp: "Wenn eine Zielgruppe nicht erscheint, braucht die OAuth2-Integration die Berechtigung „Read-Write“. Kontakte nur mit ausdrücklicher Einwilligung; das Planen und Senden von Kampagnen erfordert immer deine Freigabe im Chat und wird blockiert, wenn die Compliance-Prüfung rot ist.",
  },
  googledocs: {
    provider: "googledocs",
    whatItDoes: "Verbinde Google Docs: Der Agent erstellt Dokumente und fügt Inhalte und Tabellen hinzu.",
    time: "1 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Du brauchst ein Google-Konto. Du musst keine Dateien hochladen." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → erlaube Docs (nur von der App erstellte Dateien und die, die du öffnest). Kein Zugriff auf dein gesamtes Drive." },
      { title: "Ausprobieren", desc: "Verbunden. Schreib: Erstelle ein Dokument mit dem Bericht von heute. Im Chat kannst du eine Datei auch mit „In Google Docs speichern“ sichern." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleforms: {
    provider: "googleforms",
    whatItDoes: "Verbinde Google Forms: Der Agent erstellt Lead-Formulare, fügt Fragen hinzu und liest Antworten.",
    time: "1 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Du brauchst ein Google-Konto. Überlege dir Titel und Fragen des Formulars." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → erlaube Formulare und Antworten (Antworten nur lesend)." },
      { title: "Ausprobieren", desc: "Verbunden. Schreib: Erstelle ein Kontaktformular mit Name, E-Mail und Nachricht. Jedes Formular enthält den Datenschutzhinweis." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleanalytics: {
    provider: "googleanalytics",
    whatItDoes: "Verbinde Google Analytics: Der Agent liest Traffic, Top-Seiten und Conversions (nur lesend).",
    time: "2 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Du brauchst ein Google-Konto mit Zugriff auf eine GA4-Property. Öffne analytics.google.com, um das zu prüfen." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → erlaube das Lesen der Analytics-Daten (nur lesend, keine Änderungen)." },
      { title: "Ausprobieren", desc: "Verbunden. Frag: Welche Properties siehst du? Dann: Wie war der Traffic in den letzten 28 Tagen?" },
    ],
    needHelp: "Wenn du keine Properties siehst, braucht das verbundene Google-Konto Zugriff auf die Property in GA4 (Verwaltung → Zugriffsverwaltung (Admin → Access management)). Es werden nur aggregierte Daten angezeigt.",
  },
  microsoftoutlook: {
    provider: "microsoftoutlook",
    whatItDoes: "Verbinde Outlook: Der Agent liest E-Mails, entwirft Antworten und verwaltet deinen Microsoft-Kalender.",
    time: "2 Min.",
    steps: [
      { title: "Vorbereiten", desc: "Du brauchst ein Microsoft-Konto (auch ein kostenloses von outlook.com reicht). Melde dich vor dem Verbinden auf outlook.com an." },
      { title: "Verbinden", desc: "Klicke auf „Verbinden“ → melde dich bei Microsoft an → erlaube E-Mail und Kalender (nur diese, keine Dateien). Du kannst es auch verbinden, wenn du Microsoft 365 schon für Dokumente nutzt: Es sind zwei getrennte Einwilligungen." },
      { title: "Ausprobieren", desc: "Verbunden. Frag: Habe ich ungelesene E-Mails? Dann: Erstelle morgen um 15 Uhr einen Termin. Vor dem Senden einer E-Mail wirst du im Chat immer um deine Freigabe gebeten." },
    ],
    needHelp: "Wenn ein Berechtigungsfehler erscheint, verbinde Microsoft Outlook auf dieser Seite (Microsoft 365 für Dateien reicht nicht). Wenn Microsoft eine Administratoreinwilligung verlangt, ist sie in deinem Tenant vorgeschrieben: Wende dich an deine IT-Administration.",
  },
};

export default copy;
