import type { Metadata } from "next";
import Link from "next/link";
import { getLocale } from "@/lib/i18n/locale";
import { pageSeo } from "@/lib/seo";
import { getSkillsDictionary } from "@/lib/i18n/skills";
import { SKILL_TEMPLATE } from "@/lib/skills/template";
import { LIMITS } from "@/lib/skills/validate";
import { ArrowLeft, Download, CheckCircle2, AlertTriangle } from "lucide-react";

export const revalidate = 3600;

/** Torna typecheck se il template smette di essere un SKILL.md valido. */
const TITLE = "Crea la tua competenza in 10 minuti - AgentCloud";
const DESCRIPTION =
  "Guida per creare una competenza (SKILL.md) per gli agenti AgentCloud: struttura, frontmatter, esempi, limiti e template scaricabile.";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return pageSeo({ title: TITLE, description: DESCRIPTION, path: "/docs/skills", locale });
}

export default async function SkillsDocsPage() {
  const locale = await getLocale();
  const dict = getSkillsDictionary(locale);

  const steps = [
    {
      title: dict.docsStep1,
      body: dict.docsStep1Body,
    },
    {
      title: dict.docsStep2,
      body: dict.docsStep2Body,
    },
    {
      title: dict.docsStep3,
      body: dict.docsStep3Body,
    },
    {
      title: dict.docsStep4,
      body: dict.docsStep4Body,
    },
    {
      title: dict.docsStep5,
      body: dict.docsStep5Body,
    },
  ];

  return (
    <div className="p-6 sm:p-10 lg:p-12 max-w-4xl">
      <Link
        href="/skills"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-neutral-400 transition-colors hover:text-white"
      >
        <ArrowLeft size={14} /> {dict.backToCatalog}
      </Link>

      <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
        {dict.docsTitle}
      </h1>
      <p className="mt-3 text-lg leading-8 text-neutral-400">{dict.docsIntro}</p>

      {/* Link download template */}
      <Link
        href="/api/skills/template/download"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-400"
      >
        <Download size={15} /> {dict.templateDownload}
      </Link>

      {/* I 10 minuti, in 5 passi */}
      <ol className="mt-10 space-y-4">
        {steps.map((step, i) => (
          <li key={step.title} className="rounded-2xl border border-white/5 bg-neutral-900 p-5">
            <div className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
                {i + 1}
              </span>
              <div>
                <h2 className="font-bold text-white">{step.title}</h2>
                <p className="mt-1.5 text-sm leading-6 text-neutral-400">{step.body}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>

      {/* Regole di stile: sintesi visuale con check */}
      <section className="mt-10 rounded-3xl border border-white/10 bg-neutral-900/60 p-6 sm:p-8">
        <h2 className="text-xl font-bold text-white">{dict.docsRulesTitle}</h2>
        <ul className="mt-5 space-y-3">
          {[
            dict.docsRuleFrontmatter,
            dict.docsRuleLength,
            dict.docsRuleSecrets,
            dict.docsRuleScripts,
            dict.docsRulePermissions,
            dict.docsRuleRisk,
          ].map((rule) => (
            <li key={rule} className="flex items-start gap-3 text-sm text-neutral-300">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-brand-400" />
              {rule}
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-xl border border-white/5 bg-white/[0.02] px-4 py-3 text-xs leading-5 text-neutral-500">
          {LIMITS.maxLines} righe · {Math.round(LIMITS.maxSkillMdBytes / 1024)} KB per SKILL.md ·{" "}
          {LIMITS.maxZipBytes / (1024 * 1024)} MB per pacchetto
        </p>
      </section>

      <section className="mt-6 rounded-2xl border border-amber-500/15 bg-amber-500/5 p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <AlertTriangle size={16} className="text-amber-400" />
          {dict.docsSafetyTitle}
        </h2>
        <p className="mt-3 text-sm leading-6 text-neutral-300">{dict.docsSafetyBody}</p>
      </section>

      {/* Template completo, così la guida si legge anche senza download */}
      <section className="mt-10">
        <h2 className="text-lg font-bold text-white">{dict.docsTemplateTitle}</h2>
        <pre className="mt-4 max-h-[520px] overflow-auto rounded-2xl border border-white/5 bg-neutral-900 p-5 font-mono text-xs leading-6 text-neutral-300">
          {SKILL_TEMPLATE}
        </pre>
      </section>
    </div>
  );
}
