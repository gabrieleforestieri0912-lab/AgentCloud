/** Urgenza di una richiesta di un cliente (puro: usato da tool, pagina Approvazioni e test). */

export const URGENCIES = ["high", "medium", "low"] as const;
export type Urgency = (typeof URGENCIES)[number];

export function toUrgency(value: unknown): Urgency {
  return URGENCIES.includes(value as Urgency) ? (value as Urgency) : "medium";
}

/** Le più urgenti per prime; a pari urgenza resta l'ordine di partenza. */
export function sortByUrgency<T>(items: T[], urgencyOf: (item: T) => unknown): T[] {
  const rank = (item: T) => URGENCIES.indexOf(toUrgency(urgencyOf(item)));
  return [...items].sort((a, b) => rank(a) - rank(b));
}
