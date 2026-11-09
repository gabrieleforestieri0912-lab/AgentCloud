/**
 * Supporto alle lingue aggiunte dopo le cinque storiche.
 *
 * Le cinque lingue core (it/en/es/de/fr) hanno un dizionario completo scritto
 * a mano. Le altre dieci hanno un file di override parziale in
 * `./locales/<code>.ts`: `getDictionary` lo fonde sopra l'inglese, così ogni
 * chiave non tradotta resta in inglese invece di sparire.
 *
 * `fillLocales` fa il lavoro opposto per le mappe di contenuto indicizzate per
 * lingua: chi non ha una voce usa l'inglese, senza duplicare il testo.
 */
import { LOCALES, type Locale } from "./constants";

/** Oggetto parziale ricorsivo: gli array restano interi (non parziali). */
export type DeepPartial<T> = T extends readonly (infer U)[]
  ? U[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

/**
 * Completa una mappa parziale `Locale -> T` usando l'inglese come fallback.
 * Richiede `en`: è la lingua di riferimento, non può mancare.
 */
export function fillLocales<T>(
  base: Partial<Record<Locale, T>> & { en: T },
): Record<Locale, T> {
  const out = {} as Record<Locale, T>;
  for (const locale of LOCALES) {
    out[locale] = (base[locale] ?? base.en) as T;
  }
  return out;
}
