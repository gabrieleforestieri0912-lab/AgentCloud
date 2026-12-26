/**
 * Impostazioni per agente scelte dall'utente: budget di ogni esecuzione e
 * notifiche. Il livello di autonomia NON sta qui: vive in `agent_autonomy`,
 * dove lo legge il runner (vedi ./autonomy.ts).
 *
 * Modulo puro (niente DB): valori di default, validazione e raggruppamento
 * delle azioni con effetti per la pagina impostazioni. La lettura dal DB è in
 * ./agent-settings-store.ts.
 */

import { SIDE_EFFECT_TOOLS } from "./autonomy";

export type AgentSettings = {
  /** Nome dato dall'utente all'agente; vuoto = nome del catalogo. */
  customName: string;
  /** Crediti massimi per esecuzione in background. */
  maxCreditsPerRun: number;
  /** Passi (chiamate al modello) massimi per esecuzione. */
  maxStepsPerRun: number;
  /** Notifica quando l'agente chiede un'approvazione. */
  notifyApprovals: boolean;
  /** Notifica quando l'agente completa un'azione (email inviata, prodotto creato…). */
  notifyActions: boolean;
  /** Le notifiche scelte sopra arrivano anche via SMS al numero verificato. */
  notifySms: boolean;
  /** Le notifiche scelte sopra arrivano anche sulla chat Telegram collegata. */
  notifyTelegram: boolean;
};

/** Stessi default di `createBackgroundRun` quando nessuno li sceglie. */
export const AGENT_SETTINGS_DEFAULTS: AgentSettings = {
  customName: "",
  maxCreditsPerRun: 50,
  maxStepsPerRun: 20,
  notifyApprovals: true,
  notifyActions: true,
  notifySms: false,
  notifyTelegram: false,
};

export const AGENT_SETTINGS_LIMITS = {
  maxCreditsPerRun: { min: 1, max: 5_000 },
  maxStepsPerRun: { min: 1, max: 100 },
} as const;

export const AGENT_NAME_MAX_LENGTH = 30;

/** Una riga sola, senza markup: il nome finisce nella UI, nel prompt e negli SMS. */
function cleanName(value: unknown): string {
  if (typeof value !== "string") return "";
  const clean = value.replace(/[\p{C}<>*`"[\]]/gu, " ").replace(/\s+/g, " ").trim();
  return [...clean].slice(0, AGENT_NAME_MAX_LENGTH).join("").trim();
}

/** Chiave in `user_preferences`: una riga per agente. */
export function agentSettingsKey(agentSlug: string): string {
  return `agent_settings:${agentSlug}`;
}

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === "number" ? value : typeof value === "string" ? Number(value) : NaN;
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.trunc(n)));
}

/** Valori ripuliti: ciò che non è valido torna al default, i numeri restano nei limiti. */
export function sanitizeAgentSettings(raw: unknown): AgentSettings {
  const v = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const d = AGENT_SETTINGS_DEFAULTS;
  const l = AGENT_SETTINGS_LIMITS;
  return {
    customName: cleanName(v.customName),
    maxCreditsPerRun: clampInt(v.maxCreditsPerRun, d.maxCreditsPerRun, l.maxCreditsPerRun.min, l.maxCreditsPerRun.max),
    maxStepsPerRun: clampInt(v.maxStepsPerRun, d.maxStepsPerRun, l.maxStepsPerRun.min, l.maxStepsPerRun.max),
    notifyApprovals: typeof v.notifyApprovals === "boolean" ? v.notifyApprovals : d.notifyApprovals,
    notifyActions: typeof v.notifyActions === "boolean" ? v.notifyActions : d.notifyActions,
    notifySms: typeof v.notifySms === "boolean" ? v.notifySms : d.notifySms,
    notifyTelegram: typeof v.notifyTelegram === "boolean" ? v.notifyTelegram : d.notifyTelegram,
  };
}

/** Gruppi di azioni con effetti, come li vede l'utente. */
export type ActionGroupId =
  | "files"
  | "store"
  | "email"
  | "calendar"
  | "sheets"
  | "sales"
  | "social"
  | "platform";

const GROUP_OF_TOOL: Record<string, ActionGroupId> = {
  write_file: "files",
  create_artifact: "files",
  rewrite_artifact: "files",
  update_artifact: "files",
  flashcards_create: "files",
  quiz_create: "files",
  create_presentation: "files",
  run_python: "files",
  shopify_create_product: "store",
  shopify_create_discount: "store",
  shopify_manage_collection: "store",
  shopify_update_inventory: "store",
  shopify_setup_store: "store",
  shopify_create_store: "store",
  woocommerce_setup_store: "store",
  woocommerce_create_store: "store",
  gmail_send: "email",
  gmail_trash: "email",
  cart_recovery_send: "email",
  whatsapp_send_message: "social",
  instagram_reply_comment: "social",
  quote_send_email: "email",
  calendar_delete_event: "calendar",
  calendar_set_reminder: "calendar",
  calendar_book_event: "calendar",
  sheets_update_range: "sheets",
  sheets_append_row: "sheets",
  lead_capture_submit: "sales",
  lead_capture_enrich: "sales",
  lead_capture_notify_sales: "sales",
  finance_create_invoice: "sales",
  finance_send_reminder: "sales",
  social_schedule_post: "social",
  google_reviews_reply: "social",
  marketplace_add_to_cart: "platform",
  request_integration_connect: "platform",
  integration_disconnect: "platform",
};

export const ACTION_GROUP_ORDER: ActionGroupId[] = [
  "email",
  "store",
  "sales",
  "calendar",
  "sheets",
  "social",
  "files",
  "platform",
];

/**
 * Azioni con effetti di un agente, raggruppate. `tools` è l'elenco dei tool
 * dell'agente (registry); quelli di sola lettura non compaiono: non hanno
 * mai bisogno di conferma.
 */
export function actionGroupsForTools(tools: string[]): { id: ActionGroupId; tools: string[] }[] {
  const byGroup = new Map<ActionGroupId, string[]>();
  for (const tool of tools) {
    if (!SIDE_EFFECT_TOOLS.has(tool)) continue;
    const group = GROUP_OF_TOOL[tool] ?? "platform";
    byGroup.set(group, [...(byGroup.get(group) ?? []), tool]);
  }
  return ACTION_GROUP_ORDER.filter((id) => byGroup.has(id)).map((id) => ({ id, tools: byGroup.get(id)! }));
}
