/**
 * Uso gratuito: l'unico punto che risponde "posso ancora scrivere?" per chi
 * non ha un abbonamento (/api/chat, /api/agent/run, /api/v1/run e il
 * contatore della UI in /api/agent/limit).
 *
 * UTENTI CON ACCOUNT → chi si è registrato prima di TRIAL_CLOSED_DATE ha
 * prima la prova (vedi trial.ts): tutti gli agenti, un
 * tetto di crediti (1 credito = 1 messaggio) contato sulle `agent_runs`
 * dall'inizio della prova. Gli inviti validi (/signup?ref=…) aggiungono
 * messaggi alla prova, non la allungano.
 *
 * Senza prova, o finita (per tempo o per crediti) → piano Free, senza scadenza:
 * solo l'assistente, con FREE_CREDITS_PER_DAY crediti al giorno (a token, come
 * nei piani a pagamento) e reset a mezzanotte UTC. Nessun limite di messaggi. Per gli altri agenti serve un piano.
 *
 * OSPITI (demo senza account) → 5 messaggi al giorno, reset a mezzanotte UTC:
 *   - con il contatore del DISPOSITIVO (cookie firmato dal server) vale
 *     quello: è esatto e non penalizza chi sta dietro una NAT (vedi
 *     guest-counter.ts);
 *   - senza, decide il contatore per IP, rete di sicurezza per bot e client
 *     che non conservano i cookie.
 */

import {
  FREE_MESSAGES_PER_DAY,
  getFreeCreditsUsedSince,
  getFreeMessagesUsed,
  getMessagesUsedSince,
  getSignupDate,
  incrementAnonymousFreeCount,
} from "./free-limit";
import { FREE_CREDITS_PER_DAY, dayStartUTC } from "./free-window";
import { TRIAL_CREDITS, trialStatus, trialWindow } from "./trial";
import { GENERIC_AGENT_SLUG } from "./token-pool";
import { apiErrorMessageForLocale } from "@/lib/i18n/api-errors";
import type { Locale } from "@/lib/i18n/constants";
import {
  getReferralBonusState,
  type ReferralBonusState,
} from "./referral-bonus";

/**
 * Perché il messaggio è rifiutato (null quando è consentito).
 * TRIAL_ENDED / TRIAL_CREDITS_USED: l'account è sul piano Free e l'agente
 * chiesto non è incluso (il codice dice com'è finita la prova).
 */
export type FreeUsageCode = "FREE_LIMIT_REACHED" | "TRIAL_ENDED" | "TRIAL_CREDITS_USED";

export type FreeTrialInfo = {
  startsAt: string;
  endsAt: string;
  expired: boolean;
  daysLeft: number;
};

export type FreeUsage = {
  /** false quando non si può più scrivere senza un piano. */
  allowed: boolean;
  code: FreeUsageCode | null;
  /** Solo per gli utenti con account: la loro prova. */
  trial: FreeTrialInfo | null;
  /** true per gli account a prova finita: solo l'assistente, crediti giornalieri. */
  onFreePlan: boolean;
  /** Già consumati: crediti (account) o messaggi (ospiti: dispositivo o IP). */
  used: number;
  /** Ancora disponibili, nella stessa unità. */
  remaining: number;
  /** Massimo: crediti della prova (+ inviti), crediti del giorno (piano Free) o messaggi del giorno (ospiti). */
  limit: number;
  /** Bonus referral (zero per gli ospiti e per chi non ha inviti validi). */
  bonus: ReferralBonusState;
};

const NO_BONUS: ReferralBonusState = {
  available: 0,
  earned: 0,
  spent: 0,
  referrals: 0,
  code: null,
};

/** Dispositivi al completo che uno stesso IP (ufficio, albergo) può coprire in un giorno. */
const GUEST_DEVICES_PER_IP = 10;

/**
 * Quanti messaggi gratuiti ha ancora l'utente.
 *
 * `ip` serve per gli ospiti (il contatore è per indirizzo).
 * `guestUsed` è il contatore del DISPOSITIVO dell'ospite: `null` se il
 * visitatore non ha un cookie valido (primo messaggio, o cookie perso).
 * `agentSlug` è l'agente a cui si scrive: assente per l'assistente, l'unico
 * incluso nel piano Free.
 */
