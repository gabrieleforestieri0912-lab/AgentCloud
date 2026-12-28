/**
 * Chiavi e valori delle preferenze utente — modulo SHARED.
 *
 * Niente import di componenti né di client Supabase: serve sia a server
 * (API /api/user/preferences) sia ai client (sync delle preferenze del
 * browser) senza trascinare dipendenze server nel bundle del browser.
 */
export const PREFERENCE_KEYS = [
  "agentcloud_dashboard_sidebar_width",
  "agentcloud_dashboard_sections",
  "agentcloud_chat_sidebar_width",
  "agentcloud_chat_sidebar_open",
  "agentcloud_chat_text_size",
  "agentcloud_chat_default_agent",
  "agentcloud_pref_email_notif",
  "agentcloud_pref_product_updates",
  // Popup preferenze notifiche già mostrato all'ingresso in chat.
  "agentcloud_notif_prompt_seen",
  // Preferenze dell'assistente (vedi assistant-preferences.ts).
  "agentcloud_assistant_tone",
  "agentcloud_assistant_reply_language",
  "agentcloud_assistant_confirm",
  // Attività attiva (vedi businesses.ts): chat e agenti usano il suo profilo.
  "agentcloud_active_business",
  // Negozio Shopify su cui lavorano gli agenti (vedi shopify/connections.ts).
  "agentcloud_active_shop",
  // Suoni (vedi sounds.ts): un solo JSON con volume e interruttori.
  "agentcloud_sounds",
  // Tema chiaro, scuro o di sistema (vedi account-theme.ts).
  "agentcloud_theme",
] as const;

export type PreferenceKey = (typeof PREFERENCE_KEYS)[number];

export type PreferenceValue = string | number | boolean;

/** Chiave dell'agente predefinito delle chat. È la STESSA stringa usata da
 *  `chat-settings.ts` (client); la costante qui serve alle API server che non
 *  possono importare un modulo `"use client"`. */
export const PREFERENCE_CHAT_DEFAULT_AGENT = "agentcloud_chat_default_agent" as const satisfies PreferenceKey;

export function isPreferenceKey(key: unknown): key is PreferenceKey {
  return typeof key === "string" && (PREFERENCE_KEYS as readonly string[]).includes(key);
}

/** Valore ammesso: primitivi (stringhe ≤ 200, numeri finiti, booleani). */
export function isPreferenceValue(value: unknown): value is PreferenceValue {
  if (typeof value === "boolean") return true;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "string") return value.length <= 200;
  return false;
}
