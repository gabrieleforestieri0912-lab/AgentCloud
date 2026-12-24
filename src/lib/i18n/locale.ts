import { cookies, headers } from "next/headers";
import {
  LOCALE_COOKIE,
  DEFAULT_LOCALE,
  isLocale,
  detectLocale,
  type Locale,
} from "./constants";
import { URL_LOCALE_HEADER, isUrlLocale } from "./locale-paths";

export {
  LOCALE_COOKIE,
  LOCALES,
  DEFAULT_LOCALE,
  isLocale,
  type Locale,
} from "./constants";

/**
 * i18n leggero per AgentCloud.
 *
 * Priorità di risoluzione della lingua:
 *  0. Lingua nell'indirizzo (/it/plans), passata dal proxy: vedi locale-paths
 *  1. Cookie esplicito (l'utente ha scelto una lingua col toggle)
 *  2. Header paese geografico (x-vercel-ip-country / cf-ipcountry / x-country):
 *     paese conosciuto -> lingua corrispondente (vedi COUNTRY_LOCALE_MAP),
 *     paese sconosciuto -> inglese
 *  3. Header Accept-Language (solo se il paese non è disponibile)
 *  4. DEFAULT_LOCALE (inglese)
 *
 * Le pagine senza indirizzo per lingua (area privata, documentazione) usano la
 * scelta persistita in un cookie leggibile sia dai client sia dai server component.
 *
 * NOTA: questo modulo è server-only (legge `next/headers`). I client component
 * che servono solo nome del cookie / costanti devono importare da
 * `./constants`.
 */

async function getGeoAndAcceptLanguage(): Promise<{
  country: string | null;
  acceptLanguage: string | null;
}> {
  try {
    const h = await headers();
    const country =
      h.get("x-vercel-ip-country") ??
      h.get("cf-ipcountry") ??
      h.get("x-country") ??
      h.get("x-geo-country") ??
      null;
    const acceptLanguage = h.get("accept-language");
    return { country, acceptLanguage };
  } catch {
    return { country: null, acceptLanguage: null };
  }
}

/**
 * Server-only: risolve la lingua corrente della richiesta.
 * - La lingua dell'indirizzo vince su tutto.
 * - Se esiste un cookie valido, vince lui (scelta esplicita dell'utente).
 * - Altrimenti auto-rilevamento da paese / Accept-Language.
 */
export async function getLocale(): Promise<Locale> {
  try {
    const urlLocale = (await headers()).get(URL_LOCALE_HEADER);
    if (isUrlLocale(urlLocale)) return urlLocale;
    const store = await cookies();
    const value = store.get(LOCALE_COOKIE)?.value;
    if (isLocale(value)) return value;
    // Nessuna scelta esplicita -> auto-rilevamento dagli header (paese + lingua)
    const { country, acceptLanguage } = await getGeoAndAcceptLanguage();
    return detectLocale({ country, acceptLanguage });
  } catch {
    // cookies()/headers() non disponibili in alcuni contesti edge - mai far fallire il rendering.
    return DEFAULT_LOCALE;
  }
}


