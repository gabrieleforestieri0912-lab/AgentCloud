import type { ExtraLocale, Locale } from "./constants";
import type { DeepPartial } from "./fallback";
import zh from "./locales/zh";
import ja from "./locales/ja";
import ru from "./locales/ru";
import fi from "./locales/fi";
import ro from "./locales/ro";
import hu from "./locales/hu";
import ar from "./locales/ar";
import sk from "./locales/sk";
import pl from "./locales/pl";
import el from "./locales/el";
import it from "./locales/it";
import en from "./locales/en";
import es from "./locales/es";
import de from "./locales/de";
import fr from "./locales/fr";

/**
 * AgentCloud UI dictionaries.
 *
 * `it` is the source of truth for the shape; `en` must mirror it exactly
 * (`Dictionary = typeof it`). Client components read the active dictionary
 * via `useLanguage()`; server components use `getDictionary(await getLocale())`.
 *
 * The agent catalog content lives in `./agentCatalog.ts` (Italian overlays on
 * top of the English data in `src/lib/agents.ts`).
 *
 * I documenti legali (`legal.privacy`, `legal.terms`, `legal.refunds`) sono
 * scritti per esteso in `it` e `en`. Le traduzioni es/de/fr vivono in
 * `./legal.ts` (`getLegalDocument`) e non qui, così i testi legali non entrano
 * nel bundle client: i blocchi es/de/fr in ./locales/ restano come fallback
 * inglese/di forma.
 */

export type Dictionary = typeof it;

// Dizionari core, uno per file in ./locales/ (it è la forma di riferimento).
export { en, es, de, fr };

/**
 * Merge profondo: le chiavi presenti in `override` vincono, quelle assenti
 * restano dal dizionario base. Gli array sono sostituiti in blocco (un array
 * parziale mescolato a metà sarebbe peggio di un fallback pulito).
 */
function mergeDeep<T>(base: T, override: unknown): T {
  if (override === undefined) return base;
  if (
    base === null ||
    typeof base !== "object" ||
    Array.isArray(base) ||
    override === null ||
    typeof override !== "object" ||
    Array.isArray(override)
  ) {
    return override as T;
  }
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [key, value] of Object.entries(override as Record<string, unknown>)) {
    out[key] = mergeDeep((base as Record<string, unknown>)[key], value);
  }
  return out as T;
}

/**
 * Dizionari delle dieci lingue aggiunte dopo le cinque core: override parziali
 * fusi sopra l'inglese, così una chiave non tradotta resta in inglese invece
 * di sparire.
 */
const EXTRA_DICTIONARIES: Record<ExtraLocale, DeepPartial<Dictionary>> = {
  zh,
  ja,
  ru,
  fi,
  ro,
  hu,
  ar,
  sk,
  pl,
  el,
};

const extraCache = new Map<Locale, Dictionary>();

export function getDictionary(locale: Locale): Dictionary {
  switch (locale) {
    case "it": return it;
    case "en": return en;
    case "es": return es;
    case "de": return de;
    case "fr": return fr;
    default: {
      const cached = extraCache.get(locale);
      if (cached) return cached;
      const merged = mergeDeep(en, EXTRA_DICTIONARIES[locale]);
      extraCache.set(locale, merged);
      return merged;
    }
  }
}

/** Small interpolation helper for "{token}" placeholders. */
export function t(
  template: string,
  values: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}
