/**
 * Interruttore degli acquisti online.
 *
 * Finché `NEXT_PUBLIC_PAYMENTS_ENABLED` non vale "true" nessun percorso apre
 * un checkout (Stripe o PayPal): chi prova ad acquistare finisce sul form
 * contatti con l'avviso dedicato. Serve a non incassare prima che esista la
 * posizione fiscale del venditore (partita IVA, dati nei testi legali).
 *
 * Variabile `NEXT_PUBLIC_` così server e client leggono lo stesso valore; sul
 * client viene fissata al build, quindi cambiarla richiede un nuovo deploy.
 */
export function paymentsEnabled(): boolean {
  return process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";
}

/** Codice d'errore delle API di checkout quando gli acquisti sono in pausa. */
export const PAYMENTS_PAUSED_ERROR = "payments_paused";

/** Dove mandare chi voleva acquistare mentre gli acquisti sono in pausa. */
export const PAYMENTS_PAUSED_PATH = "/contact?topic=activate";
