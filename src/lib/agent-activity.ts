/**
 * Sistema di attività agentica per la chat.
 *
 * Perché esiste: l'utente deve capire cosa sta facendo l'agente (task,
 * integrazioni, strumenti, approvazioni) SENZA mai vedere il chain-of-thought
 * privato del modello. Tutto ciò che la UI mostra deriva dagli eventi
 * operativi dello stream SSE (`tool_start` / `tool_done` / `connection`) e
 * da etichette curate qui — mai dal ragionamento interno del modello.
 *
 * Il backend esegue gli strumenti in automatico nel loop di
 * `/api/agent/run`: le card di approvazione con pulsanti reali riguardano le
 * connessioni OAuth (l'unica azione che richiede davvero l'utente). Gli
 * strumenti ad alto impatto sono etichettati come tali ("Modifica dati") ma
 * NON mostrano finti pulsanti di approvazione post-esecuzione: un'approvazione
 * preventiva reale richiederebbe pausa/ripresa del loop agentico (fase 2).
 */

import { maskSecrets } from "./agents/background/mask";
import { BRANDS } from "./brands";
import { formatDuration } from "./format-duration";
import { stepDetailsCopy } from "./i18n/step-details";
import { TOOL_LABELS, type ToolLabelLocale } from "./i18n/tool-labels";

export type AgentStatus =
  | "pending"
  | "running"
  | "completed"
  | "attention"
  | "failed"
  | "paused"
  | "approval";

/** Impatto operativo dello strumento: cosa può cambiare per l'utente. */
export type ToolImpact = "read" | "write" | "high";

export interface StepField {
  key: string;
  value: string;
  /** Comando o codice: si mostra in un blocco a parte, con gli a capo. */
  code?: boolean;
}

export interface AgentStep {
  id: string;
  /** Nome tecnico dello strumento, o "connection:<provider>" per le connessioni. */
  tool: string;
  label: string;
  /** Riepilogo leggibile dell'input (mai chiavi, payload o dati sensibili). */
  detail?: string;
  /** Dati usati dallo strumento, da leggere aprendo il passaggio (segreti esclusi). */
  fields?: StepField[];
  status: AgentStatus;
  impact: ToolImpact;
  /** Brand per il logo (integrazioni), es. "googlecalendar". */
  brand?: string;
  /** Icona del plugin (vedi SkillIcon) quando il passaggio è una skill. */
  skillIcon?: string;
  /** Provider OAuth per le card di approvazione connessione. */
  provider?: string;
  startedAt: number;
  endedAt?: number;
}

interface ToolMeta {
  labelIt: string;
  labelEn: string;
  impact: ToolImpact;
  brand?: string;
}

/**
 * Etichette operative curate per ogni strumento. Regola: descrivono l'AZIONE
 * ("Ricerca web", "Prenota evento"), mai il ragionamento del modello.
 */
