/**
 * Prova gratuita di 14 giorni (pura, senza DB).
 *
 * Chi non ha un abbonamento ha UNA prova: 14 giorni con tutte le funzioni
 * del piano Pro e un tetto di crediti (1 credito = 1 messaggio a un agente).
 * Finita la prova (per tempo o per crediti) l'account resta accessibile —
 * dati, chat salvate, impostazioni — ma per scrivere agli agenti serve un
 * piano.
 *
 * INIZIO DELLA PROVA
 * ------------------
 * La prova parte dalla registrazione. Chi era già iscritto quando la prova è
 * stata introdotta (TRIAL_LAUNCH_DATE) la riceve intera da quel giorno:
 * nessuno si ritrova bloccato all'improvviso. Quindi:
 *   inizio = max(registrazione, TRIAL_LAUNCH_DATE)
 *   fine   = inizio + 14 giorni
 *
 * Gli ospiti (senza account) non hanno una prova: restano alla demo con il
 * contatore giornaliero (vedi free-window.ts), che serve a provare il prodotto
 * prima di registrarsi.
 */

import { TRIAL } from "@/lib/plans";

export const TRIAL_DAYS = TRIAL.days;
/** Crediti inclusi nella prova: 1 credito = 1 messaggio a un agente. */
export const TRIAL_CREDITS = 1000;
/** Giorno in cui la prova è diventata l'offerta gratuita (UTC). */
export const TRIAL_LAUNCH_DATE = new Date("2026-12-07T00:00:00Z");

const DAY_MS = 24 * 60 * 60 * 1000;

export type TrialWindow = { startsAt: Date; endsAt: Date };

export function trialWindow(signedUpAt: Date | null | undefined): TrialWindow {
  const signup =
    signedUpAt && Number.isFinite(signedUpAt.getTime()) ? signedUpAt : TRIAL_LAUNCH_DATE;
  const start = Math.max(signup.getTime(), TRIAL_LAUNCH_DATE.getTime());
  return { startsAt: new Date(start), endsAt: new Date(start + TRIAL_DAYS * DAY_MS) };
}

export type TrialStatus = {
  startsAt: Date;
  endsAt: Date;
  /** Crediti totali (prova + eventuali messaggi extra da inviti). */
  limit: number;
  used: number;
  remaining: number;
  /** true quando i 14 giorni sono passati. */
  expired: boolean;
  /** Giorni interi rimasti (0 il giorno della scadenza o dopo). */
  daysLeft: number;
};

export function trialStatus(input: {
  window: TrialWindow;
  used: number;
  extraCredits?: number;
  now?: Date;
}): TrialStatus {
  const now = input.now ?? new Date();
  const limit = TRIAL_CREDITS + Math.max(0, input.extraCredits ?? 0);
  const used = Math.max(0, input.used);
  const expired = now.getTime() >= input.window.endsAt.getTime();
  const msLeft = input.window.endsAt.getTime() - now.getTime();
  return {
    ...input.window,
    limit,
    used,
    remaining: expired ? 0 : Math.max(0, limit - used),
    expired,
    daysLeft: expired ? 0 : Math.max(0, Math.ceil(msLeft / DAY_MS)),
  };
}
