/**
 * Costanti del consenso.
 *
 * `CONSENT_VERSION` va incrementata (es. "1.1", "2.0") ogni volta che
 * cambia la Cookie Policy: un cookie con versione diversa viene trattato
 * come assente e il banner viene ripresentato.
 */
import type { ConsentCategory } from "./types";

export const CONSENT_VERSION = "1.0";

/** Durata del consenso: 6 mesi come da linea guida Garante. */
export const CONSENT_DURATION_DAYS = 180;

/** Max-Age del cookie in secondi (180 giorni). */
export const CONSENT_MAX_AGE_SECONDS = CONSENT_DURATION_DAYS * 24 * 60 * 60;

export const CONSENT_COOKIE_NAME = "ac_consent";

/** Attributi del cookie first-party. `Secure` solo su https (produzione). */
export const CONSENT_COOKIE_ATTRIBUTES = {
  path: "/",
  maxAge: CONSENT_MAX_AGE_SECONDS,
  sameSite: "Lax" as const,
  secure: typeof window !== "undefined" && window.location.protocol === "https:",
};

/** Evento emesso a ogni cambio di consenso, su `window`. */
export const CONSENT_CHANGE_EVENT = "consentchange";

/** Evento che riapre il pannello (link "Gestisci cookie" nel footer). */
export const CONSENT_MANAGE_EVENT = "consentmanage";

/**
 * Categorie negoziabili che AL MOMENTO hanno cookie o script reali:
 * sono le uniche mostrate nell'UI. `analytics` e `marketing` restano nel
 * modello ma nascoste finché non esiste il primo script corrispondente
 * (tabella fallback del brief). Per attivarle: aggiungere la categoria
 * qui e incrementare `CONSENT_VERSION`, così tutti richiedono il consenso
 * di nuovo. `necessary` è sempre attiva e non compare in questa lista.
 */
export const ACTIVE_CATEGORIES: readonly ConsentCategory[] = ["preferences"];

/**
 * Inventario dei cookie/tecnologie del sito: condiviso dal popup e dalla
 * Cookie Policy (FASE 3). Classificazione secondo la tabella del brief;
 * `duration` è la durata reale dichiarata nel codice.
 */
export interface CookieInfo {
  name: string;
  purpose: string;
  category: ConsentCategory;
  duration: string;
  party: "first" | "third";
}

export const COOKIE_INVENTORY: readonly CookieInfo[] = [
  {
    name: "sb-<project-ref>-auth-token",
    purpose: "Sessione di autenticazione (Supabase)",
    category: "necessary",
    duration: "Sessione (rotazione del refresh token)",
    party: "first",
  },
  {
    name: "agentcloud_guest_usage",
    purpose: "Quota di utilizzo della demo per ospiti (anti-abuso)",
    category: "necessary",
    duration: "1 giorno",
    party: "first",
  },
  {
    name: "ac_consent",
    purpose: "Memorizza le tue scelte di consenso",
    category: "necessary",
    duration: "180 giorni",
    party: "first",
  },
  {
    name: "onboarding_deferred",
    purpose: "Posticipa l'onboarding al prossimo accesso",
    category: "necessary",
    duration: "Sessione",
    party: "first",
  },
  {
    name: "oauth_state_*, ac_integrations_state, ac_google_state, ac_shopify_state, ac_mcp_state",
    purpose: "Protezione dei flussi di collegamento account (OAuth/PKCE)",
    category: "necessary",
    duration: "10-15 minuti",
    party: "first",
  },
  {
    name: "ac_ref",
    purpose: "Attribuzione del referral al momento della registrazione",
    category: "necessary",
    duration: "30 giorni",
    party: "first",
  },
  {
    name: "agentcloud_locale",
    purpose: "Ricorda la lingua scelta",
    category: "preferences",
    duration: "1 anno",
    party: "first",
  },
  {
    name: "ac_last_auth_method",
    purpose: "Ricorda il metodo di accesso usato per ultimo",
    category: "preferences",
    duration: "1 anno",
    party: "first",
  },
];
