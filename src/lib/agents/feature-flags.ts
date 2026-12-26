/**
 * Feature flag per controllare quali agenti e quali tool sono disponibili.
 *
 * Perché esistono: permettono di regolare la superficie del prodotto senza
 * toccare il codice:
 * - lanciare solo con alcuni agenti invece dell'intero catalogo
 * - controllare quali tool sono attivi per ogni agente
 * - distribuire gradualmente le feature a clienti specifici
 * - ridurre la superficie per le prime demo
 *
 * La configurazione attiva viene scelta da env var (JSON custom oppure preset
 * verticale) con fallback sulla piattaforma completa.
 */

import { AGENT_RUNTIME } from "./registry";

export type FeatureFlags = {
  // Agenti abilitati (per slug)
  enabledAgents: string[];

  // Tool abilitati globalmente (sovrascrivono le impostazioni a livello agente)
  enabledTools: string[];

  // Sovrascritture dei tool per singolo agente
  // Se specificati, questi tool sono attivi per l'agente a prescindere da defaultTools
  agentToolOverrides: Record<string, string[]>;

  // Se abilitare i tool opzionali di default
  enableOptionalToolsByDefault: boolean;
};

/**
 * Preset di lancio con i primi 10 agenti (verticale Shopify e-commerce).
 */
export const ACTIVE_10_AGENTS = [
  "shopify-agent",
  "lead-capture",
  "support-agent",
  "calendar-booking",
  "quote-agent",
  "reviews-agent",
  "seo-agent",
  "email-manager",
  "copywriter",
  "business-manager",
];

/** Agenti abilitati di default: i 10 della verticale Shopify + 8 trasversali
 *  (finanza, HR, social, inventory, network, assistente personale, ordini e
 *  spedizioni, recupero carrelli). Il numero nel nome deve riflettere il
 *  conteggio REALE della lista (10 + 8 = 18): se se ne aggiunge uno, si
 *  aggiorna anche qui. Il catalogo completo — compresi gli agenti "in
 *  arrivo" — vive in src/lib/agents.ts. */
export const ACTIVE_18_AGENTS = [
  ...ACTIVE_10_AGENTS,
  "order-shipping-manager",
  "cart-recovery-agent",
  "finance-manager",
  "personal-assistant",
  "hr-recruiter",
  "social-media-agent",
  "inventory-logistics",
  "network-marketing",
];

