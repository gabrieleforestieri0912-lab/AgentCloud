import { DEFAULT_LOCALE, type Locale } from "./constants";

/**
 * Indirizzi per lingua delle pagine pubbliche: `/plans` è inglese, `/it/plans`
 * italiano. Unica fonte per proxy, metadati, sitemap e link.
 *
 * Solo le lingue tradotte per intero: le altre restano sull'indirizzo senza
 * prefisso, scelte dal cookie, finché le traduzioni non sono complete.
 */
export const URL_LOCALES = ["it", "de", "es", "fr"] as const satisfies readonly Locale[];
export type UrlLocale = (typeof URL_LOCALES)[number];

/** Header interno con cui il proxy passa a `getLocale()` la lingua dell'indirizzo. */
export const URL_LOCALE_HEADER = "x-agentcloud-url-locale";

export function isUrlLocale(value: unknown): value is UrlLocale {
  return (URL_LOCALES as readonly unknown[]).includes(value);
}

const PAGES = new Set([
  "/", "/about", "/agents", "/apps", "/cli", "/contact", "/cookie-policy", "/desktop",
  "/extension", "/faq", "/help", "/integrations", "/mobile", "/plans", "/privacy",
  "/refunds", "/security", "/terms",
]);
// Un solo segmento: /agents/x/settings e /agents/x/deploy sono pagine private.
const DETAIL_PAGE = /^\/(agents|features|solutions)\/[a-z0-9-]+$/;

export function isLocalizablePath(path: string): boolean {
  return PAGES.has(path) || DETAIL_PAGE.test(path);
}

/** "/it/plans" → { locale: "it", path: "/plans" }; null se non è una pagina con prefisso. */
export function splitLocalePath(pathname: string): { locale: UrlLocale; path: string } | null {
  const [, prefix, ...rest] = pathname.split("/");
  const path = `/${rest.join("/")}`;
  return isUrlLocale(prefix) && isLocalizablePath(path) ? { locale: prefix, path } : null;
}

/** Porta un link interno nella lingua data; ogni altro link torna invariato. */
export function localizePath(href: string, locale: Locale): string {
  const [, pathname, suffix] = /^([^?#]*)([^]*)$/.exec(href)!;
  const path = splitLocalePath(pathname)?.path ?? pathname;
  if (!isLocalizablePath(path)) return href;
  if (!isUrlLocale(locale)) return path + suffix;
  return `/${locale}${path === "/" ? "" : path}${suffix}`;
}

/** Le versioni di una pagina per `hreflang`; vuoto se la pagina non ha indirizzi per lingua. */
export function languageAlternates(baseUrl: string, path: string): Record<string, string> {
  if (!isLocalizablePath(path)) return {};
  const url = (locale: Locale) => absoluteUrl(baseUrl, path, locale);
  return {
    [DEFAULT_LOCALE]: url(DEFAULT_LOCALE),
    ...Object.fromEntries(URL_LOCALES.map((locale) => [locale, url(locale)])),
    "x-default": url(DEFAULT_LOCALE),
  };
}

export function absoluteUrl(baseUrl: string, path: string, locale: Locale): string {
  const localized = localizePath(path, locale);
  return localized === "/" ? baseUrl : `${baseUrl}${localized}`;
}