const TOOL_META: Record<string, ToolMeta> = {
  web_search: { labelIt: "Ricerca web", labelEn: "Web search", impact: "read" },
  scrape_page: { labelIt: "Lettura pagina web", labelEn: "Reading web page", impact: "read" },
  read_file: { labelIt: "Lettura file", labelEn: "Reading file", impact: "read" },
  write_file: { labelIt: "Creazione file", labelEn: "Creating file", impact: "write" },
  run_python: { labelIt: "Esecuzione analisi", labelEn: "Running analysis", impact: "read" },
  shopify_search_products: { labelIt: "Ricerca catalogo Shopify", labelEn: "Searching Shopify catalog", impact: "read", brand: "shopify" },
  shopify_get_order_status: { labelIt: "Controllo ordine Shopify", labelEn: "Checking Shopify order", impact: "read", brand: "shopify" },
  shopify_list_abandoned_checkouts: { labelIt: "Lettura carrelli abbandonati", labelEn: "Reading abandoned carts", impact: "read", brand: "shopify" },
  cart_recovery_send: { labelIt: "Email di recupero carrelli", labelEn: "Cart recovery emails", impact: "high", brand: "gmail" },
  whatsapp_send_message: { labelIt: "Risposta WhatsApp", labelEn: "WhatsApp reply", impact: "high", brand: "whatsapp" },
  instagram_list_comments: { labelIt: "Lettura commenti Instagram", labelEn: "Reading Instagram comments", impact: "read", brand: "instagram" },
  instagram_reply_comment: { labelIt: "Risposta su Instagram", labelEn: "Instagram reply", impact: "high", brand: "instagram" },
  shopify_list_orders: { labelIt: "Lettura ordini Shopify", labelEn: "Reading Shopify orders", impact: "read", brand: "shopify" },
  shopify_build_cart_url: { labelIt: "Creazione link carrello", labelEn: "Creating cart link", impact: "write", brand: "shopify" },
  shopify_setup_store: { labelIt: "Configurazione store", labelEn: "Setting up store", impact: "high", brand: "shopify" },
  shopify_create_store: { labelIt: "Creazione store", labelEn: "Creating store", impact: "high", brand: "shopify" },
  shopify_list_customers: { labelIt: "Elenco clienti Shopify", labelEn: "Listing Shopify customers", impact: "read", brand: "shopify" },
  shopify_get_analytics: { labelIt: "Analisi vendite Shopify", labelEn: "Reading Shopify analytics", impact: "read", brand: "shopify" },
  shopify_create_product: { labelIt: "Creazione prodotto", labelEn: "Creating product", impact: "high", brand: "shopify" },
  shopify_create_discount: { labelIt: "Creazione sconto", labelEn: "Creating discount", impact: "high", brand: "shopify" },
  shopify_list_collections: { labelIt: "Elenco collezioni", labelEn: "Listing collections", impact: "read", brand: "shopify" },
  shopify_manage_collection: { labelIt: "Gestione collezione", labelEn: "Managing collection", impact: "high", brand: "shopify" },
  shopify_update_inventory: { labelIt: "Aggiornamento magazzino", labelEn: "Updating inventory", impact: "high", brand: "shopify" },
  calendar_search_availability: { labelIt: "Verifica disponibilità", labelEn: "Checking availability", impact: "read", brand: "googlecalendar" },
  list_emails: { labelIt: "Lettura email", labelEn: "Reading emails", impact: "read", brand: "gmail" },
  get_calendar_events: { labelIt: "Lettura calendario", labelEn: "Reading calendar", impact: "read", brand: "googlecalendar" },
  sheets_read_range: { labelIt: "Lettura foglio", labelEn: "Reading spreadsheet", impact: "read", brand: "googlesheets" },
  sheets_update_range: { labelIt: "Aggiornamento foglio", labelEn: "Updating spreadsheet", impact: "high", brand: "googlesheets" },
  sheets_append_row: { labelIt: "Aggiunta riga al foglio", labelEn: "Adding spreadsheet row", impact: "high", brand: "googlesheets" },
  gmail_send: { labelIt: "Invio email", labelEn: "Sending email", impact: "high", brand: "gmail" },
  gmail_trash: { labelIt: "Eliminazione email", labelEn: "Deleting email", impact: "high", brand: "gmail" },
  calendar_delete_event: { labelIt: "Eliminazione evento", labelEn: "Deleting event", impact: "high", brand: "googlecalendar" },
  calendar_set_reminder: { labelIt: "Impostazione promemoria", labelEn: "Setting reminder", impact: "write", brand: "googlecalendar" },
  calendar_book_event: { labelIt: "Prenotazione evento", labelEn: "Booking event", impact: "write", brand: "googlecalendar" },
  outlook_search_messages: { labelIt: "Ricerca email Outlook", labelEn: "Searching Outlook mail", impact: "read", brand: "microsoftoutlook" },
  outlook_read_message: { labelIt: "Lettura email Outlook", labelEn: "Reading Outlook email", impact: "read", brand: "microsoftoutlook" },
  outlook_list_unread: { labelIt: "Email non lette Outlook", labelEn: "Listing unread Outlook mail", impact: "read", brand: "microsoftoutlook" },
  outlook_create_draft: { labelIt: "Bozza email Outlook", labelEn: "Drafting Outlook email", impact: "write", brand: "microsoftoutlook" },
  outlook_create_reply_draft: { labelIt: "Bozza risposta Outlook", labelEn: "Drafting Outlook reply", impact: "write", brand: "microsoftoutlook" },
  outlook_send_message: { labelIt: "Invio email Outlook", labelEn: "Sending Outlook email", impact: "high", brand: "microsoftoutlook" },
  outlook_list_events: { labelIt: "Lettura calendario Outlook", labelEn: "Reading Outlook calendar", impact: "read", brand: "microsoftoutlook" },
  outlook_get_free_busy: { labelIt: "Disponibilità Outlook", labelEn: "Checking Outlook availability", impact: "read", brand: "microsoftoutlook" },
  outlook_create_event: { labelIt: "Evento Outlook", labelEn: "Creating Outlook event", impact: "write", brand: "microsoftoutlook" },
  outlook_update_event: { labelIt: "Modifica evento Outlook", labelEn: "Updating Outlook event", impact: "write", brand: "microsoftoutlook" },
  outlook_cancel_event: { labelIt: "Cancellazione evento Outlook", labelEn: "Cancelling Outlook event", impact: "high", brand: "microsoftoutlook" },
  docs_create_document: { labelIt: "Creazione documento Google", labelEn: "Creating Google Doc", impact: "write", brand: "googledocs" },
  docs_read_document: { labelIt: "Lettura documento Google", labelEn: "Reading Google Doc", impact: "read", brand: "googledocs" },
  docs_append_to_document: { labelIt: "Aggiunta a documento Google", labelEn: "Appending to Google Doc", impact: "write", brand: "googledocs" },
  docs_replace_text: { labelIt: "Sostituzione testo Docs", labelEn: "Replacing Docs text", impact: "write", brand: "googledocs" },
  docs_insert_table: { labelIt: "Tabella in documento Google", labelEn: "Inserting Docs table", impact: "write", brand: "googledocs" },
  docs_export_pdf: { labelIt: "Export PDF da Docs", labelEn: "Exporting Docs PDF", impact: "read", brand: "googledocs" },
  forms_create_form: { labelIt: "Creazione modulo", labelEn: "Creating form", impact: "write", brand: "googleforms" },
  forms_add_question: { labelIt: "Aggiunta domanda", labelEn: "Adding form question", impact: "write", brand: "googleforms" },
  forms_update_form: { labelIt: "Modifica modulo", labelEn: "Updating form", impact: "write", brand: "googleforms" },
  forms_get_form: { labelIt: "Lettura modulo", labelEn: "Reading form", impact: "read", brand: "googleforms" },
  forms_list_responses: { labelIt: "Lettura risposte", labelEn: "Listing form responses", impact: "read", brand: "googleforms" },
  forms_get_response_summary: { labelIt: "Sintesi risposte", labelEn: "Summarizing responses", impact: "read", brand: "googleforms" },
  forms_export_to_sheet: { labelIt: "Export risposte su Sheets", labelEn: "Exporting responses to Sheets", impact: "write", brand: "googleforms" },
  ga_list_properties: { labelIt: "Elenco proprietà Analytics", labelEn: "Listing Analytics properties", impact: "read", brand: "googleanalytics" },
  ga_run_report: { labelIt: "Report Analytics", labelEn: "Running Analytics report", impact: "read", brand: "googleanalytics" },
  ga_traffic_summary: { labelIt: "Sintesi traffico", labelEn: "Reading traffic summary", impact: "read", brand: "googleanalytics" },
  ga_top_pages: { labelIt: "Pagine top", labelEn: "Reading top pages", impact: "read", brand: "googleanalytics" },
  ga_conversions: { labelIt: "Lettura conversioni", labelEn: "Reading conversions", impact: "read", brand: "googleanalytics" },
  ga_compare_periods: { labelIt: "Confronto periodi", labelEn: "Comparing periods", impact: "read", brand: "googleanalytics" },
  ga_detect_anomalies: { labelIt: "Anomalie traffico", labelEn: "Detecting traffic anomalies", impact: "read", brand: "googleanalytics" },
  mailchimp_upsert_contact: { labelIt: "Contatto Mailchimp", labelEn: "Upserting Mailchimp contact", impact: "write", brand: "mailchimp" },
  mailchimp_add_tags: { labelIt: "Tag Mailchimp", labelEn: "Adding Mailchimp tags", impact: "write", brand: "mailchimp" },
  mailchimp_create_campaign_draft: { labelIt: "Bozza campagna", labelEn: "Drafting campaign", impact: "write", brand: "mailchimp" },
  mailchimp_set_campaign_content: { labelIt: "Contenuto campagna", labelEn: "Setting campaign content", impact: "write", brand: "mailchimp" },
  mailchimp_get_campaign_report: { labelIt: "Report campagna", labelEn: "Reading campaign report", impact: "read", brand: "mailchimp" },
  mailchimp_schedule_campaign: { labelIt: "Programmazione campagna", labelEn: "Scheduling campaign", impact: "high", brand: "mailchimp" },
  mailchimp_send_campaign: { labelIt: "Invio campagna", labelEn: "Sending campaign", impact: "high", brand: "mailchimp" },
  lead_capture_submit: { labelIt: "Salvataggio lead", labelEn: "Saving lead", impact: "write", brand: "hubspot" },
  lead_capture_enrich: { labelIt: "Arricchimento lead", labelEn: "Enriching lead", impact: "read", brand: "hubspot" },
  lead_capture_notify_sales: { labelIt: "Avviso al team vendite", labelEn: "Notifying sales team", impact: "write", brand: "slack" },
  escalate_to_human: { labelIt: "Passaggio a una persona", labelEn: "Handing over to a person", impact: "write" },
  quote_generate: { labelIt: "Preparazione preventivo", labelEn: "Preparing quote", impact: "write" },
  quote_send_email: { labelIt: "Invio preventivo", labelEn: "Sending quote", impact: "high", brand: "gmail" },
  google_reviews_list: { labelIt: "Lettura recensioni", labelEn: "Reading reviews", impact: "read", brand: "google" },
  google_reviews_reply: { labelIt: "Risposta a recensione", labelEn: "Replying to review", impact: "high", brand: "google" },
  finance_get_cashflow: { labelIt: "Analisi flussi di cassa", labelEn: "Analyzing cash flow", impact: "read", brand: "stripe" },
  finance_create_invoice: { labelIt: "Creazione fattura", labelEn: "Creating invoice", impact: "high", brand: "stripe" },
  finance_send_reminder: { labelIt: "Sollecito pagamento", labelEn: "Sending payment reminder", impact: "high", brand: "stripe" },
  hr_parse_cv: { labelIt: "Analisi CV", labelEn: "Parsing CV", impact: "read" },
  hr_score_candidate: { labelIt: "Valutazione candidato", labelEn: "Scoring candidate", impact: "read" },
  social_generate_calendar: { labelIt: "Piano contenuti social", labelEn: "Planning social content", impact: "write", brand: "instagram" },
  social_schedule_post: { labelIt: "Programmazione post", labelEn: "Scheduling post", impact: "high", brand: "instagram" },
  request_integration_connect: { labelIt: "Richiesta connessione", labelEn: "Connection request", impact: "write" },
  marketplace_add_to_cart: { labelIt: "Aggiunta al carrello", labelEn: "Adding to cart", impact: "write" },
  integration_disconnect: { labelIt: "Disconnessione integrazione", labelEn: "Disconnecting integration", impact: "high" },
  quiz_create: { labelIt: "Creazione quiz", labelEn: "Creating quiz", impact: "write" },
  flashcards_create: { labelIt: "Creazione flashcard", labelEn: "Creating flashcards", impact: "write" },
  create_presentation: { labelIt: "Creazione presentazione", labelEn: "Creating presentation", impact: "write" },
  create_artifact: { labelIt: "Creazione artefatto", labelEn: "Creating artifact", impact: "write" },
  update_artifact: { labelIt: "Modifica artefatto", labelEn: "Updating artifact", impact: "write" },
  rewrite_artifact: { labelIt: "Riscrittura artefatto", labelEn: "Rewriting artifact", impact: "write" },
  // Cartella del computer collegata dall'app desktop (eseguiti dal client).
  local_folder_list_files: { labelIt: "Elenco file della cartella", labelEn: "Listing folder files", impact: "read" },
  local_folder_read_file: { labelIt: "Lettura file dal computer", labelEn: "Reading file from computer", impact: "read" },
  local_folder_search: { labelIt: "Ricerca nella cartella", labelEn: "Searching the folder", impact: "read" },
  local_folder_write_file: { labelIt: "Scrittura file sul computer", labelEn: "Writing file on computer", impact: "write" },
  // Browser dell'agente nel pannello della chat (eseguiti dal desktop).
  browser_navigate: { labelIt: "Apertura pagina", labelEn: "Opening page", impact: "read" },
  browser_click: { labelIt: "Clic sulla pagina", labelEn: "Clicking on the page", impact: "write" },
  browser_type: { labelIt: "Scrittura nella pagina", labelEn: "Typing on the page", impact: "write" },
  browser_scroll: { labelIt: "Scorrimento pagina", labelEn: "Scrolling the page", impact: "read" },
  browser_extract_content: { labelIt: "Lettura pagina", labelEn: "Reading the page", impact: "read" },
  browser_screenshot: { labelIt: "Screenshot della pagina", labelEn: "Taking a screenshot", impact: "read" },
  // Studio video: gira nella sandbox della chat.
  video_open: { labelIt: "Apertura dello studio video", labelEn: "Opening the video studio", impact: "read" },
  video_look: { labelIt: "Analisi dei fotogrammi", labelEn: "Checking video frames", impact: "read" },
  video_transcribe: { labelIt: "Trascrizione del parlato", labelEn: "Transcribing speech", impact: "read" },
  video_preview: { labelIt: "Anteprima del montaggio", labelEn: "Previewing the edit", impact: "write" },
  image_create: { labelIt: "Creazione dell'immagine", labelEn: "Creating the image", impact: "write" },
  video_render: { labelIt: "Creazione del video", labelEn: "Rendering the video", impact: "write" },
  // Terminale e sotto-agenti dello spazio di lavoro.
  terminal_exec: { labelIt: "Comando nel terminale", labelEn: "Running a command", impact: "write" },
  vps_exec: { labelIt: "Comando sul tuo server", labelEn: "Command on your server", impact: "high" },
  terminal_read_output: { labelIt: "Lettura del terminale", labelEn: "Reading the terminal", impact: "read" },
  save_instruction: { labelIt: "Istruzione salvata in memoria", labelEn: "Saving to memory", impact: "write" },
  forget_instruction: { labelIt: "Istruzione tolta dalla memoria", labelEn: "Removing from memory", impact: "write" },
  create_schedule: { labelIt: "Creazione azione pianificata", labelEn: "Creating scheduled action", impact: "write" },
  install_skill: { labelIt: "Attivazione skill", labelEn: "Activating skill", impact: "write" },
  spawn_subagent: { labelIt: "Avvio di un subagente", labelEn: "Starting a sub-agent", impact: "read" },
  // Altre chat dell'utente e repository GitHub collegato.
  sessions_list: { labelIt: "Ricerca nelle altre chat", labelEn: "Searching other chats", impact: "read" },
  sessions_read: { labelIt: "Lettura di un'altra chat", labelEn: "Reading another chat", impact: "read" },
  sessions_send: { labelIt: "Messaggio a un'altra chat", labelEn: "Messaging another chat", impact: "write" },
  github_repo_info: { labelIt: "Lettura del repository", labelEn: "Reading the repository", impact: "read", brand: "github" },
  github_repo_list_files: { labelIt: "Elenco file del repository", labelEn: "Listing repository files", impact: "read", brand: "github" },
  github_repo_read_file: { labelIt: "Lettura file del repository", labelEn: "Reading repository file", impact: "read", brand: "github" },
  github_repo_write_file: { labelIt: "Scrittura file nel repository", labelEn: "Writing repository file", impact: "write", brand: "github" },
  github_repo_create_branch: { labelIt: "Creazione branch", labelEn: "Creating branch", impact: "write", brand: "github" },
  github_repo_create_pull_request: { labelIt: "Apertura pull request", labelEn: "Opening pull request", impact: "write", brand: "github" },
  github_repo_list_branches: { labelIt: "Elenco branch", labelEn: "Listing branches", impact: "read", brand: "github" },
  github_repo_switch_branch: { labelIt: "Cambio di branch", labelEn: "Switching branch", impact: "read", brand: "github" },
  github_repo_commit_files: { labelIt: "Commit e push", labelEn: "Commit and push", impact: "write", brand: "github" },
  github_repo_compare: { labelIt: "Confronto fra branch", labelEn: "Comparing branches", impact: "read", brand: "github" },
  github_repo_list_commits: { labelIt: "Lettura degli ultimi commit", labelEn: "Reading recent commits", impact: "read", brand: "github" },
  github_repo_merge_branch: { labelIt: "Unione di branch", labelEn: "Merging branches", impact: "high", brand: "github" },
  github_repo_merged_branches: { labelIt: "Ricerca branch già uniti", labelEn: "Finding merged branches", impact: "read", brand: "github" },
  github_repo_delete_branches: { labelIt: "Pulizia dei branch", labelEn: "Cleaning up branches", impact: "high", brand: "github" },
  github_repo_list_pull_requests: { labelIt: "Elenco pull request", labelEn: "Listing pull requests", impact: "read", brand: "github" },
  github_repo_read_pull_request: { labelIt: "Lettura pull request", labelEn: "Reading pull request", impact: "read", brand: "github" },
  github_repo_read_job_log: { labelIt: "Lettura log dei test", labelEn: "Reading test logs", impact: "read", brand: "github" },
  github_repo_review_pull_request: { labelIt: "Revisione pull request", labelEn: "Reviewing pull request", impact: "write", brand: "github" },
  github_repo_comment_pull_request: { labelIt: "Commento alla pull request", labelEn: "Commenting on pull request", impact: "write", brand: "github" },
  github_repo_merge_pull_request: { labelIt: "Unione pull request", labelEn: "Merging pull request", impact: "high", brand: "github" },
  subagent_wait: { labelIt: "Attesa dei subagenti", labelEn: "Waiting for sub-agents", impact: "read" },
};

