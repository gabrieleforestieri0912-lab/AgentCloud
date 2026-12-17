/**
 * Collegamento Telegram: link firmato per il bot e chat verificata.
 *
 * L'utente apre `t.me/<bot>?start=<token>`; il token (max 64 caratteri, come
 * vuole Telegram) contiene id utente, scadenza e una firma HMAC, così il
 * webhook sa a chi appartiene la chat senza stato sul server. La chat
 * collegata si salva in `user_preferences`, che l'utente può scrivere via RLS:
 * vale solo se firmata, così nessuno può dirottare gli avvisi di un altro.
 *
 * Puro (solo `crypto`): testabile senza DB. Server-only.
 */
import { createHash, createHmac, timingSafeEqual } from "crypto";

export const TELEGRAM_CHAT_KEY = "telegram_chat";
/** Validità del link "Collega Telegram". */
export const TELEGRAM_LINK_TTL_MS = 15 * 60_000;

export type TelegramRecord = {
  chatId?: string;
  sig?: string;
  /** Lingua dei messaggi, presa dal sito quando l'utente avvia il collegamento. */
  locale?: string;
};

function secret(): string {
  // Senza service role non c'è nemmeno il client admin: niente collegamenti possibili.
  return process.env.SUPABASE_SERVICE_ROLE_KEY || "dev-telegram-link";
}

function hmac(...parts: string[]): string {
  return createHmac("sha256", secret()).update(parts.join("\n")).digest("hex");
}

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** `<userId>_<scadenza base36>_<firma 16 hex>`: ≤ 64 caratteri, solo [A-Za-z0-9_-]. */
export function linkToken(userId: string, now = Date.now()): string {
  const exp = (now + TELEGRAM_LINK_TTL_MS).toString(36);
  return `${userId}_${exp}_${hmac("link", userId, exp).slice(0, 16)}`;
}

/** Id utente del token, o null se è alterato o scaduto. */
export function verifyLinkToken(token: string, now = Date.now()): string | null {
  const m = /^([0-9a-f-]{36})_([0-9a-z]+)_([0-9a-f]{16})$/.exec(token);
  if (!m) return null;
  const [, userId, exp, sig] = m;
  if (now > parseInt(exp, 36)) return null;
  return same(sig, hmac("link", userId, exp).slice(0, 16)) ? userId : null;
}

export function chatSignature(userId: string, chatId: string): string {
  return hmac("chat", userId, chatId);
}

/** Chat collegata del record, o null se manca o la firma non torna. */
export function verifiedChat(userId: string, record: TelegramRecord | null | undefined): string | null {
  if (!record?.chatId || !record.sig) return null;
  return same(record.sig, chatSignature(userId, record.chatId)) ? record.chatId : null;
}

/** Segreto del webhook (header di Telegram), derivato dal token del bot: nessuna variabile in più. */
export function webhookSecret(botToken: string): string {
  return createHash("sha256").update(`agentcloud-webhook:${botToken}`).digest("hex");
}

export function webhookSecretMatches(botToken: string, header: string | null): boolean {
  return Boolean(header) && same(header!, webhookSecret(botToken));
}
