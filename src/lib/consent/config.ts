/**
 * Costanti del consenso.
 *
 * `CONSENT_VERSION` va incrementata (es. "1.1", "2.0") ogni volta che
 * cambia la Cookie Policy: un cookie con versione diversa viene trattato
 * come assente e il banner viene ripresentato.
 */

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
