/**
 * Deutsches Overlay des Agenten-Katalogs (Slug → lokalisierte Anzeigefelder).
 *
 * Der kanonische Inhalt lebt in `src/lib/agents.ts` auf Englisch; diese Daten
 * überschreiben ihn über `localizeAgent()`, wenn die aktive Sprache Deutsch
 * ist. Das Badge steht hier bewusst NICHT: Es ist eine kanonische
 * Agenten-Eigenschaft und wird von `localizeBadge()` in `./agentCatalog.ts`
 * übersetzt.
 */
import type { AgentLocalization } from "./agentCatalog";

export const AGENT_LOCALIZATIONS_DE: Record<string, AgentLocalization> = {
  "email-manager": {
    name: "E-Mail-Management-Agent",
    shortName: "E-Mail-Management-Agent",
    category: "Business & Betrieb",
    description:
      "Bring Ordnung ins Postfach, verpasse nie eine wichtige Verpflichtung und erhalte eine tägliche Zusammenfassung.",
    longDescription:
      "Der E-Mail-Manager-Agent bringt Ordnung in dein Postfach und behält jede Verpflichtung im Blick. Er sortiert eingehende Nachrichten, kennzeichnet und archiviert, was zählt, schreibt klare Antwortentwürfe zum Freigeben und erspürt Fristen, Besprechungen und Follow-ups in den Konversationen – und macht daraus nachverfolgbare Aufgaben mit Erinnerungen. Er fasst den Tag in einem kurzen Digest zusammen, weist auf Entscheidungen hin und verfolgt jedes Follow-up bis zum Abschluss. Verbunden mit Gmail, Google Kalender, Outlook und Slack spart er dir jede Woche Stunden an E-Mail-Verwaltung: Antworte auf das, was zählt – und kein wichtiger Termin entgeht dir.",
    industry: "Gründer, Führungskräfte und Fachleute",
    tasks: [
      "Postfach-Sortierung",
      "Antwortentwürfe",
      "Verpflichtungs-Tracking",
      "Tägliche E-Mail-Zusammenfassung",
    ],
    workflow: [
      "Analysiert das Postfach",
      "Sortiert und archiviert",
      "Verfolgt Verpflichtungen",
      "Liefert die Zusammenfassung",
    ],
  },
  "business-manager": {
    name: "Business-Management-Agent",
    shortName: "Business-Agent",
    category: "Business & Betrieb",
    description:
      "Ein COO im Chat: Berichte, Planung und Entscheidungsunterstützung.",
    longDescription:
      "Der Business-Manager-Agent fungiert als Stabschef für Unternehmer und Gründer. Er liest deine operativen Daten, erstellt Führungsberichte, koordiniert die Arbeit zwischen Teams und unterstützt Planung und Entscheidungen. Verbunden mit Google Kalender, Gmail, Sheets und Slack verwandelt er verstreute Tabellen und Status-Updates in ein klares Bild deines Geschäfts – damit Führungskräfte Zahlen und Erzählung haben, um schneller zu entscheiden und das Unternehmen wachsen zu lassen, ohne etwas auf der Strecke zu lassen.",
    industry: "KMU und Gründer",
    tasks: [
      "Führungsberichte",
      "Analyse operativer Daten",
      "Abteilungsübergreifende Koordination",
      "Strategische Empfehlungen",
    ],
    workflow: [
      "Synchronisiert Sheets + Kalender",
      "Analysiert KPIs",
      "Erstellt den Führungsbericht",
      "Schlägt Prioritäten vor",
    ],
  },
  "seo-agent": {
    name: "SEO-Content-Agent",
    shortName: "SEO-Agent",
    category: "Marketing & Vertrieb",
    description:
      "Schreibt strukturierte, keyword-optimierte Artikel, die wirklich ranken.",
    longDescription:
      "Der SEO-Content-Agent recherchiert Themen, analysiert, wofür sich Wettbewerber positionieren, und produziert vollständige, für Keywords optimierte Artikel. Er plant die H1/H2-Struktur, bindet Ziel-Keywords natürlich ein und ergänzt automatisch Meta-Beschreibungen und interne Links. Verbunden mit Google Analytics, Google Docs und Notion hilft er dem Content-Team, mehr zu veröffentlichen, schneller zu ranken und besser zu konvertieren – mit jedem Beitrag, der auf eine echte Suchabsicht ausgerichtet ist.",
    industry: "Content-Marketing-Teams",
    tasks: [
      "Keyword-Recherche",
      "Wettbewerbsanalyse",
      "Artikel erstellen",
      "Meta-Optimierung",
    ],
    workflow: [
      "Findet die Keywords",
      "Untersucht die Konkurrenz",
      "Schreibt den Artikel",
      "Optimiert die Metadaten",
    ],
  },
  "personal-assistant": {
    name: "Agent für persönliche Organisation",
    shortName: "Organisations-Agent",
    category: "Business & Betrieb",
    description:
      "Plant deinen Tag, räumt deine To-do-Liste ab und holt dir jede Woche Stunden zurück.",
    longDescription:
      "Der Persönliche Assistent organisiert deinen Tag wie eine großartige Assistenz. Er plant den Kalender, verwaltet To-do-Listen, fasst Notizen und Dokumente zusammen, blockt Zeit für Tiefenarbeit und schlägt proaktiv vor, womit du zuerst beginnen solltest. Verbunden mit Google Kalender, Gmail, Notion und Slack hält er vielbeschäftigte Profis und Solopreneure auf Kurs – und holt dir mehrere Stunden pro Woche zurück, indem er dir die kleinen organisatorischen Abläufe des Alltags abnimmt.",
    industry: "Fachleute und Solopreneure",
    tasks: [
      "Tagesplanung",
      "Aufgabenverwaltung",
      "Recherche und Zusammenfassung",
      "Entwürfe und Dokumente",
    ],
    workflow: [
      "Hört die Anfrage",
      "Organisiert die Aufgaben",
      "Führt mit den Tools aus",
      "Schlägt nächste Schritte vor",
    ],
  },
  "calendar-booking": {
    name: "Terminbuchungs-Agent",
    shortName: "Termin-Agent",
    category: "Business & Betrieb",
    description:
      "Findet freie Zeiten, bucht Meetings und versendet die Einladungen automatisch.",
    longDescription:
      "Der Terminbuchungs-Agent übernimmt die Planung von Anfang bis Ende. Er sucht die Verfügbarkeit in den Kalendern der Teilnehmer, schlägt die besten Zeitfenster vor, bucht das Meeting, bestätigt die Teilnehmer und fügt den Video-Link hinzu. Verbunden mit Google Kalender, Outlook und Slack beendet er das endlose Hin und Her um „Wann passt es dir?“ – eine echte Zeitersparnis für beratenden Vertrieb, Dienstleistungen und jedes Team, das von gebuchten Calls lebt.",
    industry: "Planungs- und Meeting-Teams",
    tasks: [
      "Verfügbarkeit prüfen",
      "Zeitfenster vorschlagen",
      "Termine buchen",
      "Automatische Video-Links",
    ],
    workflow: [
      "Prüft die Verfügbarkeit",
      "Schlägt Zeitfenster vor",
      "Bestätigt die Details",
      "Bucht und bestätigt",
    ],
  },
  "lead-capture": {
    name: "Lead-Capture-Agent",
    shortName: "Lead-Capture-Agent",
    category: "Marketing & Vertrieb",
    description:
      "Fängt jeden Lead ein, reichert ihn an und benachrichtigt den Vertrieb in Sekunden.",
    longDescription:
      "Der Lead-Capture-Agent lässt keinen Interessenten entkommen. Er sammelt Daten aus Formularen, Chat und Website, reichert Kontakte mit Firmen- und Kontextinformationen an und alarmiert das Vertriebsteam per Slack mit dem empfohlenen nächsten Schritt. Verbunden mit Slack, HubSpot, Google Sheets und Google Forms macht er deine Lead-Quellen zu einer immer aktiven Pipeline – so reagiert der Vertrieb sofort und keine eingehende Anfrage bleibt unbeantwortet.",
    industry: "Vertrieb und Lead-Generierung",
    tasks: [
      "Lead-Erfassung",
      "Kontakt-Anreicherung",
      "Benachrichtigung des Vertriebs",
      "Lead-Zusammenfassung",
    ],
    workflow: [
      "Identifiziert den Lead",
      "Validiert die Daten",
      "Reichert den Kontakt an",
      "Benachrichtigt den Vertrieb",
    ],
  },
  "support-agent": {
    name: "Support-Agent",
    shortName: "Support-Agent",
    category: "Kundenservice",
    description:
      "Beantwortet jeden Ticket rund um die Uhr und eskaliert nur, was einen Menschen braucht.",
    longDescription:
      "Der Support-Agent löst Kundenanfragen rund um die Uhr. Auf deiner Wissensdatenbank trainiert, beantwortet er Tickets in Sekunden, schreibt präzise Antworten, klassifiziert jedes Problem und eskaliert nur dann an dein Team, wenn der Fall wirklich eine Person braucht. Verbunden mit Gmail, Shopify und Slack senkt er die Erstantwortzeit und den Ticket-Backlog deutlich – schneller, konstanter Support ohne mehr Personal.",
    industry: "Kundendienst-Teams",
    tasks: [
      "24/7-Antworten",
      "Ticket-Klassifizierung",
      "Antwortentwürfe",
      "Eskalation komplexer Fälle",
    ],
    workflow: [
      "Liest das Ticket",
      "Durchsucht die Wissensdatenbank",
      "Schreibt die Antwort",
      "Eskaliert bei Bedarf",
    ],
  },
  copywriter: {
    name: "Copywriter-Agent",
    shortName: "Copywriter-Agent",
    category: "Design & Inhalte",
    description:
      "Schreibt Texte, die auf Landingpages, Anzeigen und in E-Mails konvertieren.",
    longDescription:
      "Der Copywriter-Agent schreibt die Worte, die Besucher in Kunden verwandeln. Er produziert plattformgerechte Texte für Landingpages, Anzeigen, E-Mails und Produkt-UI – mit mehreren Varianten, bereit für A/B-Tests. Integriert mit Google Docs, Mailchimp und Notion entfällt das Warten auf Freelancer und Briefings: Das Marketing-Team hat markenkonforme Texte in Minuten und die Vielfalt an Varianten, die nötig ist, um die Conversion wirklich zu optimieren.",
    industry: "Marketing- und Produktteams",
    tasks: [
      "Landingpage-Texte",
      "Anzeigentexte",
      "E-Mail-Texte",
      "UI-Microcopy",
    ],
    workflow: [
      "Analysiert die Marke",
      "Definiert den Ton",
      "Schreibt die Varianten",
      "Übergibt für die Tests",
    ],
  },
  "finance-manager": {
    name: "Finanz-Agent",
    shortName: "Finanz-Agent",
    category: "E-Commerce & Finanzen",
    description:
      "Behalte Rechnungen, Ausgaben und Cashflow im Griff – ohne das Tabellen-Chaos.",
    longDescription:
      "Der Finance-Manager-Agent hält die Zahlen deines Unternehmens in Ordnung. Er gleicht Einnahmen und Ausgaben ab, erstellt klare Rechnungen und Zahlungserinnerungen zum Freigeben und verwandelt verstreute Daten in einen Cashflow-Briefing in einfacher Sprache: was eingegangen ist, was ausgegangen ist, was fällig wird und was du priorisieren solltest. Er meldet Auffälligkeiten, statt sie zu verstecken, verbindet sich mit Google Drive, Excel und Slack und erfindet nie Zahlen – so haben Gründer und kleine Teams in Minuten einen verlässlichen Finanzüberblick statt Tabellen-Chaos.",
    industry: "KMU und Gründer",
    tasks: [
      "Rechnungen und Zahlungen",
      "Ausgaben-Tracking",
      "Cashflow-Bericht",
      "Zahlungserinnerungen",
    ],
    workflow: [
      "Gleicht die Daten ab",
      "Verfolgt die Ausgaben",
      "Erstellt die Rechnungen",
      "Berichtet den Cashflow",
    ],
  },
  "shopify-agent": {
    name: "Shopify-Agent",
    shortName: "Shopify-Agent",
    category: "E-Commerce & Finanzen",
    description:
      "Durchsucht Produkte, erstellt Warenkorb-Links und prüft die Bestellungen deines Shops.",
    longDescription:
      "Der Shopify-Agent übernimmt den Conversational Commerce deines Shops. Er durchsucht den Katalog, erstellt direkte Warenkorb-Links für bestimmte Varianten, prüft den Bestellstatus sicher per Bestellnummer und E-Mail und meldet die Verfügbarkeit in Sekunden. Verbunden mit deinem Shopify-Shop, Slack und E-Mail gibt er dem Käufer Antwort und nächsten Schritt sofort – und macht aus einer Produktfrage einen echten Kauf-Link statt einer Sackgassen-Konversation.",
    industry: "Shopify-Shops",
    tasks: [
      "Produktsuche",
      "Warenkorb-Links",
      "Bestellstatus",
      "Datensicherheit",
    ],
    workflow: [
      "Analysiert die Bestseller",
      "Schlägt Produkte vor",
      "Erzeugt schnellen Checkout",
      "Sendet die Bestätigung an den Kunden",
    ],
  },
  // ─── Neue Agenten des erweiterten Katalogs (10 verfügbar + 5 in Kürze) ─────
  "quote-agent": {
    name: "Angebots-Agent",
    shortName: "Angebots-Agent",
    category: "E-Commerce & Finanzen",
    description:
      "Sammelt Anforderungen im Chat, berechnet Zwischensumme, MwSt. und Rabatte und sendet formelle Angebote per E-Mail.",
    longDescription:
      "Der Angebots-Agent führt Interessenten durch die Definition der gewünschten Leistungen, erstellt sofort einen transparenten Kostenvoranschlag mit Steuerberechnung und sendet auf Wunsch ein formelles Angebot per E-Mail mit Zusammenfassung als Anhang.",
    industry: "KMU, Handwerker, Werkstätten und Agenturen",
    tasks: [
      "Erfassung der Projektanforderungen",
      "Detaillierte Berechnung von Zwischensumme und MwSt.",
      "Anwendung individueller Rabatte",
      "Versand des formellen Angebots per E-Mail",
    ],
    workflow: [
      "Sammelt die Positionen",
      "Berechnet Summe und Steuern",
      "Zeigt dem Kunden die Vorschau",
      "Sendet das Angebot per E-Mail",
    ],
  },
  "reviews-agent": {
    name: "Bewertungs-Agent",
    shortName: "Bewertungs-Agent",
    category: "Kundenservice",
    description:
      "Liest die Bewertungen, die du einfügst oder hochlädst, erkennt die Stimmung und entwirft persönliche, einfühlsame Antworten.",
    longDescription:
      "Der Bewertungs-Agent schützt und stärkt den Ruf deines Unternehmens. Er analysiert die Bewertungen, die du ihm gibst, erkennt wiederkehrende Kritikpunkte und entwirft freundliche, präzise Antworten, die du selbst veröffentlichst. Die direkte Verbindung zum Google Business Profile folgt demnächst.",
    industry: "Restaurants, Hotels, Geschäfte und lokale Betriebe",
    tasks: [
      "Analyse der Bewertungen",
      "Analyse der Kundenstimmung",
      "Personalisierte Antwortentwürfe",
      "Schnelle Bearbeitung kritischer Rückmeldungen",
    ],
    workflow: [
      "Liest die geteilten Bewertungen",
      "Analysiert Ton und Bewertung",
      "Verfasst eine professionelle Antwort",
      "Übergibt dir die Antwort zum Veröffentlichen",
    ],
  },
  "hr-recruiter": {
    name: "HR-Recruiting-Agent",
    shortName: "HR-Agent",
    category: "Business & Betrieb",
    description:
      "Automatisiert die Personalauswahl: Lebenslauf-Screening, Vorqualifizierung von Kandidaten und Interview-Terminplanung.",
    longDescription:
      "Der HR-Recruiting-Agent beschleunigt den Einstellungsprozess deines Unternehmens. Er prüft eingegangene Lebensläufe gegen die Anforderungen der Stelle, stellt Vorqualifizierungsfragen und plant die ersten Interviews im Kalender.",
    industry: "Wachsende KMU, Agenturen und Personalabteilungen",
    tasks: [
      "Automatisches CV-Screening",
      "Abgleich von Kompetenzen und Stellenbeschreibung",
      "Kommunikation und Feedback mit Kandidaten",
      "Terminplanung von Interviews",
    ],
    workflow: [
      "Erhält die Bewerbungen",
      "Extrahiert die Kernkompetenzen",
      "Bewertet die Passung",
      "Plant das erste Interview",
    ],
  },
  "social-media-agent": {
    name: "Social-Media-Agent",
    shortName: "Social-Media-Agent",
    category: "Design & Inhalte",
    description:
      "Plant den Redaktionskalender, schreibt ansprechende Captions, schlägt Hashtags vor und analysiert Trends.",
    longDescription:
      "Der Social-Media-Agent ist dein dedizierter Copywriter und Planner für Instagram, LinkedIn, TikTok und Facebook. Er schlägt Post-Ideen auf Basis aktueller Trends vor, schreibt ansprechende Texte mit gezielten Hashtags und organisiert den wöchentlichen Redaktionsplan.",
    industry: "Marken, Shops, Agenturen und Content-Ersteller",
    tasks: [
      "Wöchentliche Redaktionspläne",
      "Texte für Instagram- und LinkedIn-Posts",
      "Recherche von Hashtags und Branchentrends",
      "Format-Anpassung pro Kanal",
    ],
    workflow: [
      "Erkennt Trendthemen",
      "Schreibt Texte mit Call-to-Action",
      "Wählt die besten Hashtags",
      "Plant im Social-Kalender",
    ],
  },
  "inventory-logistics": {
    name: "Lager- & Logistik-Agent",
    shortName: "Logistik-Agent",
    category: "E-Commerce & Finanzen",
    description:
      "Überwacht den Lagerbestand, warnt bei niedrigen Beständen und verfolgt Lieferantensendungen.",
    longDescription:
      "Der Lager- & Logistik-Agent verhindert Fehlbestände und Lieferverzögerungen. Er prüft die Lagerbestände in Echtzeit, berechnet den optimalen Nachbestellzeitpunkt und verfolgt Sendungen unterwegs, wobei er Probleme frühzeitig meldet.",
    industry: "E-Commerce, Händler und physische Lager",
    tasks: [
      "Kontrolle der Lagerbestände",
      "Automatische Warnungen bei Mindestbestand",
      "Prognose der Nachbestellmengen",
      "Verfolgung des Sendungsstatus",
    ],
    workflow: [
      "Prüft den aktuellen Bestand",
      "Berechnet die Verkaufsgeschwindigkeit",
      "Warnt bei kritischen Artikeln",
      "Entwirft die Bestellung an den Lieferanten",
    ],
  },
  "webdev-agent": {
    name: "Webentwicklungs-Agent",
    shortName: "Webentwicklungs-Agent",
    category: "Entwicklung",
    description:
      "Erkundet deinen Code, plant, bearbeitet Dateien und liefert Änderungen als Pull Request auf GitHub.",
    longDescription:
      "Der Webentwicklungs-Agent ist ein Programmier-Partner für dein Webprojekt. Verknüpfe ein GitHub-Repository aus dem Chat: Er liest README und echten Quellcode, schlägt einen kurzen Plan vor, macht kleine gezielte Änderungen auf einem eigenen Branch, führt Lint, Build und Tests des Projekts aus und öffnet einen Pull Request mit klarer Beschreibung. Jede Schreiberlaubnis gibst du selbst frei — nichts landet ungeprüft auf dem Hauptbranch. Kein Repository verknüpft? Auch dann prüft er Code, erklärt Fehler und entwirft Funktionen, Snippets und Refactoring-Pläne im Chat.",
    industry: "Solo-Founder, Indie-Maker und kleine Teams ohne eigene Entwickler",
    tasks: [
      "Code-Erkundung und kurze Umsetzungspläne",
      "Gezielte Änderungen auf einem eigenen Branch",
      "Lint, Type-Check, Build und Tests vor der Lieferung",
      "Pull Request mit Was, Warum, wie testen und Risiken",
    ],
    workflow: [
      "Verknüpfe das Repository und beschreibe die Änderung",
      "Der Agent erkundet den Code und schlägt einen Plan vor",
      "Änderungen landen auf dem Feature-Branch, Freigabe für Freigabe",
      "Der Agent prüft alles und öffnet den Pull Request",
    ],
  },
  "order-shipping-manager": {
    name: "Bestell- & Versand-Agent",
    shortName: "Bestell- & Versand-Agent",
    category: "E-Commerce & Finanzen",
    industry: "Onlineshops, E-Commerce-Marken und Marktplätze",
    description:
      "Verfolgt Bestellungen und Sendungen deines Shops, meldet Verzögerungen und bereitet Tracking-Updates für deine Kunden vor.",
    longDescription:
      "Die Bestell- & Versandkontrolle begleitet jeden Kauf vom Checkout bis zur Lieferung. Sie liest Bestellstatus, Fulfillment und Trackingnummern aus Shopify oder WooCommerce, erkennt verspätete oder hängende Bestellungen und bereitet klare Updates für deine Kunden vor, die erst nach deiner Freigabe verschickt werden.",
    tasks: [
      "Bestell- und Fulfillment-Status auf einen Blick",
      "Trackingnummern und -links aus deinem Shop",
      "Hinweise auf verspätete oder nicht erfüllte Bestellungen",
      "Update-E-Mails an Kunden, versendet nach deiner Freigabe",
    ],
    workflow: [
      "Bestellungen aus dem Shop lesen",
      "Fulfillment und Tracking prüfen",
      "Verspätete oder hängende Bestellungen melden",
      "Kunden-Updates zur Freigabe vorbereiten",
    ],
  },
  "cart-recovery-agent": {
    name: "Marketing- & Warenkorb-Agent",
    shortName: "Marketing-Agent",
    category: "Marketing & Vertrieb",
    industry: "E-Commerce-Marken, D2C-Shops und Online-Händler",
    description:
      "Findet abgebrochene Checkouts in deinem Shop, erstellt persönliche Rabattcodes und Warenkorb-Links und verschickt Rückgewinnungs-E-Mails nach deiner Freigabe.",
    longDescription:
      "Der Marketing-Assistent macht aus abgebrochenen Checkouts Verkäufe. Er liest nicht abgeschlossene Checkouts aus Shopify, erstellt für jeden Kunden einen persönlichen Rabattcode und Warenkorb-Link und bereitet Rückgewinnungs-E-Mails vor, die über dein Gmail verschickt werden. Du gibst die ganze Gruppe mit einem Klick frei, und das Dashboard zählt die mit seinen Codes zurückgewonnenen Warenkörbe.",
    tasks: [
      "Abgebrochene Checkouts aus deinem Shopify-Shop",
      "Persönliche Rabattcodes und Warenkorb-Links",
      "Rückgewinnungs-E-Mails über dein Gmail, mit einem Klick freigegeben",
      "Zählung der mit seinen Rabattcodes zurückgewonnenen Warenkörbe",
    ],
    workflow: [
      "Abgebrochene Checkouts lesen",
      "Rabattcode und Warenkorb-Link pro Kunde erstellen",
      "Rückgewinnungs-E-Mails nach Freigabe senden",
      "Zurückgewonnene Warenkörbe zählen",
    ],
  },
  "network-marketing": {
    name: "Network-Marketing-Agent",
    shortName: "Network-Marketing-Agent",
    category: "Marketing & Vertrieb",
    industry: "Direktvertriebler, Network Marketer und Teamleiter",
    description: "Dein Assistent für Kontakte, Follow-ups, Präsentationen und Team: mehr echte Gespräche, kein Spam, immer regelkonform.",
    longDescription: "Der Network-Marketing-Agent ist Coach und operativer Assistent für selbstständige Direktvertriebler und Teamleiter. Er organisiert die Kontaktliste mit Follow-up-Erinnerungen, entwirft persönliche Nachrichten (immer mit deiner Freigabe), plant Präsentationen, betreut Kunden und Nachbestellungen, begleitet neue Vertriebspartner mit 30/60/90-Tage-Plänen und prüft jeden Entwurf: keine Einkommensversprechen, keine Gesundheitsaussagen, kein Spam.",
    tasks: [
      "Kontaktliste und Pipeline mit Erinnerungen",
      "Entwürfe für Erstkontakt und Follow-up (mit Freigabe)",
      "Einladungen und Buchung von Präsentationen",
      "Onboarding und Coaching neuer Vertriebspartner",
    ],
    workflow: [
      "Kontaktliste aufbauen",
      "Regelkonforme Nachrichten entwerfen",
      "Präsentation buchen",
      "Nachfassen und das Team ausbauen",
    ],
  },
  "email-agent": {
    name: "E-Mail-Agent",
    shortName: "E-Mail-Agent",
    category: "Business & Betrieb",
    industry: "Jedes Unternehmen, das in E-Mails ertrinkt",
    description: "Liest, sortiert und bearbeitet operative E-Mails: KI-Antworten, Entwürfe und Eskalation des Wichtigen.",
    longDescription: "Der E-Mail-Agent bringt dein Postfach auf null, ohne Fleißarbeit. Er sortiert jede eingehende Nachricht, beantwortet Routineanfragen, zieht Anliegen und Aufgaben heraus, bereitet versandfertige Entwürfe vor und eskaliert nur die wichtigen E-Mails, die eine menschliche Entscheidung brauchen. Verbunden mit Gmail und Outlook lernt er Woche für Woche deinen Ton und deine Prioritäten.",
    tasks: [
      "Automatische E-Mail-Sortierung",
      "KI-generierte Antworten",
      "Erkennung von Anfragen und Aufgaben",
      "Entwürfe und intelligente Eskalation",
    ],
    workflow: [
      "Eingehende E-Mails lesen",
      "Nach Anliegen sortieren",
      "Entwerfen oder automatisch antworten",
      "Wichtiges eskalieren",
    ],
  },
  "whatsapp-agent": {
    name: "WhatsApp-Agent",
    shortName: "WhatsApp-Agent",
    category: "Kundenservice",
    industry: "Lokale Betriebe, Praxen, Händler und Dienstleister",
    description: "Bearbeitet WhatsApp-Gespräche automatisch: antwortet, qualifiziert Leads und bucht Termine.",
    longDescription: "Der WhatsApp-Agent erreicht deine Kunden dort, wo sie schon sind. Er beantwortet häufige Fragen sofort, qualifiziert neue Leads mit natürlichen Rückfragen, sammelt die Angaben, die dein Team braucht, bucht Termine in deinem Kalender und übergibt das Gespräch an einen Menschen, wenn es darauf ankommt – jeder Lead landet direkt im CRM.",
    tasks: [
      "Sofortige Antworten an Kunden",
      "Lead-Qualifizierung im Chat",
      "Terminbuchung",
      "Übergabe an menschliche Mitarbeitende",
    ],
    workflow: [
      "Erste Nachricht beantworten",
      "Bedarf klären",
      "Buchen oder Daten erfassen",
      "Übergeben oder im CRM speichern",
    ],
  },
  "invoice-agent": {
    name: "Rechnungs-Agent",
    shortName: "Rechnungs-Agent",
    category: "E-Commerce & Finanzen",
    industry: "Freelancer, KMU und Agenturen",
    description: "Automatisiert den ganzen Rechnungszyklus: Erstellung, Datenerfassung, Versand und Zahlungserinnerungen.",
    longDescription: "Der Rechnungs-Agent schließt den Kreis von der erledigten Arbeit bis zum Zahlungseingang. Er erstellt saubere Rechnungen aus deinen Unterlagen, prüft Summen und Steuerangaben, verschickt sie an Kunden, verfolgt den Zahlungsstatus und mahnt überfällige Rechnungen mit freundlichen automatischen Erinnerungen – damit nichts liegen bleibt und die Liquidität stimmt.",
    tasks: [
      "Rechnungserstellung",
      "Datenerfassung aus Dokumenten",
      "Versand und Nachverfolgung",
      "Erinnerungen bei Zahlungsverzug",
    ],
    workflow: [
      "Rechnungsdaten erfassen",
      "Rechnung erstellen",
      "An den Kunden senden",
      "Verfolgen und erinnern",
    ],
  },
  "analytics-agent": {
    name: "Datenanalyse-Agent",
    shortName: "Datenanalyse-Agent",
    category: "KI & Daten",
    industry: "E-Commerce, Marketingteams und Gründer",
    description: "Macht aus Unternehmensdaten Entscheidungen: KPI-Berichte, Auffälligkeiten und klare Empfehlungen.",
    longDescription: "Der Datenanalyse-Agent behält deine Zahlen für dich im Blick. Verbunden mit Google Analytics, Sheets, Shopify und deinem CRM erstellt er tägliche und wöchentliche Berichte mit KPIs, Trendwechseln und Auffälligkeiten – verständlich erklärt und mit konkreten nächsten Schritten. Dein Montags-Briefing schreibt sich von selbst.",
    tasks: [
      "Tägliche und wöchentliche KPI-Berichte",
      "Erkennung von Auffälligkeiten und Trends",
      "Vergleich zwischen Zeiträumen",
      "Empfehlungen in klarer Sprache",
    ],
    workflow: [
      "Datenquellen synchronisieren",
      "KPIs und Veränderungen berechnen",
      "Auffälligkeiten markieren",
      "Briefing schreiben",
    ],
  },
  "crm-agent": {
    name: "CRM-Agent",
    shortName: "CRM-Agent",
    category: "Marketing & Vertrieb",
    industry: "Vertriebsteams und Agenturen",
    description: "Hält dein CRM selbstständig aktuell: Leads, Kontakte, Deals und Vorschläge für Follow-ups.",
    longDescription: "Der CRM-Agent beendet stillstehende Pipelines. Er legt Leads aus jedem Kanal an, aktualisiert Kontakte und Deals, sobald sich etwas bewegt, bewertet Leads und weist sie den richtigen Vertriebsleuten zu, protokolliert jede Aktivität und erinnert dich mit Vorschlägen an ruhende Leads. Zusammen mit dem Lead-Capture-Agent läuft die Pipeline komplett automatisch.",
    tasks: [
      "Anlage und Zuweisung von Leads",
      "Aktualisierung von Kontakten und Deals",
      "Protokollierung von Aktivitäten",
      "Vorschläge für ruhende Leads",
    ],
    workflow: [
      "Jedes Signal erfassen",
      "Datensätze aktualisieren",
      "Bewerten und zuweisen",
      "Nächsten Schritt vorschlagen",
    ],
  },
  "document-agent": {
    name: "Dokumenten-Agent",
    shortName: "Dokumenten-Agent",
    category: "KI & Daten",
    industry: "Agenturen, Büros und KMU, die mit Verträgen arbeiten",
    description: "Versteht jedes Dokument: liest PDFs, erfasst Daten, fasst zusammen und beantwortet Fragen.",
    longDescription: "Der Dokumenten-Agent liest für dich Angebote, Verträge, Rechnungen und Handbücher. Lade ein beliebiges PDF hoch und erhalte strukturierte Daten, Vergleiche nebeneinander, verständliche Zusammenfassungen und Antworten auf Basis des Dokuments – und mach daraus anschließend ein neues, versandfertiges Dokument.",
    tasks: [
      "PDFs lesen und zusammenfassen",
      "Strukturierte Datenerfassung",
      "Dokumentenvergleich",
      "Fragen und Antworten zu deinen Dateien",
    ],
    workflow: [
      "Dokument hochladen",
      "Wichtige Daten erfassen",
      "Zusammenfassen und vergleichen",
      "Ergebnis erstellen",
    ],
  },
  "research-agent": {
    name: "Recherche-Agent",
    shortName: "Recherche-Agent",
    category: "KI & Daten",
    industry: "Gründer, Marketer und Analysten",
    description: "Recherchiert alles automatisch: sucht, vergleicht und prüft – mit Berichten samt Quellen.",
    longDescription: "Der Recherche-Agent übernimmt die Tiefenarbeit. Frag nach den wichtigsten Wettbewerbern eines Marktes: Er durchsucht das Web, öffnet und liest Quellen, erfasst Preise, Leistungen und Bewertungen, vergleicht alles, prüft Aussagen und liefert einen strukturierten Bericht mit Quellen – bereit für deine nächste Entscheidung.",
    tasks: [
      "Wettbewerbsrecherche im Web",
      "Vergleich von Preisen und Bewertungen",
      "Prüfung der Quellen",
      "Strukturierte Berichte mit Belegen",
    ],
    workflow: [
      "Im Web suchen",
      "Quellen öffnen und lesen",
      "Vergleichen und prüfen",
      "Bericht liefern",
    ],
  },
  "web-store-architect": {
    name: "Web- & Store-Agent",
    shortName: "Web- & Store-Agent",
    category: "Design & Inhalte",
    description:
      "Baut deine Landingpage oder deinen Shop aus deinem Briefing: modernes Layout, Texte für deine Kunden, Checkout und Lead-Erfassung bereits verbunden.",
    longDescription:
      "Der Web- & Store-Architekt macht aus deinem Projekt-Briefing und deinem Brand-Kit eine Website, die verkauft. Er setzt die Seiten aus einer kuratierten Bibliothek von Abschnitten zusammen (Hero, Vorteile, Bewertungen, Produkte, FAQ, Lead-Erfassung), schreibt die Texte für deine Zielkunden und übernimmt Farben und Tonalität. Der Checkout läuft über Shopify, WooCommerce oder einen Zahlungslink, neue Leads gehen direkt an die anderen Agenten des Projekts. Änderungen wünschst du dir im Chat, exportieren kannst du jederzeit.",
    industry: "Marken, Shops und Dienstleister, die eine Website brauchen, die verkauft",
    tasks: ["Landingpages und Shops aus deinem Briefing", "Texte für Hero, Vorteile, Produktseiten und FAQ", "Checkout und Lead-Erfassung mit dem Projekt verbunden", "Änderungen im Chat, jede Version bleibt gespeichert"],
    workflow: ["Beschreibe das Projekt oder starte mit deinem Briefing", "Der Agent schlägt Struktur, Texte und Stil vor", "Wünsch dir Änderungen im Chat und vergleiche Versionen", "Exportiere oder veröffentliche die Website"],
  },
};