function humanizeToolName(tool: string): string {
  return tool
    .split("_")
    .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(" ");
}

/** Strumenti che fanno la stessa cosa in un altro posto: stessa etichetta. */
const SAME_LABEL: Record<string, string> = {
  sandbox_exec: "terminal_exec",
  sandbox_read_output: "terminal_read_output",
  sandbox_write_file: "write_file",
  sandbox_read_file: "read_file",
  sandbox_list_files: "local_folder_list_files",
  local_folder_apply_diff: "local_folder_write_file",
};

/** Strumento di un connettore: `mcp__<server>__<tool>`, o `mcpl__` se gira sul computer. */
export function isConnectorTool(tool: string): boolean {
  return /^mcpl?__.+?__./.test(tool);
}

/**
 * App e azione dietro uno strumento di un connettore. `appName` arriva dal
 * server: l'id di un connettore aggiunto a mano è casuale e non dice nulla.
 */
function connectorOf(tool: string, appName?: string): { app: string; brand?: string; action: string } | null {
  const match = /^(mcpl?)__(.+?)__(.+)$/.exec(tool);
  if (!match) return null;
  const [, kind, id, rawAction] = match;
  // Fuori ciò che serve solo a rendere unico l'id: "github-mcp", "db_ab12", "custom-<uuid>".
  const server = kind === "mcpl" ? id.replace(/_[^_]{4}$/, "") : id.replace(/-(mcp|native)$/, "").replace(/^custom-.*/, "");
  const known = [server, appName ?? ""].map((n) => n.toLowerCase().replace(/[^a-z0-9]/g, "")).find((n) => Object.hasOwn(BRANDS, n));
  // I nomi troppo lunghi finiscono con un hash (vedi mcp/naming.ts).
  const words = (tool.length === 64 ? rawAction.replace(/_[0-9a-f]{8}$/, "") : rawAction)
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .trim()
    .toLowerCase();
  const action = server && words.startsWith(`${server} `) ? words.slice(server.length + 1) : words;
  return {
    app: known ? BRANDS[known].title : appName || humanizeToolName(server),
    brand: known ?? (server || undefined),
    action: action.charAt(0).toUpperCase() + action.slice(1),
  };
}