export const ALL_TOOLS_LIST = [
  "web_search",
  "scrape_page",
  "read_file",
  "write_file",
  "run_python",
  "quote_generate",
  "quote_send_email",
  "google_reviews_list",
  "google_reviews_reply",
  "shopify_create_store",
  "shopify_setup_store",
  "woocommerce_create_store",
  "woocommerce_setup_store",
  "shopify_search_products",
  "shopify_get_order_status",
  "shopify_list_orders",
  "shopify_list_abandoned_checkouts",
  "cart_recovery_send",
  "shopify_build_cart_url",
  "shopify_list_customers",
  "shopify_get_analytics",
  "shopify_create_product",
  "shopify_create_discount",
  "shopify_list_collections",
  "shopify_manage_collection",
  "shopify_update_inventory",
  "calendar_search_availability",
  "calendar_book_event",
  "calendar_delete_event",
  "calendar_set_reminder",
  "get_calendar_events",
  "sheets_read_range",
  "sheets_update_range",
  "sheets_append_row",
  "github_list_repos",
  "github_list_issues",
  "github_create_issue",
  "clickup_list_spaces",
  "clickup_list_tasks",
  "clickup_create_task",
  "asana_list_workspaces",
  "asana_list_projects",
  "asana_list_tasks",
  "asana_create_task",
  "list_emails",
  "gmail_create_draft",
  "gmail_send",
  "gmail_trash",
  "lead_capture_submit",
  "lead_capture_enrich",
  "lead_capture_notify_sales",
  "escalate_to_human",
  "finance_get_cashflow",
  "finance_create_invoice",
  "finance_send_reminder",
  "hr_parse_cv",
  "hr_score_candidate",
  "social_generate_calendar",
  "social_schedule_post",
  // Notion / Slack / HubSpot: tool che rendono usabili le tre integrazioni
  // che altrimenti resterebbero "collegate" ma inerti per gli agenti.
  "notion_search",
  "notion_read_page",
  "notion_create_page",
  "notion_append_blocks",
  "slack_list_channels",
  "slack_post_message",
  "slack_read_channel",
  "hubspot_search_contacts",
  "hubspot_get_contact",
  "hubspot_create_contact",
  "hubspot_update_contact",
  "hubspot_list_companies",
  // Google Drive (batch 2): sola lettura, vedi Open Decision 14.
  "drive_search_files",
  "drive_read_file",
  "drive_list_folder",
  // Airtable (batch 2): sola lettura, vedi Open Decision 14.
  "airtable_list_bases",
  "airtable_list_tables",
  "airtable_list_records",
  // Trello (batch 2): sola lettura, vedi Open Decision 14.
  "trello_list_boards",
  "trello_list_cards",
  // WooCommerce (batch 2): sola lettura, vedi Open Decision 14.
  "woo_list_products",
  "woo_get_product",
  "woo_list_orders",
  "woo_get_order",
  "woo_get_customer",
  // Mailchimp (batch 2): sola lettura, vedi Open Decision 14. Nessun invio
  // campagna e nessun iscritto aggiunto.
  "mailchimp_list_audiences",
  "mailchimp_get_audience_stats",
  "mailchimp_list_campaigns",
  // Mailchimp scritture GDPR (consenso esplicito, invio con approvazione +
  // compliance-check): programmazione e invio richiedono conferma.
  "mailchimp_upsert_contact",
  "mailchimp_add_tags",
  "mailchimp_create_campaign_draft",
  "mailchimp_set_campaign_content",
  "mailchimp_get_campaign_report",
  "mailchimp_schedule_campaign",
  "mailchimp_send_campaign",
  // Microsoft 365 (Word/Excel/PowerPoint/OneNote): una connessione abilita i
  // quattro documenti. Le scritture su contenuto esistente richiedono conferma
  // (vedi lib/agents/tool-confirmation.ts).
  "word_create",
  "word_append",
  "word_read",
  "excel_create",
  "excel_read_range",
  "excel_write_range",
  "powerpoint_create",
  "onenote_list",
  "onenote_create_page",
  "onenote_append",
  "onenote_read",
  // Microsoft Outlook (email + calendario): invio e cancellazione con conferma.
  "outlook_search_messages",
  "outlook_read_message",
  "outlook_list_unread",
  "outlook_create_draft",
  "outlook_create_reply_draft",
  "outlook_send_message",
  "outlook_list_events",
  "outlook_get_free_busy",
  "outlook_create_event",
  "outlook_update_event",
  "outlook_cancel_event",
  // Google Docs (creazione, lettura, append, replace, tabelle, export PDF).
  "docs_create_document",
  "docs_read_document",
  "docs_append_to_document",
  "docs_replace_text",
  "docs_insert_table",
  "docs_export_pdf",
  // Google Forms (creazione form, domande, risposte, export su Sheets).
  "forms_create_form",
  "forms_add_question",
  "forms_update_form",
  "forms_get_form",
  "forms_list_responses",
  "forms_get_response_summary",
  "forms_export_to_sheet",
  // Google Analytics 4 (sola lettura, metriche aggregate).
  "ga_list_properties",
  "ga_run_report",
  "ga_traffic_summary",
  "ga_top_pages",
  "ga_conversions",
  "ga_compare_periods",
  "ga_detect_anomalies",
  // Quiz e flashcard interattive (file HTML autonomi): seguono write_file,
  // vedi getEnabledToolsForAgent. Nessuna conferma: creano file nuovi.
  "quiz_create",
  "flashcards_create",
  "create_presentation",
  // Artifact versionati (create/update/rewrite): seguono write_file come sopra.
  "create_artifact",
  "update_artifact",
  "rewrite_artifact",
  "request_integration_connect",
  "marketplace_add_to_cart",
  "integration_disconnect",
];

/**
 * Strumenti Meta (WhatsApp Business, Instagram): pronti ma spenti finché
 * l'app Meta non supera l'App Review. Si accendono con
 * META_MESSAGING_ENABLED=1, solo per gli agenti elencati qui; fuori da
 * ALL_TOOLS_LIST di proposito, così senza il flag nessuna strada li espone.
 */
export const META_TOOLS_BY_AGENT: Record<string, readonly string[]> = {
  "support-agent": ["whatsapp_send_message", "instagram_list_comments", "instagram_reply_comment"],
  "social-media-agent": ["instagram_list_comments", "instagram_reply_comment"],
};

/**
 * Configurazione di default per il lancio verticale Shopify e-commerce.
 */
export const SHOPIFY_LAUNCH_CONFIG: FeatureFlags = {
  enabledAgents: [...ACTIVE_18_AGENTS],
  enabledTools: ALL_TOOLS_LIST,
  agentToolOverrides: {},
  enableOptionalToolsByDefault: true,
};

/**
 * Configurazione per la verticale servizi (ristoranti, professionisti, immobiliare)
 */
export const SERVICES_LAUNCH_CONFIG: FeatureFlags = {
  enabledAgents: [...ACTIVE_18_AGENTS],
  enabledTools: ALL_TOOLS_LIST,
  agentToolOverrides: {},
  enableOptionalToolsByDefault: true,
};

/**
 * Configurazione piattaforma completa (tutti gli agenti attivi abilitati:
 * gli stessi di ACTIVE_18_AGENTS, elencati da capo perché ogni verticale
 * possa tagliare la lista che le serve)
 */
