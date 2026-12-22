/**
 * Confronto tra un blocco di testi tradotto e quello inglese di riferimento.
 *
 * Perché esiste: le traduzioni delle 15 lingue sono migliaia di righe scritte
 * a mano; una chiave dimenticata o un segnaposto storpiato ("{nome}" al posto
 * di "{name}") non dà errore, mostra solo un testo rotto all'utente. Questo
 * confronto lo usano sia il test (`translations.test.ts`) sia lo script
 * `scripts/i18n-check.mts`.
 */

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort().join(" ");

/** Valori che sono identificativi o indirizzi, non testi: uguali in ogni lingua. */
const ADDRESS = /^(https?:\/\/|mailto:)\S+$/;
/** Percorso o ancora ("/pricing", "#faq"): indirizzo solo se è uguale anche in italiano ("/month" e "/mese" sono testi). */
const PATH = /^[/#]\S*$/;
/**
 * Parola minuscola senza spazi ("security", "getting-started"): identificativo
 * solo se è uguale anche in italiano. Le sigle corte ("s", "min") sono unità di
 * misura, che ogni lingua scrive a modo suo.
 */
const SLUG = /^(?:[a-z0-9]{4,}|[a-z0-9]+(?:[-_.:/][a-z0-9]+)+)$/;

/** Argomenti di prova per le funzioni di testo (plurali, nomi interpolati). */
const SAMPLE_ARGS = [3, 3, 3, 3];

function call(fn: unknown): unknown {
  try {
    return (fn as (...args: unknown[]) => unknown)(...SAMPLE_ARGS);
  } catch (error) {
    return error instanceof Error ? error : new Error(String(error));
  }
}

export type CompareOptions = {
  /** Stesso blocco in italiano: un valore uguale in italiano e inglese e a forma di identificativo non va tradotto. */
  italian?: unknown;
};

/** Problemi bloccanti: chiavi mancanti o in più, testi vuoti, segnaposto diversi. */
export function compareCopy(
  reference: unknown,
  candidate: unknown,
  options: CompareOptions = {},
  path = "",
): string[] {
  const at = path || "(radice)";
  if (typeof reference === "string") {
    if (typeof candidate !== "string") return [`${at}: atteso un testo, trovato ${describe(candidate)}`];
    const issues: string[] = [];
    if (reference.trim() && !candidate.trim()) issues.push(`${at}: testo vuoto`);
    if (placeholders(reference) !== placeholders(candidate)) {
      issues.push(`${at}: segnaposto diversi (attesi "${placeholders(reference)}", trovati "${placeholders(candidate)}")`);
    }
    // Un indirizzo o uno slug è fisso solo se anche l'italiano lo lascia uguale:
    // "https://your-store.com" è un esempio, e ogni lingua scrive il suo.
    const fixed =
      (ADDRESS.test(reference) || SLUG.test(reference) || PATH.test(reference)) && options.italian === reference;
    if (fixed && candidate !== reference) {
      issues.push(`${at}: "${reference}" è un identificativo o un indirizzo, deve restare uguale (trovato "${candidate}")`);
    }
    return issues;
  }
  if (typeof reference === "function") {
    if (typeof candidate !== "function") return [`${at}: attesa una funzione, trovato ${describe(candidate)}`];
    const expected = call(reference);
    const got = call(candidate);
    if (got instanceof Error) return [`${at}: la funzione lancia un errore (${got.message})`];
    if (typeof expected === "string") {
      if (typeof got !== "string" || !got.trim()) return [`${at}: la funzione deve restituire un testo non vuoto`];
      return [];
    }
    return compareCopy(expected, got, {}, `${path}()`);
  }
  if (Array.isArray(reference)) {
    if (!Array.isArray(candidate)) return [`${at}: atteso un elenco, trovato ${describe(candidate)}`];
    if (candidate.length !== reference.length) {
      return [`${at}: l'elenco ha ${candidate.length} voci, attese ${reference.length}`];
    }
    const italian = Array.isArray(options.italian) ? options.italian : undefined;
    return reference.flatMap((item, index) =>
      compareCopy(item, candidate[index], { italian: italian?.[index] }, `${path}[${index}]`),
    );
  }
  if (reference && typeof reference === "object") {
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
      return [`${at}: atteso un oggetto, trovato ${describe(candidate)}`];
    }
    const ref = reference as Record<string, unknown>;
    const cand = candidate as Record<string, unknown>;
    const italian =
      options.italian && typeof options.italian === "object"
        ? (options.italian as Record<string, unknown>)
        : undefined;
    const issues: string[] = [];
    for (const key of Object.keys(ref)) {
      const child = path ? `${path}.${key}` : key;
      if (!(key in cand) || cand[key] === undefined) {
        if (ref[key] !== undefined) issues.push(`${child}: manca`);
        continue;
      }
      issues.push(...compareCopy(ref[key], cand[key], { italian: italian?.[key] }, child));
    }
    for (const key of Object.keys(cand)) {
      if (!(key in ref)) issues.push(`${path ? `${path}.${key}` : key}: chiave in più, non esiste in inglese`);
    }
    return issues;
  }
  // Numeri, booleani, null: non sono testi, devono coincidere.
  if (candidate !== reference) return [`${at}: atteso ${String(reference)}, trovato ${describe(candidate)}`];
  return [];
}

function describe(value: unknown): string {
  if (value === undefined) return "niente";
  if (value === null) return "null";
  if (Array.isArray(value)) return "un elenco";
  return typeof value === "string" ? `"${value}"` : typeof value;
}

/** Tutti i testi di un blocco, appiattiti per percorso (le funzioni vengono chiamate). */
export function flattenTexts(value: unknown, path = "", out: Record<string, string> = {}): Record<string, string> {
  if (typeof value === "string") out[path] = value;
  else if (typeof value === "function") flattenTexts(call(value), `${path}()`, out);
  else if (Array.isArray(value)) value.forEach((item, index) => flattenTexts(item, `${path}[${index}]`, out));
  else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) flattenTexts(child, path ? `${path}.${key}` : key, out);
  }
  return out;
}

/** Percorsi dei testi rimasti identici all'inglese (esclusi identificativi e testi senza lettere). */
export function untranslated(reference: unknown, candidate: unknown): string[] {
  const ref = flattenTexts(reference);
  const cand = flattenTexts(candidate);
  return Object.keys(ref).filter(
    (key) =>
      cand[key] === ref[key] &&
      /\p{L}{4,}/u.test(ref[key]) &&
      !ADDRESS.test(ref[key]) &&
      !PATH.test(ref[key]) &&
      !SLUG.test(ref[key]),
  );
}
