import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import { ChevronDown } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageSeo } from "@/lib/seo";

/**
 * FAQ pubblica: stessa fonte della sezione in landing (dizionario i18n), ma su
 * una URL propria, indicizzabile e linkata dal footer. Le domande aggiuntive
 * vivono in `dict.faq.extra`.
 */
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const description = (dict.faq.items[0]?.a ?? dict.faq.stillQuestions).slice(0, 160);
  return pageSeo({
    title: `${dict.faq.titleA} ${dict.faq.titleB}`,
    description,
    path: "/faq",
    locale,
  });
}

export default async function FaqPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const faqs = [...dict.faq.items, ...dict.faq.extra];

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.q,
      acceptedAnswer: { "@type": "Answer", text: faq.a },
    })),
  };

  return (
    <main className="relative min-h-dvh overflow-x-hidden surface-base">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute inset-0 dark-gradient-main" />
        <div className="absolute inset-0 opacity-[0.35] page-aurora" />
      </div>

      <Navbar />
      <section className="relative z-content px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }}
        />
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
            {dict.faq.titleA} {dict.faq.titleB}
          </h1>
          <p className="mt-4 text-base leading-7 text-[var(--ink-muted)]">
            {dict.faq.stillQuestions}{" "}
            <Link
              href="/contact"
              className="inline-block min-h-6 py-0.5 font-semibold text-brand-400 underline-offset-4 hover:text-brand-300 hover:underline"
            >
              {dict.faq.contactSupport}
            </Link>
          </p>

          <div className="mt-10 divide-y divide-line border-y border-line">
            {faqs.map((faq, i) => (
              <details key={i} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-start text-base font-semibold text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] sm:text-lg">
                  {faq.q}
                  <ChevronDown
                    aria-hidden
                    size={20}
                    className="shrink-0 text-[var(--ink-faint)] transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="max-w-2xl pb-6 text-sm leading-relaxed text-[var(--ink-muted)] sm:text-[15px]">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>

          <p className="mt-8 text-sm text-[var(--ink-muted)]">
            <Link
              href="/refunds"
              className="inline-block min-h-6 py-0.5 font-semibold text-brand-400 underline-offset-4 hover:text-brand-300 hover:underline"
            >
              {dict.footer.refunds}
            </Link>
          </p>
        </div>
      </section>
      <Footer />
    </main>
  );
}
