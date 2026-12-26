"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, Loader2, Sparkles } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import type { CommandCenterCopy } from "@/lib/i18n/command-center";
import { planFromBrief, type Plan } from "@/lib/command-center/plan";
import { useStore } from "./store";
import PlanPreview from "./PlanPreview";
import { btn, panel } from "./ui";

const STEP_MS = 650;

export default function NewProjectView({ copy }: { copy: CommandCenterCopy }) {
  const { locale } = useLanguage();
  const { createProject, notify } = useStore();
  const params = useSearchParams();
  // Il brief arriva dalla hero come ?brief=…
  const [brief, setBrief] = useState(() => params.get("brief") ?? "");
  const [step, setStep] = useState(-1); // -1 = modulo, 0..n = preparazione
  const [created, setCreated] = useState<{ id: string; plan: Plan } | null>(null);
  const plan = planFromBrief(brief);
  const steps = copy.create.steps;

  // Un passo ogni STEP_MS; all'ultimo il progetto nasce davvero nello store.
  useEffect(() => {
    if (step < 0 || created || step >= steps.length) return;
    const tmr = setTimeout(() => {
      if (step === steps.length - 1) {
        const p = planFromBrief(brief);
        const id = createProject(p, brief, copy.nav.newProject, copy.create.ready);
        setCreated({ id, plan: p });
        notify(copy.create.ready);
      }
      setStep(step + 1);
    }, STEP_MS);
    return () => clearTimeout(tmr);
  }, [step, steps.length, created, createProject, brief, copy, notify]);

  const surprise = () => {
    const list = copy.hero.examples;
    setBrief(list[(list.indexOf(brief) + 1) % list.length]);
  };

  return (
    <div className="mx-auto max-w-2xl">
      <h2 className="text-2xl font-semibold tracking-tight">{copy.create.title}</h2>
      <p className="mt-1 text-sm text-zinc-500">{copy.create.lead}</p>

      {step < 0 ? (
        <form
          className={`${panel} mt-6 overflow-hidden`}
          onSubmit={(e) => {
            e.preventDefault();
            if (brief.trim()) setStep(0);
          }}
        >
          <label className="block px-5 pt-4 text-xs font-medium text-zinc-500" htmlFor="cc-brief">{copy.create.briefLabel}</label>
          <textarea
            id="cc-brief"
            rows={4}
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            placeholder={copy.hero.placeholder}
            className="w-full resize-none px-5 py-2 text-[15px] leading-relaxed outline-none placeholder:text-zinc-400"
          />
          <div className="border-t border-zinc-100 bg-zinc-50/60 px-5 py-4">
            <div className="mb-2 text-xs font-medium text-zinc-500">{copy.hero.teamLabel}</div>
            <PlanPreview plan={plan} locale={locale} empty={copy.hero.teamEmpty} />
          </div>
          <div className="flex items-center gap-2 border-t border-zinc-100 px-5 py-3">
            <button type="button" className={btn.ghost} onClick={surprise}>
              <Sparkles size={13} />
              {copy.hero.surprise}
            </button>
            <button type="submit" className={`${btn.primary} ml-auto`} disabled={!brief.trim()}>
              {copy.create.create}
            </button>
          </div>
        </form>
      ) : (
        <div className={`${panel} mt-6 p-5`}>
          <ol className="space-y-2.5" aria-live="polite">
            {steps.map((s, i) => (
              <li key={s} className={`flex items-center gap-2.5 text-sm ${i <= step ? "text-zinc-900" : "text-zinc-400"}`}>
                {i < step || created ? (
                  <Check size={15} className="text-[#16a34a]" />
                ) : i === step ? (
                  <Loader2 size={15} className="animate-spin text-brand-500 motion-reduce:animate-none" />
                ) : (
                  <span className="h-[15px] w-[15px] rounded-full border border-zinc-300" aria-hidden />
                )}
                {s}
              </li>
            ))}
          </ol>
          {created && (
            <div className="cc-enter mt-5 border-t border-zinc-100 pt-5">
              <h3 className="text-base font-semibold">{copy.create.ready}</h3>
              <dl className="mt-3 space-y-3 text-sm">
                <div className="flex gap-3">
                  <dt className="w-24 shrink-0 text-zinc-500">{copy.create.nameLabel}</dt>
                  <dd className="font-medium">{created.plan.name || copy.nav.newProject}</dd>
                </div>
                <div className="flex gap-3">
                  <dt className="w-24 shrink-0 text-zinc-500">{copy.create.teamLabel}</dt>
                  <dd className="min-w-0 flex-1">
                    <PlanPreview plan={created.plan} locale={locale} empty={copy.hero.teamEmpty} />
                  </dd>
                </div>
              </dl>
              <Link href={`/command-center/${created.id}/overview`} className={`${btn.brand} mt-5`}>
                {copy.create.open}
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
