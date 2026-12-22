/**
 * Descrizioni localizzate delle integrazioni.
 *
 * Perché esiste: `src/lib/integrations.ts` resta la fonte di verità per
 * nome, brand, stato e agente, ma le descrizioni erano solo in italiano e
 * venivano mostrate così in tutte le lingue. Qui, per ogni descrizione
 * italiana, si dà la versione inglese (e, dove disponibile, delle altre
 * lingue). Le lingue non coperte ricadono sull'inglese, mai sull'italiano.
 *
 * Le chiavi sono le descrizioni italiane originali: sono uniche per voce,
 * anche quando il brand si ripete (es. WhatsApp compare due volte con
 * descrizioni diverse).
 */

import es from "./translations/es/integrations";
import de from "./translations/de/integrations";
import fr from "./translations/fr/integrations";
import zh from "./translations/zh/integrations";
import ja from "./translations/ja/integrations";
import ru from "./translations/ru/integrations";
import fi from "./translations/fi/integrations";
import ro from "./translations/ro/integrations";
import hu from "./translations/hu/integrations";
import ar from "./translations/ar/integrations";
import sk from "./translations/sk/integrations";
import pl from "./translations/pl/integrations";
import el from "./translations/el/integrations";
export const INTEGRATION_DESCRIPTIONS_EN: Record<string, string> = {
  "Sincronizza prodotti, ordini e carrello": "Sync products, orders and cart",
  "Smistamento e bozze email": "Sort and draft emails",
  "Prenotazioni e disponibilità": "Bookings and availability",
  "Schede, recensioni e risposte": "Listings, reviews and replies",
  "Media, commenti e insight": "Media, comments and insights",
  "Post, commenti e messaggi della Pagina": "Posts, comments and Page messages",
  "Bot e messaggi": "Bots and messages",
  "Bot e canali": "Bots and channels",
  "Catalogo, ordini e stock": "Catalog, orders and stock",
  "Eventi e partecipanti": "Events and attendees",
  "Email transazionali": "Transactional emails",
  "Contatti e campagne": "Contacts and campaigns",
  "Email marketing e campagne": "Email marketing and campaigns",
  "Form e risposte": "Forms and responses",
  "Ticket e risposte": "Tickets and replies",
  "Conversazioni e supporto": "Conversations and support",
  "Chat e supporto": "Chat and support",
  "Lead e contatti": "Leads and contacts",
  "Post e statistiche": "Posts and analytics",
  "Messaggi e template": "Messages and templates",
  "Canale YouTube, commenti e analytics": "YouTube channel, comments and analytics",
  "CRM e pipeline vendite": "CRM and sales pipeline",
  "Documenti e knowledge base": "Documents and knowledge base",
  "Fogli e report operativi": "Sheets and operational reports",
  "Notifiche e supporto team": "Notifications and team support",
  "Messaggistica clienti": "Customer messaging",
  "Prodotti, ordini e clienti": "Products, orders and customers",
  "Pagamenti PayPal": "PayPal payments",
  "Ads e pagine": "Ads and Pages",
  "Social e DM": "Social and DMs",
  "Ads e contenuti": "Ads and content",
  "Campagne ADS": "Ad campaigns",
  "Traffico, pagine e conversioni": "Traffic, pages and conversions",
  "Video meeting": "Video meetings",
  "Audience, campagne e report": "Audience, campaigns and reports",
  "Scheduling esterno": "External scheduling",
  "Ticketing": "Ticketing",
  "Board, liste e card": "Boards, lists and cards",
  "Gestione progetti e task": "Project and task management",
  "Basi, tabelle e record": "Bases, tables and records",
  "Task, doc e goal": "Tasks, docs and goals",
  "Issue tracking Agile": "Agile issue tracking",
  "Design e prototipi": "Design and prototypes",
  "Repo, PR e CI/CD": "Repos, PRs and CI/CD",
  "Cerca e leggi i tuoi file": "Search and read your files",
  "Storage e sync file": "File storage and sync",
  "Crea e modifica documenti": "Create and edit documents",
  "Presentazioni": "Presentations",
  "Moduli, lead e sondaggi": "Forms, leads and surveys",
  "Note e promemoria": "Notes and reminders",
  "Task e to-do": "Tasks and to-dos",
  "Chat Workspace": "Workspace chat",
  "Infrastruttura e API": "Infrastructure and APIs",
  "Chat e meeting Teams": "Teams chat and meetings",
  "Email e calendario via Microsoft Graph": "Email and calendar via Microsoft Graph",
  "File cloud Microsoft": "Microsoft cloud files",
  "Intranet e documenti": "Intranet and documents",
  "Documenti Word: crea, leggi, modifica": "Word documents: create, read, edit",
  "Fogli di calcolo e range": "Spreadsheets and ranges",
  "Presentazioni con slide e note": "Presentations with slides and notes",
  "Note e pagine OneNote": "OneNote notes and pages",
  "Deploy e progetti web": "Deploy and web projects",
  "Corsi, compiti e studenti": "Courses, assignments and students",
  "DNS, CDN e Workers": "DNS, CDN and Workers",
  "Grafiche e presentazioni": "Graphics and presentations",
  "Dettatura vocale per il composer": "Voice dictation for the composer",
  "Migliaia di modelli con un'unica chiave": "Thousands of models with one key",
  "Video ads su creator": "Creator video ads",
  "Siti e pubblicazione": "Sites and publishing",
  "Immobili e valutazioni": "Properties and valuations",
  "Energia e dati consumo": "Energy and consumption data",
  "Guarda e analizza video con gli agenti": "Watch and analyze video with agents",
  "Confluence e Jira via MCP": "Confluence and Jira via MCP",
  "Note riunioni senza bot": "Meeting notes without a bot",
  "Allenamenti e record": "Workouts and records",
  "Voci e doppiaggio": "Voices and dubbing",
  "Playlist e podcast": "Playlists and podcasts",
  "Meeting e registrazioni": "Meetings and recordings",
  "App generate e pronte online": "Generated apps, ready online",
  "Deploy e build web": "Deploy and web builds",
  "Analisi prodotti e sessioni": "Product analytics and sessions",
  "Viaggi e prenotazioni": "Travel and bookings",
  "Libreria di design UI": "UI design library",
  "Infrastruttura Amazon via MCP": "Amazon infrastructure via MCP",
  "App generate senza codice": "No-code generated apps",
  "Cartelle di lavoro e deploy": "Workspaces and deploy",
  "API collection e test": "API collections and tests",
  "Build app mobile": "Mobile app builds",
  "Wallet e transazioni": "Wallets and transactions",
  "Trascrizioni riunioni": "Meeting transcriptions",
  "Note e taccuini": "Notes and notebooks",
  "Quiz e sfide didattiche": "Quizzes and learning challenges",
  "Cluster e query": "Clusters and queries",
  "Traduzioni automatiche": "Automatic translations",
  "Corse e viaggi": "Rides and trips",
  "Spese e carte aziendali": "Expenses and company cards",
  "Luoghi, percorsi e recensioni": "Places, routes and reviews",
};

