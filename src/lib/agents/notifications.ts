/**
 * Notifiche delle azioni degli agenti.
 *
 * Come funziona: mentre un agente gira può compiere azioni con effetti reali:
 * creare un file, pubblicare un prodotto, generare un codice sconto, fissare
 * un evento, catturare un lead. Queste vengono mostrate all'utente come
 * notifiche in-app (la campanella nella Navbar), così sa sempre cosa hanno
 * fatto i suoi agenti.
 *
 * Volutamente NON tutte le tool call notificano: le ricerche in sola lettura
 * (web_search, scrape_page, read_file, calendar_search_availability,
 * shopify_*_search ...) sono passi invisibili, non azioni. Solo i tool il cui
 * successo significa "qualcosa è cambiato / qualcosa è stato consegnato"
 * producono una notifica.
 *
 * Server-only: `createAgentNotification` scrive col client service-role di
 * Supabase; `buildActionNotification` è pura così può essere unit-testata.
 */

import { createAdminClient } from "@/lib/supabase/admin";
import { categoryForKind, dedupeKeyFor } from "@/lib/notification-rules";
import { readAgentSettings } from "@/lib/agents/agent-settings-store";
import { AGENTS, localizeAgent } from "@/lib/agents";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { isLocale } from "@/lib/i18n/constants";
import { t } from "@/lib/i18n/interpolate";
import { rateLimit, RATE_LIMIT_WINDOWS } from "@/lib/rate-limit";
import { readChannelRecord } from "@/lib/channel-store";
import { SMS_PHONE_KEY, verifiedPhone, type SmsPhoneRecord } from "@/lib/sms/phone";
import { sendSms } from "@/lib/sms/send";
import { TELEGRAM_CHAT_KEY, verifiedChat, type TelegramRecord } from "@/lib/telegram/link";
import { sendTelegram } from "@/lib/telegram/send";

export type AgentNotificationKind =
  | "approval_requested"
  | "file_created"
  | "product_created"
  | "discount_created"
  | "collection_updated"
  | "inventory_updated"
  | "event_booked"
  | "lead_submitted"
  | "lead_notified"
  | "invoice_created"
  | "payment_reminder_sent"
  | "post_scheduled"
  | "cv_analyzed"
  | "email_sent"
  | "email_trashed"
  | "calendar_event_deleted"
  | "calendar_reminder_set"
  | "quote_generated"
  | "quote_sent"
  | "review_replied"
  | "store_created"
  | "pull_request_checked"
  | "ticket_escalated";

/** Parametri neutri (senza lingua) salvati nel DB; la UI li localizza. */
export type AgentNotificationParams = Record<string, string | number>;

export type ActionNotification = {
  kind: AgentNotificationKind;
  params: AgentNotificationParams;
};

type ToolActionRule = {
  kind: AgentNotificationKind;
  /** La stringa di risultato del tool indica se l'azione è riuscita davvero. */
  success: (result: string) => boolean;
  params: (
    input: Record<string, string>,
    result: string,
  ) => AgentNotificationParams;
};

function matchGroup(result: string, re: RegExp): string | undefined {
  return result.match(re)?.[1]?.trim();
}

/**
 * Mappa nome tool → regola di azione. I tool in sola lettura sono assenti di
 * proposito: la loro esecuzione non genera mai una notifica.
 */
