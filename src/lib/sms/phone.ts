/**
 * Numero di telefono per gli SMS degli agenti: formato, firma e codice di verifica.
 *
 * Il record vive in `user_preferences` (chiave SMS_PHONE_KEY), che l'utente
 * può scrivere direttamente via RLS: per questo "verificato" non è un
 * booleano ma una firma HMAC di utente+numero, e il codice è salvato solo
 * come hash firmato. Senza il segreto del server nessuno può far risultare
 * verificato il numero di un altro e mandargli SMS a nostre spese.
 *
 * Puro (solo `crypto`): testabile senza DB. Server-only.
 */
import { createHmac, randomInt, timingSafeEqual } from "crypto";

export const SMS_PHONE_KEY = "sms_phone";
/** Validità del codice di verifica. */
export const SMS_CODE_TTL_MS = 10 * 60_000;

export type SmsPhoneRecord = {
  /** Numero verificato (E.164) e la sua firma. */
  phone?: string;
  sig?: string;
  /** Lingua dei messaggi, scelta quando il numero è stato verificato. */
  locale?: string;
  /** Verifica in corso: numero, hash firmato del codice, scadenza (epoch ms). */
  pending?: { phone: string; hash: string; exp: number };
};

function secret(): string {
  // Senza service role non c'è nemmeno il client admin: niente SMS possibili.
  return process.env.SUPABASE_SERVICE_ROLE_KEY || "dev-sms-phone";
}

function hmac(...parts: string[]): string {
  return createHmac("sha256", secret()).update(parts.join("\n")).digest("hex");
}

function same(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** "+39 333 123-4567" → "+393331234567"; null se non è un numero internazionale. */
export function normalizePhone(raw: string): string | null {
  const s = raw.trim().replace(/^00/, "+").replace(/[\s().-]/g, "");
  return /^\+[1-9]\d{7,14}$/.test(s) ? s : null;
}

/** Codice a 6 cifre. */
export function generateCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function codeHash(userId: string, phone: string, code: string): string {
  return hmac("code", userId, phone, code);
}

export function phoneSignature(userId: string, phone: string): string {
  return hmac("phone", userId, phone);
}

/** Numero verificato del record, o null se manca o la firma non torna. */
export function verifiedPhone(userId: string, record: SmsPhoneRecord | null | undefined): string | null {
  if (!record?.phone || !record.sig) return null;
  return same(record.sig, phoneSignature(userId, record.phone)) ? record.phone : null;
}

/** Il codice inserito chiude la verifica in corso? */
export function codeMatches(userId: string, record: SmsPhoneRecord | null | undefined, code: string, now = Date.now()): boolean {
  const p = record?.pending;
  if (!p || now > p.exp || !/^\d{6}$/.test(code)) return false;
  return same(p.hash, codeHash(userId, p.phone, code));
}
