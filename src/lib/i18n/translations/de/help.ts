import type { HelpCopy } from "../../help";

const copy: HelpCopy = {
  badge: "Hilfe-Center und Dokumentation",
  title: "Wie können wir dir heute helfen?",
  subtitle:
    "Finde kurze Anleitungen und Antworten auf häufige Fragen oder kontaktiere direkt unser Team.",
  searchPlaceholder: "Suche nach einem Thema, einer Integration, Credits...",
  clear: "Löschen",
  faqTitle: "Häufig gestellte Fragen",
  faqSubtitle: "Antworten auf die häufigsten Fragen",
  filteredBy: "Gefiltert nach: {category}",
  showAll: "Alle anzeigen",
  noResults: "Keine Ergebnisse gefunden",
  noResultsHint: "Versuche einen anderen Suchbegriff oder stöbere in den Kategorien oben.",
  contactTitle: "Nicht gefunden, was du gesucht hast?",
  contactText:
    "Schreib uns: Bei Fragen zur Einrichtung, zu technischen Problemen oder zu Angeboten antworten wir innerhalb eines Werktags.",
  contactCta: "Support kontaktieren",
  plansCta: "Pläne ansehen",
  categories: {
    "getting-started": {
      title: "Erste Schritte",
      desc: "Eine Kurzanleitung, um mit AgentCloud loszulegen und deinen Workspace einzurichten.",
    },
    agents: {
      title: "KI-Agenten",
      desc: "Anpassung, Anweisungen, Autonomie und Verwaltung der Agenten.",
    },
    integrations: {
      title: "Integrationen",
      desc: "Verbinde Shopify, Google, Slack, HubSpot und die anderen unterstützten Tools.",
    },
    credits: {
      title: "Pläne und Credits",
      desc: "Abrechnung, Upgrades, Credit-Verbrauch und Abo-Verwaltung.",
    },
    api: {
      title: "API und Entwickler",
      desc: "Was heute verfügbar ist und wie du individuelle Integrationen anfragst.",
    },
    security: {
      title: "Sicherheit und Datenschutz",
      desc: "Datenschutz, DSGVO, Zugriffsverwaltung und Verschlüsselung.",
    },
  },
  faqs: [
    {
      category: "getting-started",
      q: "Was ist AgentCloud und wie funktioniert es?",
      a: "AgentCloud ist eine Plattform mit einsatzbereiten KI-Agenten für Vertrieb, Kundensupport, Marketing und Abläufe. Jeder Agent ist auf bestimmte Aufgaben spezialisiert und verbindet sich mit den Tools, die du schon nutzt, zum Beispiel Shopify, Gmail, Google Calendar, Slack und HubSpot.",
    },
    {
      category: "getting-started",
      q: "Wie aktiviere ich meinen ersten Agenten?",
      a: "Erstelle ein Konto, wähle einen Agenten aus dem Katalog, verbinde die nötigen Integrationen und schließe die geführte Einrichtung ab. Du brauchst keinen Code: Du verbindest deinen Shop in etwa 5 Minuten und der Agent ist sofort einsatzbereit.",
    },
    {
      category: "agents",
      q: "Wie passe ich Anweisungen und Autonomie an?",
      a: "Auf der Seite des Agenten und in den Einstellungen legst du Anweisungen, Ton und Autonomie fest. Aktionen, die Daten ändern, können vor der Ausführung deine Freigabe erfordern.",
    },
    {
      category: "agents",
      q: "Kann er meine Konkurrenz analysieren und neue Kunden für mich finden?",
      a: "Ja. Der Research Agent untersucht im Web die Konkurrenz in deiner Nische: Preise, Leistungen und Bewertungen, mit Quelle zu jeder Angabe. Er kann auch nach potenziellen Kunden und kleinen Unternehmen in derselben Nische für eine Zusammenarbeit suchen und gibt dir die Liste mit Quellen. Du entscheidest, wen du kontaktierst, und schickst die Nachricht selbst.",
    },
    {
      category: "integrations",
      q: "Wie verbinde ich Shopify oder mein Google-Konto?",
      a: "Geh zu „Integrationen“, wähle den Anbieter und autorisiere den Zugriff per OAuth. Jede Verbindung ist verschlüsselt und lässt sich mit einem Klick widerrufen. Die aktuelle Liste mit Status findest du auf der Seite „Integrationen“.",
    },
    {
      category: "credits",
      q: "Wie funktionieren Credits?",
      a: "Bezahlte Pläne enthalten ein monatliches Credit-Kontingent; der Free-Plan ist eine 7-tägige Testphase mit 1.000 Credits, die für alle Agenten zusammen gelten. Nach der Testphase bleibst du im Free-Plan mit dem Assistenten, 5 Nachrichten pro Tag. Im Kontomenü siehst du die verbleibenden Credits und kannst zu einem höheren Plan wechseln oder ein Paket kaufen.",
    },
    {
      category: "security",
      q: "Sind meine Daten und Gespräche geschützt?",
      a: "Ja: Der Datenverkehr ist verschlüsselt, jedes Konto sieht nur die eigenen Daten und Verbindungen lassen sich widerrufen. Die Daten werden nicht zum Trainieren öffentlicher Modelle verwendet. Details findest du in der Datenschutzerklärung und den AGB.",
    },
    {
      category: "api",
      q: "Kann ich AgentCloud über APIs oder Webhooks integrieren?",
      a: "API-Zugriff und Webhooks sind noch nicht für alle verfügbar. Wenn du eine individuelle Integration brauchst, kontaktiere uns über das Formular: Wir schauen sie uns gemeinsam mit dir an.",
    },
  ],
};

export default copy;
