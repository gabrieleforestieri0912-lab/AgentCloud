/**
 * Riconoscimento degli errori "schema più vecchio del codice".
 *
 * Perché esiste: le colonne della Fase 1 (`scope`, `body_md`, `status`) non
 * sono ancora su ogni ambiente. Se una query le nomina e la migration non è
 * stata applicata, PostgREST non restituisce "nessun risultato": restituisce un
 * errore. Senza un riconoscimento esplicito, un codice che degrada con grazia
 * finirebbe per confondere "colonna assente" con "permesso negato" o "DB giù".
 *
 * Codici che significano la stessa cosa:
 * - `42703` — Postgres `undefined_column`;
 * - `PGRST204` — PostgREST "column not found in schema cache" (tipico quando la
 *   colonna è stata aggiunta ma il processo API non ha ricaricato lo schema).
 */
export type PostgrestLikeError =
  | { code?: string | null; message?: string | null }
  | null
  | undefined;

export function isMissingColumnError(error: PostgrestLikeError): boolean {
  if (!error) return false;
  if (error.code === "42703" || error.code === "PGRST204") return true;
  const message = error.message ?? "";
  return /column .* does not exist|could not find the '.*' column/i.test(message);
}

/** Tabella non ancora creata (`42P01`): il caso "migration non applicata". */
export function isMissingTableError(error: PostgrestLikeError): boolean {
  if (!error) return false;
  if (error.code === "42P01") return true;
  return /relation .* does not exist/i.test(error.message ?? "");
}
