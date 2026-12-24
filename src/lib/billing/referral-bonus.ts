/**
 * Bonus messaggi da referral: messaggi extra per chi invita persone.
 *
 * REGOLA
 * ------
 * Ogni persona che si registra completando l'auth dal link di invito
 * (/signup?ref=<codice>) aggiunge 100 messaggi ai crediti della prova gratuita
 * di chi l'ha invitata. I messaggi extra:
 *   - si sommano al tetto della prova e si consumano dopo i suoi crediti;
 *   - valgono solo durante la prova (chiusa ai nuovi iscritti, vedi trial.ts):
 *     il piano Free ha un limite fisso;
 *   - valgono solo per utenti con account (gli ospiti non hanno un profilo).
 *
 * Dove si decide
 * --------------
 * Il totale passa da `checkFreeUsage` (free-usage.ts), l'unico punto che
 * risponde "posso ancora scrivere?" per /api/chat, /api/agent/run e
 * /api/v1/run. La UI legge lo stesso calcolo via /api/agent/limit.
 *
 * Da qui serve solo `earned` (100 × referral validi, con tetto) e il codice
 * invito: la RPC `referral_bonus_state` (supabase/schema-referral-message-bonus.sql)
 * calcola anche uno `spent` giornaliero che appartiene al vecchio modello e
 * che free-usage ricalcola sulla prova.
 *
 * FAIL-SILENT, sempre: se la migrazione non è applicata o Supabase non
 * risponde, il modulo torna uno stato vuoto e la prova resta ai suoi crediti.
 */

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

/** Messaggi extra concessi per ogni referral valido. */
export const REFERRAL_MESSAGES_PER_REFERRAL = 100;
/**
 * Tetto di sicurezza sul bonus maturato: anche con moltissimi inviti validi il
 * pool non supera questo numero di messaggi. È un numero di righe, non un env
 * var: serve a impedire che un bug a monte trasformi gli inviti in run
 * illimitate, non è un parametro di business da tarare.
 */
export const REFERRAL_BONUS_CAP = 1000;

export type ReferralBonusState = {
  /** Messaggi extra ancora disponibili. */
  available: number;
  /** Messaggi extra totali maturati (100 × referral validi, tetto applicato). */
  earned: number;
  /** Messaggi extra già consumati. */
  spent: number;
  /** Quanti referral validi ha l'utente. */
  referrals: number;
  /** Codice invito del profilo, per costruire il link /signup?ref=… */
  code: string | null;
};

const EMPTY_BONUS: ReferralBonusState = {
  available: 0,
  earned: 0,
  spent: 0,
  referrals: 0,
  code: null,
};

/**
 * Stato del bonus per un utente autenticato.
 *
 * `basePerDay` è passato alla RPC per compatibilità (vedi nota in testa).
 */
export async function getReferralBonusState(
  userId: string,
  basePerDay: number,
): Promise<ReferralBonusState> {
  if (!userId || userId === "anonymous") return EMPTY_BONUS;

  const db = createAdminClient() ?? (await createClient());
  if (!db) return EMPTY_BONUS;

  try {
    const { data, error } = await db.rpc("referral_bonus_state", {
      p_user_id: userId,
      p_base: basePerDay,
    });
    // RPC assente (migrazione non applicata) o errore di rete/permessi:
    // si torna allo stato vuoto, la prova resta ai suoi crediti.
    if (error) return EMPTY_BONUS;

    const row = (Array.isArray(data) ? data[0] : data) as
      | { referrals?: number | string; spent?: number | string; code?: string | null }
      | null;
    if (!row) return EMPTY_BONUS;

    const referrals = Math.max(0, Number(row.referrals) || 0);
    const spent = Math.max(0, Number(row.spent) || 0);
    const earned = Math.min(
      referrals * REFERRAL_MESSAGES_PER_REFERRAL,
      REFERRAL_BONUS_CAP,
    );
    const code = typeof row.code === "string" && row.code ? row.code : null;

    return {
      available: Math.max(0, earned - spent),
      earned,
      spent,
      referrals,
      code,
    };
  } catch {
    return EMPTY_BONUS;
  }
}
