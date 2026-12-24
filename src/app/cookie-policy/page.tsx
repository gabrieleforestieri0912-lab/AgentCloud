import type { Metadata } from "next";
import Link from "@/components/LocaleLink";

// Pagina Cookie Policy: prosa localizzata da legal.ts + tabella dei cookie
// generata da COOKIE_INVENTORY (la stessa fonte usata dal banner, così
// popup e policy non possono divergere).

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getCookiePolicy } from "@/lib/i18n/legal";
import { COOKIE_INVENTORY } from "@/lib/consent/config";
import { pageSeo } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const legal = getCookiePolicy(locale);
  // Come /terms: la meta-description è la prima frase del documento.
  const description = (legal.sections[0]?.paragraphs[0] ?? legal.title).slice(0, 160);
  return pageSeo({
    title: legal.title,
    description,
    path: "/cookie-policy",
    locale,
  });
}

export default async function CookiePolicyPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const legal = getCookiePolicy(locale);

  return (
    <main className="relative min-h-dvh overflow-x-hidden dark-gradient-main">
      {/* Sfondo decorativo — stesso linguaggio visivo dell'hero */}
      <div className="absolute inset-0 opacity-[0.35] pointer-events-none select-none page-aurora" />

      <Navbar />
      <section className="relative z-content px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="mb-8 inline-flex py-1 text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
        >
          &larr; {legal.backHome}
        </Link>
        <div className="mx-auto max-w-3xl">
          <h1 className="mb-8 text-4xl font-bold tracking-tight text-[var(--ink)]">
            {legal.title}
          </h1>
          <div className="prose prose-invert max-w-none space-y-6 text-[var(--ink-muted)]">
            <p>{legal.lastUpdated}</p>

            {legal.sections.map((section, index) => (
              <section
                key={section.heading}
                id={`sezione-${index + 1}`}
                className="scroll-mt-28"
              >
                <h2 className="text-xl font-bold text-[var(--ink)]">
                  {section.heading}
                </h2>
                {section.paragraphs.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}

                {/* La tabella dell'inventario segue la sezione "Elenco". */}
                {index === 3 && (
                  <div className="overflow-x-auto">
                    <table className="mt-4 w-full border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-line text-left text-[var(--ink)]">
                          <th className="py-2 pr-3 font-semibold">
                            {legal.ui.headers.name}
                          </th>
                          <th className="py-2 pr-3 font-semibold">
                            {legal.ui.headers.category}
                          </th>
                          <th className="py-2 pr-3 font-semibold">
                            {legal.ui.headers.purpose}
                          </th>
                          <th className="py-2 pr-3 font-semibold">
                            {legal.ui.headers.duration}
                          </th>
                          <th className="py-2 font-semibold">
                            {legal.ui.headers.party}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {COOKIE_INVENTORY.map((cookie) => {
                          // Testo localizzato; fallback all'inventario (IT)
                          // se un cookie nuovo non ha ancora la traduzione.
                          const text = legal.cookieTexts[cookie.name] ?? {
                            purpose: cookie.purpose,
                            duration: cookie.duration,
                          };
                          return (
                            <tr
                              key={cookie.name}
                              className="border-b border-line-hair align-top"
                            >
                              <td className="py-2 pr-3 font-mono text-xs text-[var(--ink)]">
                                {cookie.name}
                              </td>
                              <td className="py-2 pr-3 whitespace-nowrap">
                                {legal.ui.categories[cookie.category]}
                              </td>
                              <td className="py-2 pr-3">{text.purpose}</td>
                              <td className="py-2 pr-3 whitespace-nowrap">
                                {text.duration}
                              </td>
                              <td className="py-2 whitespace-nowrap">
                                {legal.ui.party[cookie.party]}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}

            {/* Rimandi incrociati: i documenti legali si completano. */}
            <p className="flex flex-wrap gap-x-6 gap-y-2">
              <Link
                href="/privacy"
                className="font-semibold text-brand-400 hover:text-brand-300"
              >
                {dict.legal.seePrivacy}
              </Link>
              <Link
                href="/terms"
                className="font-semibold text-brand-400 hover:text-brand-300"
              >
                {dict.legal.seeTerms}
              </Link>
            </p>
          </div>
        </div>
      </section>
      <Footer />
    </main>
  );
}
