/**
 * Lettura e scrittura del cookie first-party `ac_consent`.
 *
 * Il cookie è il record autoritativo: lo store lo riscrive a ogni azione e
 * la lettura avviene solo da qui. Un cookie malformato, con versione della
 * policy diversa o scaduto viene trattato come "nessun consenso" (il
 * banner va ripresentato), mai come consenso parziale.
 */

import { z } from "zod";
import {
  CONSENT_COOKIE_ATTRIBUTES,
  CONSENT_COOKIE_NAME,
  CONSENT_DURATION_DAYS,
  CONSENT_VERSION,
} from "./config";
import type { ConsentState } from "./types";

const consentSchema = z.object({
  version: z.string(),
  timestamp: z.number(),
  categories: z.object({
    necessary: z.boolean(),
    preferences: z.boolean(),
    analytics: z.boolean(),
    marketing: z.boolean(),
  }),
});

/** Durata in millisecondi, per lo scadere lato lettura. */
const DURATION_MS = CONSENT_DURATION_DAYS * 24 * 60 * 60 * 1000;

/**
 * Valida un payload grezzo. Restituisce `null` (nessun consenso) quando:
 * - non è JSON o non passa lo schema;
 * - la versione della policy è diversa da quella corrente;
 * - è scaduto (oltre 180 giorni) o ha un timestamp nel futuro.
 */
export function parseConsent(raw: string | null | undefined): ConsentState | null {
  if (!raw) return null;
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  const parsed = consentSchema.safeParse(data);
  if (!parsed.success) return null;
  if (parsed.data.version !== CONSENT_VERSION) return null;
  const age = Date.now() - parsed.data.timestamp;
  if (age < 0 || age > DURATION_MS) return null;
  // `necessary` non è negoziabile: forzato a true anche in un cookie vecchio.
  parsed.data.categories.necessary = true;
  return parsed.data;
}

/** Legge il cookie corrente (solo lato client). */
export function readConsent(): ConsentState | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${CONSENT_COOKIE_NAME}=`));
  if (!match) return null;
  const raw = decodeURIComponent(match.slice(CONSENT_COOKIE_NAME.length + 1));
  return parseConsent(raw);
}

/** Scrive il cookie con gli attributi previsti (SameSite=Lax, 180 giorni). */
export function writeConsent(state: ConsentState): void {
  if (typeof document === "undefined") return;
  const { path, maxAge, sameSite, secure } = CONSENT_COOKIE_ATTRIBUTES;
  const value = encodeURIComponent(JSON.stringify(state));
  document.cookie =
    `${CONSENT_COOKIE_NAME}=${value}` +
    `; path=${path}; max-age=${maxAge}; samesite=${sameSite.toLowerCase()}` +
    (secure ? "; secure" : "");
}

/** Rimuove il cookie (revoca esplicita). */
export function clearConsent(): void {
  if (typeof document === "undefined") return;
  const { path, sameSite, secure } = CONSENT_COOKIE_ATTRIBUTES;
  document.cookie =
    `${CONSENT_COOKIE_NAME}=; path=${path}; max-age=0; samesite=${sameSite.toLowerCase()}` +
    (secure ? "; secure" : "");
}