export function getToolLabel(name: string, locale: string, appName?: string): string {
  const connector = connectorOf(name, appName);
  if (connector) return [connector.app, connector.action].filter(Boolean).join(" · ");
  const tool = SAME_LABEL[name] ?? name;
  const meta = TOOL_META[tool];
  if (!meta) return humanizeToolName(tool);
  if (locale === "it") return meta.labelIt;
  if (locale === "en") return meta.labelEn;
  // Le altre lingue stanno in i18n/tool-labels.ts; se manca, vale l'inglese.
  return TOOL_LABELS[locale as ToolLabelLocale]?.[tool] ?? meta.labelEn;
}

/** Nomi degli strumenti che hanno un'etichetta: serve al test delle traduzioni. */
export function listLabelledTools(): string[] {
  return Object.keys(TOOL_META);
}

export function getToolImpact(tool: string): ToolImpact {
  return TOOL_META[tool]?.impact ?? "read";
}

export function getToolBrand(tool: string): string | undefined {
  return TOOL_META[tool]?.brand;
}

/** Campi input sicuri da mostrare (mai segreti o payload interni). */
const SUMMARY_FIELDS = [
  "query",
  "path",
  "url",
  "filename",
  "to",
  "subject",
  "title",
  "topic",
  "shop",
  "domain",
  "order",
  "product",
  "provider",
  "agent_slug",
  "agent",
  "file",
  "text",
  "message",
] as const;

