/**
 * Bot Telegram (Bot API) per gli avvisi degli agenti: gratuito, senza limiti
 * pratici. Senza TELEGRAM_BOT_TOKEN tutto viene saltato senza errori.
 * Server-only (usa segreti d'ambiente).
 */
import { logAudit } from "@/lib/audit";

const API = "https://api.telegram.org";

/** shortcut: Telegram "prossimamente" nelle impostazioni, mettere true quando si apre agli utenti. */
const TELEGRAM_ENABLED = false;

export function telegramConfigured(): boolean {
  return TELEGRAM_ENABLED && Boolean(process.env.TELEGRAM_BOT_TOKEN);
}

async function call(method: string, body: object): Promise<{ ok: boolean; result?: unknown; description?: string }> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return { ok: false, description: "not_configured" };
  try {
    const res = await fetch(`${API}/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return ((await res.json().catch(() => null)) as { ok: boolean }) ?? { ok: false };
  } catch (e) {
    return { ok: false, description: e instanceof Error ? e.message : String(e) };
  }
}

export async function sendTelegram(chatId: string, text: string): Promise<boolean> {
  const res = await call("sendMessage", { chat_id: chatId, text: text.slice(0, 4000) });
  // Niente chat né testo nell'audit: sono dati personali.
  logAudit("telegram_send", { ok: res.ok, error: res.ok ? undefined : res.description });
  return res.ok;
}

let username: string | null = null;

/** Nome del bot (per il link t.me), chiesto a Telegram una volta per istanza. */
export async function botUsername(): Promise<string | null> {
  if (username) return username;
  const res = await call("getMe", {});
  const name = (res.result as { username?: string } | undefined)?.username;
  if (res.ok && name) username = name;
  return username;
}

export async function setTelegramWebhook(url: string, secret: string) {
  return call("setWebhook", { url, secret_token: secret, allowed_updates: ["message"] });
}
