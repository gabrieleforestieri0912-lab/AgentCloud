"use client";

/**
 * Editor del Business Brain: il contesto aziendale che gli agenti leggono in
 * chat (copia locale) e nelle automazioni (riga `business_brains` sul
 * server). Si carica dall'account e si salva su entrambi.
 */

import { useEffect, useState } from "react";
import { Brain, Check } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n/interpolate";
import { brainCopy } from "@/lib/i18n/brain";
import { createBrain, fetchBrain, persistBrain, type BusinessBrain } from "@/lib/business-brain";
import { readProjects } from "@/lib/projects";

const fieldClass =
  "w-full rounded-xl border border-line surface-sunken px-3 py-2 text-base text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none focus:border-brand-500 sm:text-sm";
const labelClass = "mb-1 block text-xs font-semibold text-[var(--ink-muted)]";

export default function BusinessBrainEditor({ projectId }: { projectId: string }) {
  const { locale } = useLanguage();
  const copy = brainCopy(locale);
  const [brain, setBrain] = useState<BusinessBrain | null>(null);
  const [decisionsText, setDecisionsText] = useState("");
  const [projectName, setProjectName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchBrain(projectId).then((loaded) => {
      if (cancelled) return;
      const value = loaded ?? createBrain(projectId);
      setBrain(value);
      setDecisionsText(value.decisions.join("\n"));
      if (projectId !== "default") {
        // I progetti vivono nel browser: il nome si legge da lì.
        setProjectName(readProjects().find((p) => p.id === projectId)?.name ?? projectId);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [projectId]);

  async function save() {
    if (!brain) return;
    setBusy(true);
    setStatus(null);
    const next: BusinessBrain = {
      ...brain,
      decisions: decisionsText.split("\n").map((d) => d.trim()).filter(Boolean),
    };
    const ok = await persistBrain(next);
    setBrain(next);
    setStatus({ ok, text: ok ? copy.saved : copy.savedLocal });
    setBusy(false);
  }

  const update = (patch: Partial<BusinessBrain>) => brain && setBrain({ ...brain, ...patch });

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-24 sm:px-6">
      <header className="flex items-start gap-3 pt-10 pb-6 sm:pt-14">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/15">
          <Brain size={20} className="text-brand-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">{copy.title}</h1>
          <p className="mt-1 max-w-xl text-sm text-[var(--ink-muted)]">{copy.subtitle}</p>
        </div>
      </header>

      <p className="mb-5 rounded-xl border border-line surface-raised px-4 py-3 text-sm text-[var(--ink-muted)]">
        {projectName ? t(copy.projectNote, { project: projectName }) : copy.usedBy}
      </p>

      {!brain ? (
        <p className="text-sm text-[var(--ink-faint)]">{copy.loading}</p>
      ) : (
        <form
          className="space-y-4 rounded-2xl border border-line surface-glass-60 p-5 sm:p-6"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={labelClass}>{copy.brand}</span>
              <input value={brain.brandName} maxLength={2000} onChange={(e) => update({ brandName: e.target.value })} placeholder={copy.brandPlaceholder} className={fieldClass} />
            </label>
            <label className="block">
              <span className={labelClass}>{copy.tone}</span>
              <input value={brain.toneOfVoice} maxLength={2000} onChange={(e) => update({ toneOfVoice: e.target.value })} placeholder={copy.tonePlaceholder} className={fieldClass} />
            </label>
          </div>
          <label className="block">
            <span className={labelClass}>{copy.offer}</span>
            <textarea rows={3} value={brain.offer} maxLength={2000} onChange={(e) => update({ offer: e.target.value })} placeholder={copy.offerPlaceholder} className={`${fieldClass} resize-y`} />
          </label>
          <label className="block">
            <span className={labelClass}>{copy.target}</span>
            <textarea rows={3} value={brain.targetAudience} maxLength={2000} onChange={(e) => update({ targetAudience: e.target.value })} placeholder={copy.targetPlaceholder} className={`${fieldClass} resize-y`} />
          </label>
          <label className="block">
            <span className={labelClass}>{copy.decisions}</span>
            <textarea rows={4} value={decisionsText} onChange={(e) => setDecisionsText(e.target.value)} placeholder={copy.decisionsPlaceholder} className={`${fieldClass} resize-y`} />
            <span className="mt-1 block text-[11px] text-[var(--ink-faint)]">{copy.decisionsHint}</span>
          </label>
          <div className="flex flex-wrap items-center justify-end gap-3">
            {status && (
              <p role="status" className={`flex items-center gap-1.5 text-sm ${status.ok ? "text-emerald-400" : "text-amber-400"}`}>
                {status.ok && <Check size={14} />} {status.text}
              </p>
            )}
            <button type="submit" disabled={busy} className="o3d-button inline-flex items-center justify-center rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:bg-brand-400 disabled:opacity-50">
              {busy ? copy.saving : copy.save}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