const TOOL_ACTION_RULES: Record<string, ToolActionRule> = {
  write_file: {
    kind: "file_created",
    success: (r) => r.startsWith('{"type":"file_created"'),
    params: (input) => ({ filename: input.filename || "file" }),
  },

  shopify_create_product: {
    kind: "product_created",
    success: (r) => r.includes("created successfully"),
    params: (input) => ({
      title: input.title || "Prodotto",
      price: input.price || "",
    }),
  },

  shopify_create_discount: {
    kind: "discount_created",
    success: (r) => r.includes("Discount code created"),
    params: (input) => ({
      code: input.code || "",
      type: input.type || "percentage",
      value: input.value || "",
    }),
  },

  shopify_manage_collection: {
    kind: "collection_updated",
    success: (r) => r.includes("Collection updated"),
    params: (_input, r) => ({
      collection: matchGroup(r, /Collection:\s*(.+)/) ?? "collezione",
      action: r.includes("Added") ? "add" : "remove",
      count: Number(matchGroup(r, /(?:Added|Removed)\s+(\d+)\s+product/)) || 0,
    }),
  },

  shopify_update_inventory: {
    kind: "inventory_updated",
    success: (r) => r.includes("Inventory updated"),
    params: (_input, r) => ({
      product: matchGroup(r, /Product:\s*(.+)/) ?? "prodotto",
      previous: matchGroup(r, /Previous:\s*(\d+)/) ?? "0",
      new: matchGroup(r, /New:\s*(\d+)/) ?? "0",
    }),
  },

  calendar_book_event: {
    kind: "event_booked",
    success: (r) => r.startsWith("Event booked:"),
    params: (input) => ({
      title: input.title || "Evento",
      start: input.start_time || "",
    }),
  },

  lead_capture_submit: {
    kind: "lead_submitted",
    success: (r) =>
      /Response: 2\d\d/.test(r) || r.startsWith("Lead captured"),
    params: (input) => ({
      email: input.email || "",
      name: input.name || "",
    }),
  },

  lead_capture_notify_sales: {
    kind: "lead_notified",
    success: (r) => /Response: 2\d\d/.test(r),
    params: () => ({}),
  },

  finance_create_invoice: {
    kind: "invoice_created",
    success: (r) => r.startsWith('{"type":"file_created"'),
    params: (_input, r) => {
      try {
        const parsed = JSON.parse(r) as { invoiceId?: string; filename?: string };
        return {
          invoice: parsed.invoiceId || parsed.filename || "fattura",
        };
      } catch {
        return { invoice: "fattura" };
      }
    },
  },

  finance_send_reminder: {
    kind: "payment_reminder_sent",
    success: (r) => r.startsWith("payment_reminder_sent"),
    params: (input) => ({
      email: input.client_email || "",
      invoice: input.invoice_id || "",
    }),
  },

  social_schedule_post: {
    kind: "post_scheduled",
    success: (r) => r.startsWith('{"type":"file_created"') && r.includes('"scheduled":true'),
    params: (input) => ({
      platform: input.platform || "social",
      when: input.scheduled_at || "",
    }),
  },

  hr_parse_cv: {
    kind: "cv_analyzed",
    success: (r) => r.startsWith("cv_analyzed"),
    params: (input) => ({
      filename: input.filename || "CV",
    }),
  },

  cart_recovery_send: {
    kind: "email_sent",
    success: (r) => /^Recovery emails sent: [1-9]/.test(r),
    params: (input, result) => ({
      // "mario@x.it +11": neutro rispetto alla lingua, la UI lo inserisce in {to}.
      to: (() => {
        const n = Number(matchGroup(result, /^Recovery emails sent: (\d+)/) ?? 0);
        const first = matchGroup(result, /\n- ([^\s(]+)/) ?? "";
        return n > 1 ? `${first} +${n - 1}` : first;
      })(),
      subject: input.subject || "",
    }),
  },

  gmail_send: {
    kind: "email_sent",
    success: (r) => r.startsWith("Email sent"),
    params: (input) => ({
      to: input.to || "",
      subject: input.subject || "",
    }),
  },

  gmail_trash: {
    kind: "email_trashed",
    success: (r) => r.includes("moved to trash"),
    params: (input) => ({
      message_id: input.message_id || "",
    }),
  },

  calendar_delete_event: {
    kind: "calendar_event_deleted",
    success: (r) => r.includes("deleted from Google Calendar"),
    params: (input) => ({
      event_id: input.event_id || "",
    }),
  },

  calendar_set_reminder: {
    kind: "calendar_reminder_set",
    success: (r) => r.startsWith("Reminder set"),
    params: (input) => ({
      event_id: input.event_id || "",
      minutes: input.minutes || "",
    }),
  },

  quote_generate: {
    kind: "quote_generated",
    success: (r) => r.includes("Preventivo") || r.includes("Quote"),
    params: (input) => ({
      client_email: input.client_email || "",
    }),
  },

  quote_send_email: {
    kind: "quote_sent",
    success: (r) => r.includes("inviato con successo") || r.includes("sent"),
    params: (input) => ({
      client_email: input.client_email || "",
    }),
  },

  google_reviews_reply: {
    kind: "review_replied",
    success: (r) => !r.startsWith("google_reviews_reply requires") && !r.includes("not configured") && r.length > 10,
    params: (input) => ({
      review_id: input.review_id || "",
    }),
  },

  shopify_create_store: {
    kind: "store_created",
    success: (r) => r.includes("Store di sviluppo creato") || r.includes("Dominio suggerito"),
    params: (input) => ({
      shop_name: input.shop_name || "",
    }),
  },
};

/**
 * Pura: decide se un'esecuzione di tool è un'azione importante degna di
 * notifica. Restituisce null per i tool in sola lettura, per le esecuzioni
 * fallite e per i tool sconosciuti.
 */
export function buildActionNotification(
  toolName: string,
  input: Record<string, string>,
  result: string,
): ActionNotification | null {
  const rule = TOOL_ACTION_RULES[toolName];
  if (!rule || !rule.success(result)) return null;
  return { kind: rule.kind, params: rule.params(input, result) };
}

/**
 * Persiste una notifica d'azione per un utente (best-effort — non lancia mai
 * eccezioni). I chiamanti anonimi in anteprima non hanno una casella:
 * devono essere filtrati a monte dal chiamante.
 *
 * Due regole prima della scrittura (vedi lib/notification-rules.ts):
 * 1. preferenze: categoria disabilitata → niente scrittura (non solo nascosta);
 * 2. dedup: se esiste già una riga NON letta con la stessa dedupe_key, si
 *    incrementa `count` invece di aggiungere una riga ("12 nuovi lead", non 12).
 */
export async function createAgentNotification(input: {
  userId: string;
  agentSlug: string;
  kind: AgentNotificationKind;
  params?: AgentNotificationParams;
}): Promise<boolean> {
  const db = createAdminClient();
  if (!db) {
    console.warn(
      "createAgentNotification saltata: SUPABASE_SERVICE_ROLE_KEY non configurata (notifica persa)",
      input,
    );
    return false;
  }

  // Impostazioni dell'agente: l'utente può spegnere le notifiche delle
  // approvazioni o delle azioni completate per un singolo agente.
  const agentSettings = await readAgentSettings(input.userId, input.agentSlug);
  const wanted =
    input.kind === "approval_requested" || input.kind === "ticket_escalated" ? agentSettings.notifyApprovals : agentSettings.notifyActions;
  if (!wanted) return true;

  const category = categoryForKind(input.kind);
  try {
    const { data: pref } = await db
      .from("notification_preferences")
      .select("enabled")
      .eq("user_id", input.userId)
      .eq("category", category)
      .eq("channel", "in_app")
      .maybeSingle();
    if (pref && (pref as { enabled?: boolean }).enabled === false) return true;
  } catch {
    // Preferenze illeggibili: meglio notificare che perdere l'evento.
  }

  const dedupeKey = dedupeKeyFor(input.kind, input.params ?? {});
  if (dedupeKey) {
    try {
      const { data: existing } = await db
        .from("agent_notifications")
        .select("id, count")
        .eq("user_id", input.userId)
        .eq("dedupe_key", dedupeKey)
        .eq("read", false)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      const row = existing as { id: string; count?: number } | null;
      if (row?.id) {
        const { error } = await db
          .from("agent_notifications")
          .update({ count: (row.count ?? 1) + 1, params: input.params ?? {} })
          .eq("id", row.id);
        if (!error) return true;
      }
    } catch {
      // Deduplica best-effort: se fallisce si inserisce una riga nuova sotto.
    }
  }

  const { error } = await db.from("agent_notifications").insert({
    user_id: input.userId,
    agent_slug: input.agentSlug,
    kind: input.kind,
    params: input.params ?? {},
    dedupe_key: dedupeKey,
    count: 1,
  });

  if (error) {
    console.error("createAgentNotification fallita:", error, input);
    return false;
  }
  // Telegram e SMS solo per le righe nuove: un evento raggruppato non ne manda altri.
  if (agentSettings.notifyTelegram || agentSettings.notifySms) {
    await sendOffAppNotification(input, { telegram: agentSettings.notifyTelegram, sms: agentSettings.notifySms, customName: agentSettings.customName });
  }
  return true;
}

/** Testo della notifica fuori dall'app, nella lingua scelta dall'utente. */
function offAppText(
  input: { agentSlug: string; kind: AgentNotificationKind; params?: AgentNotificationParams },
  rawLocale: string | undefined,
  customName: string,
): string {
  const locale = rawLocale && isLocale(rawLocale) ? rawLocale : "en";
  const agent = AGENTS.find((a) => a.slug === input.agentSlug);
  const name =
    customName ||
    (agent ? localizeAgent(agent, locale).name : input.agentSlug === "assistant" ? "Cloudy" : input.agentSlug);
  const template = getDictionary(locale).notifications.agentActions[input.kind] ?? "{agent}";
  const params = input.params ?? {};
  return `AgentCloud: ${t(template, { ...params, agent: name, tool: params.label ?? params.tool ?? "" })}`;
}

/** Best-effort: Telegram e SMS non devono mai far fallire la notifica in-app. */
async function sendOffAppNotification(input: {
  userId: string;
  agentSlug: string;
  kind: AgentNotificationKind;
  params?: AgentNotificationParams;
}, channels: { telegram: boolean; sms: boolean; customName: string }): Promise<void> {
  if (channels.telegram) {
    try {
      const record = await readChannelRecord<TelegramRecord>(input.userId, TELEGRAM_CHAT_KEY);
      const chat = verifiedChat(input.userId, record);
      if (chat) await sendTelegram(chat, offAppText(input, record?.locale, channels.customName));
    } catch (e) {
      console.error("Avviso Telegram non inviato:", e);
    }
  }
  if (channels.sms) {
    try {
      const record = await readChannelRecord<SmsPhoneRecord>(input.userId, SMS_PHONE_KEY);
      const phone = verifiedPhone(input.userId, record);
      if (!phone) return;
      // Tetto ai costi: un agente in loop non deve svuotare il credito SMS.
      const limit = await rateLimit("sms_notify", input.userId, { limit: 30, windowMs: RATE_LIMIT_WINDOWS.HOUR_MS });
      if (limit.allowed) await sendSms(phone, offAppText(input, record?.locale, channels.customName));
    } catch (e) {
      console.error("SMS notifica non inviato:", e);
    }
  }
}
