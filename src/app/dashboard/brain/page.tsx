"use client";

import { useEffect, useState } from "react";
import { getBrain, saveBrain, createBrain, type BusinessBrain } from "@/lib/business-brain";
import { brainDict, getBrainLocale } from "@/lib/i18n/brain";

export default function BusinessBrainPage() {
  const [projectId, setProjectId] = useState("");
  const [brain, setBrain] = useState<BusinessBrain | null>(null);
  const [saved, setSaved] = useState(false);
  const locale = getBrainLocale();
  const t = brainDict[locale];

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("project") || "default";
    setProjectId(id);
    setBrain(getBrain(id) ?? createBrain(id));
  }, []);

  if (!brain) return null;

  const update = (patch: Partial<BusinessBrain>) => setBrain({ ...brain, ...patch });

  const onSave = () => {
    saveBrain(brain);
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