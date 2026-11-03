import type { Metadata } from "next";
import Link from "next/link";
import {
  ShieldCheck,
  Database,
  Lock,
  Server,
  KeyRound,
  EyeOff,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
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
    <main className="min-h-dvh bg-neutral-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pb-12 pt-28 sm:px-6 lg:px-8">
        <div
          className="pointer-events-none absolute inset-0 select-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 0%, rgba(5,150,105,0.10), transparent 45%), radial-gradient(circle at 85% 10%, rgba(3,139,254,0.06), transparent 50%)",
          }}
        />
        <div className="relative mx-auto max-w-4xl">
          <Link
            href="/"
            className="mb-8 inline-flex text-sm font-semibold text-neutral-400 hover:text-white"
          >
            &larr; {dict.about.backHome}
          </Link>
          <div className="mb-4 flex items-center gap-2">
            <ShieldCheck size={14} className="text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">
              {sec.badge}
            </span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {sec.titleA}{" "}
            <span className="bg-linear-to-r from-emerald-400 to-brand-400 bg-clip-text text-transparent">
              {sec.titleB}
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg font-semibold text-neutral-300">
            {sec.subtitle}
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-neutral-400">
            {sec.lead}
          </p>
        </div>
      </section>

      <div className="relative mx-auto max-w-4xl px-4 pb-24 sm:px-6 lg:px-8">
        {/* I sei punti (ex sezione della home) */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sec.points.map((point, idx) => {
            const Icon = POINT_ICONS[idx] ?? ShieldCheck;
            return (
              <div
                key={point.title}
                className="rounded-2xl border border-white/5 bg-neutral-900 p-4"
              >
                <Icon size={16} className="text-emerald-400" />
                <p className="mt-2 text-sm font-bold text-white">
                  {point.title}
                </p>
                <p className="mt-1 text-xs font-semibold leading-5 text-neutral-400">
                  {point.desc}
                </p>
              </div>
            );
          })}
        </section>

        {/* Approfondimenti */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-white">{sec.deepTitle}</h2>
          <div className="mt-6 flex flex-col gap-4">
            {sec.deep.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/5 bg-white/[0.02] p-6"
              >
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                  {item.text}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Sub-processori */}
        <section className="mt-16 rounded-2xl border border-white/5 bg-white/[0.02] p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">
            {sec.subprocessorsTitle}
          </h2>
          <p className="mt-3 text-sm text-neutral-400">{sec.subprocessorsText}</p>
          <ul className="mt-5 flex flex-col divide-y divide-white/5">
            {sec.subprocessors.map((item) => (
              <li
                key={item.name}
                className="flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-4"
              >
                <span className="w-full shrink-0 text-sm font-bold text-white sm:w-56">
                  {item.name}
                </span>
                <span className="text-sm text-neutral-400">{item.role}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Trasferimenti extra-UE */}
        <section className="mt-16 rounded-2xl border border-white/5 bg-white/[0.02] p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">{sec.transfersTitle}</h2>
          <p className="mt-3 text-sm leading-relaxed text-neutral-400">
            {sec.transfersText}
          </p>
        </section>

        {/* FAQ */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-white">{sec.faqTitle}</h2>
          <div className="mt-6 flex flex-col gap-3">
            {sec.faq.map((item) => (
              <details
                key={item.q}
                className="group rounded-2xl border border-white/5 bg-white/[0.02] p-5 open:border-white/10"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-bold text-white">
                  {item.q}
                  <ChevronRight
                    size={16}
                    className="shrink-0 text-neutral-500 transition-transform group-open:rotate-90"
                  />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* CTA finale */}
        <section className="mt-16 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.04] p-6 text-center sm:p-8">
          <h2 className="text-2xl font-bold text-white">{sec.ctaTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-neutral-400">
            {sec.ctaText}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/privacy"
              className="rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-400"
            >
              {sec.ctaPrimary}
            </Link>
            <Link
              href="/terms"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-6 py-3 text-sm font-bold text-neutral-200 transition-colors hover:border-white/30 hover:text-white"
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
