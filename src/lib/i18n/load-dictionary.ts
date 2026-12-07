/**
 * Caricamento su richiesta dei dizionari nel browser.
 *
 * Perché esiste: importare `getDictionary` da un client component mette
 * TUTTE le 15 lingue nel bundle (~750 KB scaricati da ogni pagina). Il
 * dizionario della lingua attiva arriva invece dal server (layout radice →
 * LanguageProvider); le altre lingue si scaricano qui, ognuna nel suo chunk,
 * solo quando l'utente cambia lingua.
 */
import type { Locale } from "./constants";
import type { Dictionary } from "./dictionaries";
import type { DeepPartial } from "./fallback";
import { mergeDeep } from "./merge-deep";

const cache = new Map<Locale, Dictionary>();

/** Registra un dizionario già disponibile (quello passato dal server). */
export function rememberDictionary(locale: Locale, dict: Dictionary): void {
  cache.set(locale, dict);
}

/** Dizionario già in memoria, se c'è (nessun caricamento). */
export function cachedDictionary(locale: Locale): Dictionary | undefined {
  return cache.get(locale);
}

// Import con percorso letterale: il bundler crea un chunk per lingua.
async function loadCore(locale: "it" | "en" | "es" | "de" | "fr"): Promise<Dictionary> {
  switch (locale) {
    case "it": return (await import("./locales/it")).default;
    case "en": return (await import("./locales/en")).default;
    case "es": return (await import("./locales/es")).default;
    case "de": return (await import("./locales/de")).default;
    case "fr": return (await import("./locales/fr")).default;
  }
}

async function loadOverride(locale: Locale): Promise<DeepPartial<Dictionary>> {
  switch (locale) {
    case "zh": return (await import("./locales/zh")).default;
    case "ja": return (await import("./locales/ja")).default;
    case "ru": return (await import("./locales/ru")).default;
    case "fi": return (await import("./locales/fi")).default;
    case "ro": return (await import("./locales/ro")).default;
    case "hu": return (await import("./locales/hu")).default;
    case "ar": return (await import("./locales/ar")).default;
    case "sk": return (await import("./locales/sk")).default;
    case "pl": return (await import("./locales/pl")).default;
    case "el": return (await import("./locales/el")).default;
    default: return {};
  }
}

/** Dizionario completo di una lingua; stesso risultato di `getDictionary`. */
export async function loadDictionary(locale: Locale): Promise<Dictionary> {
  const cached = cache.get(locale);
  if (cached) return cached;
  let dict: Dictionary;
  switch (locale) {
    case "it":
    case "en":
    case "es":
    case "de":
    case "fr":
      dict = await loadCore(locale);
      break;
    default: {
      // Lingue aggiunte: override parziale fuso sopra l'inglese.
      const [en, override] = await Promise.all([
        cachedDictionary("en") ?? loadCore("en"),
        loadOverride(locale),
      ]);
      dict = mergeDeep(en, override);
    }
  }
  cache.set(locale, dict);
  return dict;
}
