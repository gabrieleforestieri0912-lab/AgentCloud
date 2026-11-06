import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Check,
  ChevronRight,
  ArrowRight,
  MessagesSquare,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AgentIcon from "@/components/AgentIcon";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AGENTS, localizeAgent } from "@/lib/agents";
import { pageSeo } from "@/lib/seo";
import {
  SOLUTION_AGENTS,
  SOLUTION_PATHS,
  SOLUTION_SLUGS,
  getSolution,
  isSolutionSlug,
} from "@/lib/i18n/solutions";

/**
 * Pagine dedicate delle SOLUZIONI: ogni voce del dropdown navbar apre qui una
 * pagina completa (problema, funzionamento, funzionalità, integrazioni, agenti
 * collegati, FAQ, CTA) invece di una sezione della home.
 *
 * Copy localizzato da `lib/i18n/solutions.ts` (fonte unica anche del dropdown);
 * slug noti a build time, quindi `generateStaticParams`. La pagina resta
 * dinamica perché la lingua arriva dal cookie.
 */

export async function generateStaticParams() {
  return SOLUTION_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  if (!isSolutionSlug(slug)) notFound();
  const locale = await getLocale();
  const content = getSolution(locale, slug);
  if (!content) notFound();
  return pageSeo({
    title: content.metaTitle,
    description: content.metaDescription,
    path: SOLUTION_PATHS[slug],
    locale,
  });
}

export default async function SolutionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!isSolutionSlug(slug)) notFound();

  const locale = await getLocale();
  const content = getSolution(locale, slug);
  if (!content) notFound();
  const dict = getDictionary(locale);

  const relatedAgents = SOLUTION_AGENTS[slug]
    .map((agentSlug) => AGENTS.find((a) => a.slug === agentSlug))
    .filter((a): a is (typeof AGENTS)[number] => Boolean(a))
    .map((agent) => localizeAgent(agent, locale));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faq.map((item) => ({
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
      <section className="relative overflow-hidden px-4 pb-16 pt-28 sm:px-6 lg:px-8">
        <div
          className="pointer-events-none absolute inset-0 select-none"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 0%, rgba(3,139,254,0.10), transparent 45%), radial-gradient(circle at 85% 10%, rgba(217,70,239,0.06), transparent 50%)",
          }}
        />
        <div className="relative mx-auto max-w-4xl">
          <Link
            href="/"
            className="mb-8 inline-flex text-sm font-semibold text-neutral-400 hover:text-white"
          >
            &larr; {dict.about.backHome}
          </Link>
          <span className="inline-block rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1 text-xs font-bold uppercase tracking-widest text-brand-300">
            {content.badge}
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {content.title}{" "}
            <span className="bg-linear-to-r from-brand-400 to-fuchsia-400 bg-clip-text text-transparent">
              {content.titleAccent}
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg font-semibold text-neutral-300">
            {content.subtitle}
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/signup"
              className="rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-500/20 transition-colors hover:bg-brand-400"
            >
              {content.ctaPrimary}
            </Link>
            <Link
              href="/contact"
              className="rounded-full border border-white/15 px-6 py-3 text-sm font-bold text-neutral-200 transition-colors hover:border-white/30 hover:text-white"
            >
              {content.ctaSecondary}
            </Link>
          </div>
        </div>
      </section>

      <div className="relative mx-auto max-w-4xl px-4 pb-24 sm:px-6 lg:px-8">
        {/* Il problema */}
        <section className="rounded-2xl border border-white/5 bg-white/[0.02] p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-white">
            {content.challengeTitle}
          </h2>
          <p className="mt-3 text-neutral-400">{content.challengeText}</p>
          <ul className="mt-5 flex flex-col gap-3">
            {content.challengePoints.map((point) => (
              <li key={point} className="flex items-start gap-3 text-sm text-neutral-300">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-500/15 text-red-300">
                  <Check size={12} className="rotate-180" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </section>

        {/* Come funziona */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-white">{content.stepsTitle}</h2>
          <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {content.steps.map((step, index) => (
              <li
                key={step.title}
                className="rounded-2xl border border-white/5 bg-white/[0.02] p-6"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/15 text-sm font-bold text-brand-300">
                  {index + 1}
                </span>
                <h3 className="mt-4 text-base font-bold text-white">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-neutral-400">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Funzionalità */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-white">
            {content.featuresTitle}
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {content.features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-white/5 bg-white/[0.02] p-5"
              >
                <h3 className="text-sm font-bold text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm text-neutral-400">{feature.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Integrazioni */}
        <section className="mt-16 rounded-2xl border border-white/5 bg-white/[0.02] p-6 sm:p-8">
          <h2 className="text-xl font-bold text-white">
            {content.integrationsTitle}
          </h2>
          <p className="mt-3 text-neutral-400">{content.integrationsText}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {content.integrations.map((name) => (
              <span
                key={name}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-neutral-300"
              >
                {name}
              </span>
            ))}
          </div>
        </section>

        {/* Agenti collegati */}
        {relatedAgents.length > 0 && (
          <section className="mt-16">
            <h2 className="text-2xl font-bold text-white">
              {content.agentsTitle}
            </h2>
            <p className="mt-3 text-neutral-400">{content.agentsText}</p>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {relatedAgents.map((agent) => (
                <Link
                  key={agent.slug}
                  href={`/agents/${agent.slug}`}
                  className="group rounded-2xl border border-white/5 bg-white/[0.02] p-5 transition-all hover:border-white/15 hover:bg-white/[0.04]"
                >
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${agent.accent} shadow-sm`}
                  >
                    <AgentIcon icon={agent.icon} brand={agent.brand} size={18} className="text-white" />
                  </span>
                  <h3 className="mt-4 flex items-center gap-1 text-sm font-bold text-white group-hover:text-brand-300 transition-colors">
                    {agent.name}
                    <ArrowRight size={13} className="opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100" />
                  </h3>
                  <p className="mt-2 text-sm text-neutral-400">
                    {agent.description}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* FAQ */}
        <section className="mt-16">
          <h2 className="text-2xl font-bold text-white">{content.faqTitle}</h2>
          <div className="mt-6 flex flex-col gap-3">
            {content.faq.map((item) => (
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
        <section className="mt-16 rounded-2xl border border-brand-500/20 bg-brand-500/[0.04] p-6 text-center sm:p-8">
          <h2 className="text-2xl font-bold text-white">{content.ctaTitle}</h2>
          <p className="mx-auto mt-3 max-w-xl text-neutral-400">
            {content.ctaText}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/signup"
              className="rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-400"
            >
              {content.ctaPrimary}
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-6 py-3 text-sm font-bold text-neutral-200 transition-colors hover:border-white/30 hover:text-white"
            >
              <MessagesSquare size={15} />
              {content.ctaSecondary}
            </Link>
          </div>
        </section>
      </div>

      <Footer />
    </main>
  );
}
