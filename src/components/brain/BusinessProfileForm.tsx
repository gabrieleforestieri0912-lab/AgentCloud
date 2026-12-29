"use client";

/**
 * Profilo di un'attività o di un progetto (Business Brain): il contesto aziendale che gli agenti leggono in
 * chat (copia locale) e nelle automazioni (riga `business_brains` sul
 * server). Si carica dall'account e si salva su entrambi.
 */

import { useEffect, useState } from "react";
import { Check } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n/interpolate";
import { brainCopy } from "@/lib/i18n/brain";
import { createBrain, fetchBrain, persistBrain, type BusinessBrain } from "@/lib/business-brain";
import { BUSINESSES_CHANGED, cleanWebsite, isBusinessId, type Business } from "@/lib/businesses";
import { BUSINESS_SETTINGS_COPY } from "@/lib/i18n/business-settings";
import BusinessLogo from "@/components/dashboard/BusinessLogo";
import { readProjects } from "@/lib/projects";

const fieldClass =
  "w-full rounded-xl border border-line surface-sunken px-3 py-2 text-base text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none focus:border-brand-500 sm:text-sm";
const labelClass = "mb-1 block text-xs font-semibold text-[var(--ink-muted)]";

export default function BusinessProfileForm({
  projectId,
  saved,
}: {
  projectId: string;
  /** L'attività com'è salvata sull'account, per il logo. */
  saved?: Business;
}) {
  const { dict, locale } = useLanguage();
  const isBusiness = isBusinessId(projectId);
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
      if (!isBusinessId(projectId)) {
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
    const website = cleanWebsite(brain.website) ?? "";
    if (brain.website?.trim() && !website) {
      setStatus({ ok: false, text: BUSINESS_SETTINGS_COPY[locale].invalidWebsite });
      return;
    }
    setBusy(true);
    setStatus(null);
    const next: BusinessBrain = {
      ...brain,
      brandName: brain.brandName.trim(),
      website: isBusiness ? website : undefined,
      decisions: decisionsText.split("\n").map((d) => d.trim()).filter(Boolean),
    };
    const ok = await persistBrain(next);
    setBrain(next);
    setStatus({ ok, text: ok ? copy.saved : copy.savedLocal });
    setBusy(false);
    if (ok && isBusiness) window.dispatchEvent(new Event(BUSINESSES_CHANGED));
  }

  const update = (patch: Partial<BusinessBrain>) => brain && setBrain({ ...brain, ...patch });

  if (!brain) return <p className="text-sm text-[var(--ink-faint)]">{copy.loading}</p>;

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
    >
      <p className="text-sm text-[var(--ink-muted)]">
        {projectName ? t(copy.projectNote, { project: projectName }) : copy.usedBy}
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass}>{copy.brand}</span>
          <input value={brain.brandName} required={isBusiness} minLength={isBusiness ? 2 : undefined} maxLength={isBusiness ? 80 : 2000} onChange={(e) => update({ brandName: e.target.value })} placeholder={copy.brandPlaceholder} className={fieldClass} />
        </label>
        {isBusiness && (
          <label className="block">
            <span className={labelClass}>{dict.businessSwitcher.website}</span>
            <span className="flex items-center gap-2">
              <BusinessLogo business={saved ?? { id: projectId, name: "", website: null }} />
              <input value={brain.website ?? ""} maxLength={300} inputMode="url" onChange={(e) => update({ website: e.target.value })} placeholder={dict.businessSwitcher.websitePlaceholder} className={fieldClass} />
            </span>
          </label>
        )}
      </div>
      <label className="block">
        <span className={labelClass}>{copy.tone}</span>
        <input value={brain.toneOfVoice} maxLength={2000} onChange={(e) => update({ toneOfVoice: e.target.value })} placeholder={copy.tonePlaceholder} className={fieldClass} />
      </label>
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
  );
}
