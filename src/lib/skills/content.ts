/**
 * Contenuto di una competenza: hash e normalizzazione del corpo.
 *
 * Perché il corpo è trattato come contenuto e non come metadato: è il testo che
 * finisce nel contesto del modello. Serve un'impronta stabile per capire se la
 * skill è cambiata (cache, rigenerazione zip, audit) senza confrontare interi
 * documenti.
 *
 * Il modulo non tocca il DB. Usa WebCrypto, disponibile sia nel runtime Node
 * sia su edge: `crypto.createHash` esisterebbe solo nel primo.
 */

/** SHA-256 esadecimale (minuscolo) del corpo, come richiesto dal CHECK del DB. */
export async function hashSkillBody(body: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(body));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Corpo canonico da salvare: fine riga `\n`, niente spazi finali, un solo `\n`
 * finale. Il corpo viene poi iniettato nel prompt così com'è, quindi la forma
 * canonica evita differenze invisibili fra due upload identici.
 *
 * Non tocca le righe vuote interne (possono essere significative dentro un
 * blocco di codice): normalizza solo ciò che non ha contenuto.
 */
export function normalizeSkillBody(body: string): string {
  const lines = body.replace(/\r\n?/g, "\n").split("\n");
  const trimmed = lines.map((line) => line.replace(/[ \t]+$/, ""));
  return `${trimmed.join("\n").trim()}\n`;
}

/** Byte UTF-8 del corpo (il limite del DB è in byte, non in caratteri). */
export function skillBodyBytes(body: string): number {
  return new TextEncoder().encode(body).length;
}