export const FULL_PLATFORM_CONFIG: FeatureFlags = {
  enabledAgents: [...ACTIVE_18_AGENTS],
  enabledTools: ALL_TOOLS_LIST,
  agentToolOverrides: {},
  enableOptionalToolsByDefault: true,
};

/**
 * Restituisce la configurazione feature flag attiva.
 * Priorità:
 * 1. Variabile d'ambiente AGENTCLOUD_FEATURE_FLAGS (stringa JSON)
 * 2. Variabile d'ambiente AGENTCLOUD_VERTICAL (shopify | services | full)
 * 3. Default: FULL_PLATFORM_CONFIG (tutti gli agenti attivi)
 */
export function getFeatureFlags(): FeatureFlags {
  // Controlla eventuale config JSON custom
  const customConfig = process.env.AGENTCLOUD_FEATURE_FLAGS;
  if (customConfig) {
    try {
      return JSON.parse(customConfig) as FeatureFlags;
    } catch (error) {
      console.error("Impossibile parsare AGENTCLOUD_FEATURE_FLAGS:", error);
    }
  }

  // Controlla il preset verticale
  const vertical = process.env.AGENTCLOUD_VERTICAL?.toLowerCase();

  switch (vertical) {
    case "services":
      return SERVICES_LAUNCH_CONFIG;
    case "shopify":
      return SHOPIFY_LAUNCH_CONFIG;
    case "full":
    case "all":
    default:
      return FULL_PLATFORM_CONFIG;
  }
}

/**
 * Dice se un agente è abilitato dalla configurazione attiva.
 */
export function isAgentEnabled(agentId: string): boolean {
  const flags = getFeatureFlags();
  return flags.enabledAgents.includes(agentId);
}

/**
 * Restituisce l'elenco dei tool abilitati per un agente, rispettando i
 * feature flag e la configurazione dell'agente nel registry.
 */
export function getEnabledToolsForAgent(agentId: string): string[] {
  const flags = getFeatureFlags();
  const config = AGENT_RUNTIME[agentId];

  if (!config) {
    return [];
  }

  // Si parte dai tool di default dell'agente...
  const enabledTools = new Set<string>(config.defaultTools);

  // ...poi si aggiungono eventuali override specifici per l'agente...
  if (flags.agentToolOverrides[agentId]) {
    flags.agentToolOverrides[agentId].forEach((tool: string) =>
      enabledTools.add(tool),
    );
  }

  // ...e i tool opzionali se il flag globale li attiva di default.
  if (flags.enableOptionalToolsByDefault && config.optionalTools) {
    config.optionalTools.forEach((tool: string) => enabledTools.add(tool));
  }

  // Connection card tool is always available (Claude-style inline connect)
  enabledTools.add("request_integration_connect");
  // Cart + disconnect tools are always available: they act only on explicit
  // user request (see tool descriptions) and the global filter must not strip them.
  enabledTools.add("marketplace_add_to_cart");
  enabledTools.add("integration_disconnect");

  // Quiz e flashcard seguono write_file: un agente che sa produrre file sa anche
  // produrre quiz/flashcard interattive (stesso canale di consegna, blocco
  // <agentcloud_file type="html">). Un punto solo invece di 15 liste da allineare.
  // Stessa regola per gli artifact versionati (create/update/rewrite) e per le
  // presentazioni (deck HTML autonomo, stesso blocco di consegna).
  if (enabledTools.has("write_file")) {
    enabledTools.add("quiz_create");
    enabledTools.add("flashcards_create");
    enabledTools.add("create_presentation");
    enabledTools.add("create_artifact");
    enabledTools.add("update_artifact");
    enabledTools.add("rewrite_artifact");
  }

  const metaTools =
    process.env.META_MESSAGING_ENABLED === "1" ? (META_TOOLS_BY_AGENT[agentId] ?? []) : [];

  // Infine si filtra con l'elenco globale dei tool abilitati (se presente),
  // così un tool bandito globalmente non può essere riattivato da un agente.
  // request_integration_connect / marketplace_add_to_cart / integration_disconnect bypass the global filter.
  if (flags.enabledTools.length > 0) {
    return [
      ...Array.from(enabledTools).filter(
        (tool: string) =>
          tool === "request_integration_connect" ||
          tool === "marketplace_add_to_cart" ||
          tool === "integration_disconnect" ||
          flags.enabledTools.includes(tool),
      ),
      ...metaTools,
    ];
  }

  return [...Array.from(enabledTools), ...metaTools];
}

/**
 * Restituisce tutti gli agenti abilitati con la loro configurazione e
 * l'elenco dei tool effettivamente attivi per ciascuno.
 */
export function getEnabledAgents() {
  const flags = getFeatureFlags();

  return Object.entries(AGENT_RUNTIME)
    .filter(([agentId]) => flags.enabledAgents.includes(agentId))
    .map(([agentId, config]) => ({
      ...config,
      enabledTools: getEnabledToolsForAgent(agentId),
    }));
}
