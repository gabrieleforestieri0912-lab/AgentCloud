/**
 * Parole di un testo in arrivo, con gli spazi che le seguono attaccati.
 *
 * Serve all'animazione della risposta in streaming: ogni parola diventa uno
 * span con la sua chiave (l'indice), quindi quando il testo cresce le parole
 * già mostrate restano gli stessi nodi e solo quelle nuove entrano in
 * dissolvenza. Unendo i pezzi si riottiene il testo identico.
 */
export function splitWords(text: string): string[] {
  return text.match(/\s+|\S+\s*/g) ?? [];
}
