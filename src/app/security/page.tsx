import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import {
  ShieldCheck,
  Database,
  Lock,
  Server,
  KeyRound,
  EyeOff,
  ChevronRight,
  ArrowRight,
} from "@/components/icons";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTitle from "@/components/ui/PageTitle";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pageSeo } from "@/lib/seo";

/**
 * Pagina sicurezza: la vecchia sezione della home più tutti gli
 * approfondimenti (crittografia, RLS, minimo privilegio, sub-processori,
 * trasferimenti extra-UE, FAQ, GDPR). È linkata dalla navbar, quindi deve
 * essere raggiungibile senza login (vedi public-paths.ts).
 *
 * Il copy vive nel cluster `security` del dizionario: i fatti (TLS,
 * AES-256-GCM, RLS, hash delle password, Stripe/PayPal, nessun training,
 * elenco responsabili, SCC/DPF, privacy@agentcloud.agency) sono quelli
 * dell'informativa privacy del sito, non inventati per la pagina.
 */

// Icone allineate per indice con `dict.security.points`.
const POINT_ICONS = [Database, Lock, Server, KeyRound, EyeOff, ShieldCheck];

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  return pageSeo({
    title: dict.security.metaTitle,
    description: dict.security.metaDescription,
    path: "/security",
    locale,
  });
}

export default async function SecurityPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const sec = dict.security;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: sec.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <main className="min-h-dvh surface-base">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-12 pt-28 sm:px-6 lg:px-8">
        <div className="pointer-events-none absolute inset-0 select-none page-aurora" />
        <div className="relative mx-auto max-w-4xl">
          <Link
            href="/"
            className="mb-8 inline-flex text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            &larr; {dict.about.backHome}
          </Link>
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span className="text-xs font-bold text-emerald-300">
              {sec.badge}
            </span>
          </div>
          <PageTitle title={`${sec.titleA} `}>
            <span className="text-emerald-400">
              {sec.titleB}
            </span>
          </PageTitle>
          <p className="mt-5 max-w-2xl text-lg font-semibold text-[var(--ink-quiet)]">
            {sec.subtitle}
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-[var(--ink-muted)]">
            {sec.lead}
          </p>
        </div>
      </section>

      <div className="relative mx-auto max-w-4xl px-4 pb-24 sm:px-6 lg:px-8">
        {/* I sei punti: griglia leggera, senza box */}
        <section className="grid grid-cols-1 gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {sec.points.map((point, idx) => {
            const Icon = POINT_ICONS[idx] ?? ShieldCheck;
            return (
              <div key={point.title} className="flex flex-col gap-2">
                <Icon size={18} className="text-emerald-400" />
                <p className="text-sm font-bold text-[var(--ink)]">
                  {point.title}
                </p>
                <p className="text-xs font-medium leading-5 text-[var(--ink-muted)]">
                  {point.desc}
                </p>
              </div>
            );
          })}
        </section>

        {/* Approfondimenti: lista pulita con divisori, niente card */}
        <section className="mt-20">
          <h2 className="text-2xl font-bold text-[var(--ink)]">{sec.deepTitle}</h2>
          <div className="mt-8 divide-y divide-line-hair">
            {sec.deep.map((item) => (
              <div key={item.title} className="py-6 first:pt-0">
                <h3 className="text-base font-bold text-[var(--ink)]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Sub-processori: lista con divisori, senza box esterno */}
        <section className="mt-20">
          <h2 className="text-xl font-bold text-[var(--ink)]">
            {sec.subprocessorsTitle}
          </h2>
          <p className="mt-3 text-sm text-[var(--ink-muted)]">{sec.subprocessorsText}</p>
          <ul className="mt-6 divide-y divide-line-hair">
            {sec.subprocessors.map((item) => (
              <li
                key={item.name}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-4"
              >
                <span className="w-full shrink-0 text-sm font-bold text-[var(--ink)] sm:w-56">
                  {item.name}
                </span>
                <span className="text-sm text-[var(--ink-muted)]">{item.role}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Trasferimenti extra-UE: testo semplice */}
        <section className="mt-20">
          <h2 className="text-xl font-bold text-[var(--ink)]">{sec.transfersTitle}</h2>
          <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
            {sec.transfersText}
          </p>
        </section>

        {/* FAQ: details leggeri */}
        <section className="mt-20">
          <h2 className="text-2xl font-bold text-[var(--ink)]">{sec.faqTitle}</h2>
          <div className="mt-6 flex flex-col gap-2">
            {sec.faq.map((item) => (
              <details
                key={item.q}
                className="group border-b border-line-hair py-4 open:border-white/10"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-[var(--ink)]">
                  {item.q}
                  <ChevronRight
                    size={16}
                    className="shrink-0 text-[var(--ink-faint)] transition-transform group-open:rotate-90"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-[var(--ink-muted)]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA finale */}
        <section className="mt-20 text-center">
          <h2 className="text-2xl font-bold text-[var(--ink)]">{sec.ctaTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-[var(--ink-muted)]">
            {sec.ctaText}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/privacy"
              className="rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-brand-400"
            >
              {sec.ctaPrimary}
            </Link>
            <Link
              href="/terms"
              className="inline-flex items-center gap-1.5 rounded-full border border-line-soft px-6 py-3 text-sm font-bold text-[var(--ink-emphasis)] transition-colors hover:border-line-bold-hover hover:text-[var(--ink)]"
            >
              <ArrowRight size={15} />
              {sec.ctaSecondary}
            </Link>
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}