/** Descrizioni per lingua, indicizzate dalla descrizione italiana (vedi sopra). */
const BY_LOCALE: Record<string, Record<string, string>> = {
  en: INTEGRATION_DESCRIPTIONS_EN,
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

/**
 * Tutte le descrizioni di una lingua, indicizzate dalla descrizione italiana.
 * Per l'italiano ogni voce è se stessa; una lingua non coperta usa l'inglese.
 */
export function integrationDescriptions(locale: string): Record<string, string> {
  if (locale === "it") {
    return Object.fromEntries(Object.keys(INTEGRATION_DESCRIPTIONS_EN).map((key) => [key, key]));
  }
  return BY_LOCALE[locale] ?? INTEGRATION_DESCRIPTIONS_EN;
}

/**
 * Restituisce la descrizione dell'integrazione nella lingua richiesta.
 * Le lingue non coperte ricadono sull'inglese, mai sull'italiano originale;
 * una descrizione senza traduzione resta in italiano.
 */
export function getIntegrationDescription(
  italianDescription: string,
  locale: string,
): string {
  if (locale === "it") return italianDescription;
  return (
    BY_LOCALE[locale]?.[italianDescription] ??
    INTEGRATION_DESCRIPTIONS_EN[italianDescription] ??
    italianDescription
  );
}