function truncate(value: string, max = 64): string {
  const clean = value.replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

/**
 * Riepilogo leggibile dell'input dello strumento. Mostra solo il primo campo
 * significativo (query, URL/host, file, destinatario...), troncato. Per gli
 * URL mostra solo l'host per non esporre token o path sensibili.
 */
export function summarizeToolInput(input: unknown): string | undefined {
  if (!input || typeof input !== "object") return undefined;
  const record = input as Record<string, unknown>;
  // Invio a gruppo (recupero carrelli): quanti destinatari, sconto e
  // durata contano più dell'oggetto, che da solo nasconderebbe la portata.
  if (Array.isArray(record.checkout_ids)) {
    const n = record.checkout_ids.length;
    const pct = record.discount_percent === undefined ? 10 : Number(record.discount_percent) || 0;
    const days = Number(record.expires_days) || 7;
    const subject = typeof record.subject === "string" ? record.subject : "";
    return truncate(
      [`×${n}`, pct > 0 ? `−${pct}% · ${days}d` : "", subject ? `“${subject}”` : ""].filter(Boolean).join(" · "),
      96,
    );
  }
  for (const field of SUMMARY_FIELDS) {
    const value = record[field];
    if (typeof value !== "string" || !value.trim()) continue;
    if (field === "url") {
      try {
        return truncate(new URL(value).hostname, 48);
      } catch {
        return truncate(value, 48);
      }
    }
    return truncate(value);
  }
  return undefined;
}

const SECRET_KEY = /token|secret|passw|api_?key|authorization|credential|cookie|otp$/i;
const CODE_KEYS = new Set(["command", "code", "script"]);
const MAX_FIELDS = 8;
const MAX_VALUE = 1000;

function fieldText(value: unknown): string {
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return "";
    return value.every((v) => typeof v === "string" || typeof v === "number") ? value.join(", ") : `×${value.length}`;
  }
  if (typeof value !== "string") return "";
  const text = value.trim();
  // Un indirizzo può portare chiavi nella parte dopo "?" e credenziali prima dell'host.
  if (/^https?:\/\/\S+$/i.test(text)) {
    try {
      const url = new URL(text);
      return url.origin + url.pathname;
    } catch {
      return "";
    }
  }
  return text;
}

