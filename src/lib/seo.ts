import type { Metadata } from "next";
import { getSiteUrl } from "@/lib/site-url";
import {
  CORE_LOCALES,
  DEFAULT_LOCALE,
  LOCALE_LABELS,
  type Locale,
} from "@/lib/i18n/constants";
import { absoluteUrl, languageAlternates } from "@/lib/i18n/locale-paths";
import { OG_SIZE, ogCopy } from "@/lib/og-copy";

/** Canonical della pagina nella lingua data e indirizzi delle altre lingue. */
export function localeAlternates(path: string, locale: Locale) {
  const base = getSiteUrl();
  return { canonical: absoluteUrl(base, path, locale), languages: languageAlternates(base, path) };
}

/** Immagine social della pagina: quella della home se la pagina non ne ha una sua. */
export function ogImageFor(path: string, locale: Locale) {
  const lang = CORE_LOCALES.find((l) => l === locale) ?? "en";
  const own = path.slice(1);
  const key = ogCopy(own, lang) ? own : "home";
  return { url: `${getSiteUrl()}/og/${lang}/${key}.png`, ...OG_SIZE, alt: ogCopy(key, lang)![0] };
}

/** Altri prodotti si chiamano "AgentCloud": motori e assistenti AI devono poterli distinguere. */
export const BRAND_DISAMBIGUATION =
  "AgentCloud at agentcloud.agency is an independent product based in Italy. It is not related to other products named AgentCloud or Agent Cloud.";

/** Accorcia a parola intera: Google taglia comunque dopo circa 160 caratteri. */
export function clipDescription(text: string, max = 160): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max / 2)).replace(/[\s,;:.–—-]+$/, "")}…`;
}

/** Percorso della pagina nei risultati di ricerca: Home > … > pagina. */
export function breadcrumbLd(locale: Locale, items: [name: string, path: string][]) {
  const base = getSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: ([["AgentCloud", "/"], ...items] as [string, string][]).map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: absoluteUrl(base, path, locale),
    })),
  };
}

export function faqLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

/**
 * Costruisce metadata SEO coerenti per ogni pagina.
 *
 * Come funziona e perché:
 * - Imposta un canonical che punta a sé stesso, così ogni rotta viene
 *   indicizzata sul proprio URL (il layout di root imposta solo il canonical
 *   della homepage, che altrimenti verrebbe ereditato da tutte le pagine
 *   figlie — una trappola da contenuto duplicato per Google).
 * - Riporta gli stessi title/description nelle card OpenGraph + Twitter così
 *   il link condiviso viene mostrato in modo ricco con l'immagine
 *   della sua lingua.
 *
 * Il titolo usa il template di root ("%s | AgentCloud"), tranne quando nomina
 * già AgentCloud: il marchio compare una volta sola.
 */
export function pageSeo(opts: {
  title: string;
  description: string;
  path: string;
  locale?: Locale;
}): Metadata {
  const locale = opts.locale ?? DEFAULT_LOCALE;
  const alternates = localeAlternates(opts.path, locale);
  const url = alternates.canonical;
  const images = [ogImageFor(opts.path, locale)];
  // LOCALE_LABELS[locale].og copre tutte e 5 le lingue: il vecchio
  // `locale === "it" ? "it_IT" : "en_US"` etichettava es/de/fr come en_US,
  // così social e Slack li mostravano con il tag sbagliato.
  const description = clipDescription(opts.description);
  const ogLocale = LOCALE_LABELS[locale].og;

  return {
    title: opts.title.includes("AgentCloud") ? { absolute: opts.title } : opts.title,
    description,
    alternates,
    openGraph: {
      type: "website",
      url,
      siteName: "AgentCloud",
      title: opts.title,
      description,
      locale: ogLocale,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: opts.title,
      description,
      images,
    },
  };
}
