/**
 * Verifica del Bearer token delle API admin e dei cron, costante nel tempo.
 *
 * Come funziona: gli endpoint protetti da `$ADMIN_API_TOKEN` / `$CRON_SECRET`
 * dovevano confrontare l'header con `===`, che non è costante nel tempo
 * (l'uguaglianza JS si ferma al primo byte divergente, quindi il tempo di
 * risposta tradisce quanti byte iniziali del token un client ha indovinato).
 * Qui entrambi i valori vengono prima passati in SHA-256 e poi confrontati
 * con `crypto.timingSafeEqual`: il confronto è costante al byte e i digest
 * hanno lunghezza fissa, quindi non trapela nemmeno la lunghezza del token.
 *
 * Fails closed: senza variabile d'ambiente configurata l'endpoint resta
 * irraggiungibile, come prima. Va importato solo da route handler Node.
 */

import { createHash, timingSafeEqual } from "crypto";

/** Estrae il valore dopo "Bearer " da un header Authorization ("" se assente). */
function bearerToken(headerValue: string | null): string {
  const m = /^Bearer (.+)$/.exec(headerValue ?? "");
  return m?.[1] ?? "";
}

/** Confronto costante al byte di due stringhe, indipendente dalla lunghezza. */
function equalConstantTime(a: string, b: string): boolean {
  const da = createHash("sha256").update(a).digest();
  const db = createHash("sha256").update(b).digest();
  return timingSafeEqual(da, db);
}

/**
 * La richiesta contiene `Authorization: Bearer $ADMIN_API_TOKEN` valido?
 * `false` anche se la variabile non è configurata: il token admin abilita
 * invio email arbitrarie e accesso ai tenant, non può fallire aperto.
 */
export function verifyAdminApiToken(req: Request): boolean {
  const expected = process.env.ADMIN_API_TOKEN;
  if (!expected) return false;
  return equalConstantTime(bearerToken(req.headers.get("authorization")), expected);
}

/**
 * La richiesta proviene dal cron (`Bearer $CRON_SECRET` o l'header dedicato di
 * Vercel Cron) o da un admin con `Bearer $ADMIN_API_TOKEN`? Le due secret sono
 * indipendenti: valida su quella configurata che combacia, mai l'una al posto
 * dell'altra.
 */
export function verifyCronOrAdminToken(
  req: Request,
  { allowVercelCronHeader = false }: { allowVercelCronHeader?: boolean } = {},
): boolean {
  const cronToken = process.env.CRON_SECRET;
  const adminToken = process.env.ADMIN_API_TOKEN;
  const authHeader = req.headers.get("authorization");

  if (cronToken) {
    if (equalConstantTime(bearerToken(authHeader), cronToken)) return true;
    if (
      allowVercelCronHeader &&
      equalConstantTime(req.headers.get("x-vercel-cron-authorization") ?? "", cronToken)
    ) {
      return true;
    }
  }
  if (adminToken) {
    return equalConstantTime(bearerToken(authHeader), adminToken);
  }
  return false;
}
