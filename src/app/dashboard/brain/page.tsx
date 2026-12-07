"use client";

import { use, useMemo, useState } from "react";
import {
  BUSINESS_BRAIN_STORAGE_KEY,
  getBrain,
  saveBrain,
  createBrain,
  type BusinessBrain,
} from "@/lib/business-brain";
import { brainDict, getBrainLocale } from "@/lib/i18n/brain";
import { useLocalStorageRaw } from "@/hooks/useLocalStorageRaw";

type PageProps = { searchParams: Promise<{ project?: string | string[] }> };

export default function BusinessBrainPage({ searchParams }: PageProps) {
  const { project } = use(searchParams);
  const projectId = (typeof project === "string" && project) || "default";
  const raw = useLocalStorageRaw(BUSINESS_BRAIN_STORAGE_KEY);
  // Brain salvato (o vuoto) per il progetto; `draft` contiene le modifiche
  // non ancora salvate e ha la precedenza.
  const stored = useMemo(
    () => (raw === null ? null : getBrain(projectId)) ?? createBrain(projectId),
    [raw, projectId],
  );
  const [draft, setDraft] = useState<BusinessBrain | null>(null);
  const [saved, setSaved] = useState(false);
  const brain = draft ?? stored;
  const locale = getBrainLocale();
  const t = brainDict[locale];

  const update = (patch: Partial<BusinessBrain>) => setDraft({ ...brain, ...patch });

  const onSave = () => {
    saveBrain(brain);
    setDraft(null);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <main className="mx-auto max-w-2xl p-6 space-y-4">
      <h1 className="text-2xl font-bold">{t.title}</h1>
      <p className="text-sm text-gray-500">{t.project}: {projectId}</p>
      <label className="block">{t.brand}
        <input className="w-full border rounded p-2 mt-1" value={brain.brandName} onChange={e => update({ brandName: e.target.value })} />
      </label>
      <label className="block">{t.tone}
        <input className="w-full border rounded p-2 mt-1" value={brain.toneOfVoice} onChange={e => update({ toneOfVoice: e.target.value })} />
      </label>
      <label className="block">{t.offer}
        <textarea className="w-full border rounded p-2 mt-1" value={brain.offer} onChange={e => update({ offer: e.target.value })} />
      </label>
      <label className="block">{t.target}
        <textarea className="w-full border rounded p-2 mt-1" value={brain.targetAudience} onChange={e => update({ targetAudience: e.target.value })} />
      </label>
      <label className="block">{t.decisions}
        <textarea className="w-full border rounded p-2 mt-1" value={brain.decisions.join("\n")} onChange={e => update({ decisions: e.target.value.split("\n").filter(Boolean) })} />
      </label>
      <button onClick={onSave} className="px-4 py-2 bg-blue-600 text-white rounded">{t.save}</button>
      {saved && <span className="ml-2 text-green-600">{t.saved}</span>}
    </main>
  );
}