export async function checkFreeUsage(
  userId: string,
  opts: { ip?: string; guestUsed?: number | null; agentSlug?: string; now?: Date } = {},
): Promise<FreeUsage> {
  const base = FREE_MESSAGES_PER_DAY;

  if (userId !== "anonymous") {
    const now = opts.now ?? new Date();
    const signedUpAt = await getSignupDate(userId);
    const window = trialWindow(signedUpAt);
    const [referral, used] = await Promise.all([
      getReferralBonusState(userId, TRIAL_CREDITS),
      getMessagesUsedSince(userId, window.startsAt),
    ]);
    const trial = trialStatus({
      window,
      used,
      extraCredits: referral.earned,
      now,
    });
    // I messaggi da inviti si consumano dopo i crediti della prova.
    const bonus: ReferralBonusState = {
      ...referral,
      spent: Math.min(referral.earned, Math.max(0, used - TRIAL_CREDITS)),
      available: trial.expired
        ? 0
        : Math.max(0, referral.earned - Math.max(0, used - TRIAL_CREDITS)),
    };
    const info: FreeTrialInfo = {
      startsAt: trial.startsAt.toISOString(),
      endsAt: trial.endsAt.toISOString(),
      expired: trial.expired,
      daysLeft: trial.daysLeft,
    };

    if (trial.remaining <= 0) {
      // Piano Free. I messaggi fatti durante la prova non consumano i crediti
      // del giorno, nemmeno il giorno in cui la prova finisce.
      const today = dayStartUTC(now);
      const since = trial.expired && trial.endsAt > today ? trial.endsAt : today;
      const freeUsed = await getFreeCreditsUsedSince(
        userId,
        since,
        trial.expired ? undefined : trial.used - trial.limit,
      );
      const included = !opts.agentSlug || opts.agentSlug === GENERIC_AGENT_SLUG;
      const remaining = included ? Math.max(0, FREE_CREDITS_PER_DAY - freeUsed) : 0;
      return {
        allowed: remaining > 0,
        code: !included
          ? trial.expired ? "TRIAL_ENDED" : "TRIAL_CREDITS_USED"
          : remaining > 0 ? null : "FREE_LIMIT_REACHED",
        trial: info,
        onFreePlan: true,
        used: freeUsed,
        remaining,
        limit: FREE_CREDITS_PER_DAY,
        bonus,
      };
    }

    return {
      allowed: true,
      code: null,
      trial: info,
      onFreePlan: false,
      used: trial.used,
      remaining: trial.remaining,
      limit: trial.limit,
      bonus,
    };
  }

  // Ospite: se ha il contatore del dispositivo, quello è il metro (esatto,
  // e la NAT non penalizza nessuno). Altrimenti decide l'IP.
  const ipUsed = await getFreeMessagesUsed(userId, opts.ip);
  const ipRemaining = Math.max(0, base - ipUsed);
  const deviceRemaining =
    typeof opts.guestUsed === "number"
      ? Math.max(0, base - opts.guestUsed)
      : null;

  if (deviceRemaining !== null) {
    // Il cookie si può rimandare sempre uguale: oltre questo tetto decide l'IP.
    const remaining = ipUsed < base * GUEST_DEVICES_PER_IP ? deviceRemaining : 0;
    return {
      allowed: remaining > 0,
      code: remaining > 0 ? null : "FREE_LIMIT_REACHED",
      trial: null,
      onFreePlan: false,
      used: base - remaining,
      remaining,
      limit: base,
      bonus: NO_BONUS,
    };
  }

  return {
    allowed: ipRemaining > 0,
    code: ipRemaining > 0 ? null : "FREE_LIMIT_REACHED",
    trial: null,
    onFreePlan: false,
    used: ipUsed,
    remaining: ipRemaining,
    limit: base,
    bonus: NO_BONUS,
  };
}

/**
 * Consuma un messaggio gratuito del contatore anonimo.
 *
 * Per gli utenti con account il contatore avanza da solo: la run finisce in
 * `agent_runs` e `getFreeMessagesUsed` la conta. Qui si occupa solo del
 * caso anonimo, che non ha una run salvata.
 */
export async function consumeFreeUsage(
  userId: string,
  ip?: string,
): Promise<void> {
  if (userId === "anonymous") {
    await incrementAnonymousFreeCount(ip ?? "unknown");
  }
}

/**
 * Corpo della risposta 402 quando il piano gratuito non consente il
 * messaggio: stesso codice e stesso testo per /api/chat, /api/agent/run e
 * /api/v1/run. La UI apre il paywall su tutti e tre i codici.
 */
export function freeUsageDeniedBody(usage: FreeUsage, locale: Locale) {
  const code: FreeUsageCode = usage.code ?? "FREE_LIMIT_REACHED";
  const key =
    code === "TRIAL_ENDED"
      ? "trialEnded"
      : code === "TRIAL_CREDITS_USED"
        ? "trialCreditsUsed"
        : usage.onFreePlan
          ? "freePlanLimitReached"
          : "freeLimitReached";
  return {
    error: apiErrorMessageForLocale(locale, key, { limit: usage.limit }),
    code,
    remaining: 0,
    limit: usage.limit,
    trialEndsAt: usage.trial?.endsAt ?? null,
  };
}

/** I codici 402 del piano gratuito: tutti aprono il paywall nella UI. */
export const FREE_USAGE_DENIED_CODES: readonly string[] = [
  "FREE_LIMIT_REACHED",
  "TRIAL_ENDED",
  "TRIAL_CREDITS_USED",
];