/**
 * Dati usati dallo strumento, per chi apre il passaggio. Restano fuori i campi
 * che sono segreti; dentro gli altri si coprono chiavi e token riconoscibili.
 */
export function toolInputFields(input: unknown): StepField[] {
  if (!input || typeof input !== "object" || Array.isArray(input)) return [];
  const fields: StepField[] = [];
  for (const [key, raw] of Object.entries(input)) {
    if (fields.length === MAX_FIELDS) break;
    if (SECRET_KEY.test(key)) continue;
    // Prima si coprono i segreti, poi si taglia: un token a metà non si riconosce più.
    const value = maskSecrets(fieldText(raw));
    if (!value) continue;
    fields.push({
      key,
      value: value.length > MAX_VALUE ? `${value.slice(0, MAX_VALUE)}…` : value,
      ...(CODE_KEYS.has(key) ? { code: true } : {}),
    });
  }
  return fields;
}

let stepCounter = 0;

export function createToolStep(
  tool: string,
  input: unknown,
  locale: string,
  /** Nome dell'app del connettore, dal server. */
  appName?: string,
): AgentStep {
  stepCounter += 1;
  const connector = connectorOf(tool, appName);
  const fields = [
    ...(connector?.app ? [{ key: "connector", value: connector.app }] : []),
    ...toolInputFields(input),
  ] as StepField[];
  const command = fields.find((f) => f.code)?.value;
  return {
    id: `step-${Date.now()}-${stepCounter}`,
    tool,
    label: getToolLabel(tool, locale, appName),
    detail: summarizeToolInput(input) ?? (command ? truncate(command) : undefined),
    ...(fields.length > 0 ? { fields } : {}),
    status: "running",
    impact: getToolImpact(tool),
    brand: connector ? connector.brand : getToolBrand(tool),
    startedAt: Date.now(),
  };
}

