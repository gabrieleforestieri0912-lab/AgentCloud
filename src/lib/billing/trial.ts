/**
 * Prova gratuita (pura, senza DB): CHIUSA ai nuovi iscritti.
 *
 * Chi si registra da TRIAL_CLOSED_DATE parte subito dal piano Free. Chi si era
 * registrato prima tiene la prova che gli era stata promessa: tutti gli agenti
 * del piano Pro e un tetto di crediti (1 credito = 1 messaggio a un agente).
 * Finita la prova (per tempo o per crediti) l'account passa al piano Free:
 * solo l'assistente, con un tetto di crediti al giorno (vedi free-usage.ts).
 *
 * INIZIO DELLA PROVA
 * ------------------
 * La prova parte dalla registrazione. Chi era già iscritto quando la prova è
 * stata introdotta (TRIAL_LAUNCH_DATE) la riceve intera da quel giorno:
 * nessuno si ritrova bloccato all'improvviso. Quindi:
 *   inizio = max(registrazione, TRIAL_LAUNCH_DATE)
 *   fine   = inizio + 7 giorni (14 per chi si è registrato prima di
 *            SEVEN_DAY_TRIAL_DATE: è la durata che gli era stata promessa)
 *
 * Dopo TRIAL_CLOSED_DATE la finestra è vuota (inizio = fine = registrazione).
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

/** Da qui in poi la prova dura TRIAL_DAYS; prima durava 14 giorni (UTC). */
export const SEVEN_DAY_TRIAL_DATE = new Date("2026-12-23T14:30:00Z");
const LEGACY_TRIAL_DAYS = 14;
/** Da qui in poi nessuna prova: i nuovi account partono dal piano Free (UTC). */
export const TRIAL_CLOSED_DATE = new Date("2026-12-26T00:00:00Z");

const DAY_MS = 24 * 60 * 60 * 1000;

export type TrialWindow = { startsAt: Date; endsAt: Date };

export function trialWindow(signedUpAt: Date | null | undefined): TrialWindow {
  const signup =
    signedUpAt && Number.isFinite(signedUpAt.getTime()) ? signedUpAt : TRIAL_LAUNCH_DATE;
  const start = Math.max(signup.getTime(), TRIAL_LAUNCH_DATE.getTime());
  const days =
    start >= TRIAL_CLOSED_DATE.getTime()
      ? 0
      : start < SEVEN_DAY_TRIAL_DATE.getTime()
        ? LEGACY_TRIAL_DAYS
        : TRIAL_DAYS;
  return { startsAt: new Date(start), endsAt: new Date(start + days * DAY_MS) };
}

export type TrialStatus = {
  startsAt: Date;
  endsAt: Date;
  /** Crediti totali (prova + eventuali messaggi extra da inviti). */
  limit: number;
  used: number;
  remaining: number;
  /** true quando i giorni di prova sono passati. */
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
