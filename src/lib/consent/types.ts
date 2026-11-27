/**
 * Modello del consenso cookie (GDPR + Garante 2021 + ePrivacy).
 *
 * `necessary` è sempre vero: è la base tecnica senza cui il sito non
 * funziona e non può essere disattivata dall'utente.
 */

export type ConsentCategory =
  | "necessary"
  | "preferences"
  | "analytics"
  | "marketing";

export type ConsentCategories = Record<ConsentCategory, boolean>;

/**
 * Stato persistito nel cookie `ac_consent`.
 * `version` è la versione della policy: se cambia, il consenso vecchio
 * non vale più e va richiesto di nuovo.
 */
export interface ConsentState {
  version: string;
  timestamp: number;
  categories: ConsentCategories;
}

/** Azioni registrate nei log (FASE 3). */
export type ConsentAction =
  | "accept_all"
  | "reject_all"
  | "custom"
  | "revoke";