/** Skill caricata per la risposta (evento `skill` dello stream): nasce già completata. */
export function createSkillStep(event: unknown, locale: string): AgentStep | null {
  const { slug, name, plugin, icon } = (event ?? {}) as Record<string, unknown>;
  if (typeof slug !== "string" || typeof name !== "string" || !name) return null;
  const now = Date.now();
  return {
    id: `step-${now}-${++stepCounter}`,
    tool: `skill:${slug}`,
    label: `${stepDetailsCopy(locale).skill}: ${name}`,
    ...(typeof plugin === "string" ? { fields: [{ key: "plugin", value: plugin }] } : {}),
    status: "completed",
    impact: "read",
    skillIcon: typeof icon === "string" ? icon : "package",
    startedAt: now,
    endedAt: now,
  };
}

export function createConnectionStep(provider: string): AgentStep {
  stepCounter += 1;
  const name = provider.charAt(0).toUpperCase() + provider.slice(1);
  return {
    id: `step-${Date.now()}-${stepCounter}`,
    tool: `connection:${provider}`,
    label: name,
    status: "approval",
    impact: "write",
    provider,
    startedAt: Date.now(),
  };
}

export function completeStep(step: AgentStep): AgentStep {
  return { ...step, status: "completed", endedAt: Date.now() };
}

export function failStep(step: AgentStep): AgentStep {
  return { ...step, status: "failed", endedAt: Date.now() };
}

/** Secondi con un decimale per il badge di durata. */
export function stepDurationSecs(step: AgentStep): string | null {
  if (!step.endedAt) return null;
  const ms = step.endedAt - step.startedAt;
  return ms < 100 ? null : formatDuration(ms);
}

/** Riassunto di più passaggi: i primi due strumenti diversi, poi quanti altri. */
export function summarizeSteps(steps: AgentStep[]): string {
  const labels = [...new Set(steps.map((s) => s.label))];
  const rest = labels.length - 2;
  return labels.slice(0, 2).join(", ") + (rest > 0 ? ` +${rest}` : "");
}
