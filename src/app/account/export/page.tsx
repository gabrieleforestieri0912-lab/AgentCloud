"use client";

import { useState } from "react";
import { getBrain } from "@/lib/business-brain";
import { accountDict, getAccountLocale } from "@/lib/i18n/account";

export default function ExportPage() {
  const [projectId, setProjectId] = useState("default");
  const t = accountDict[getAccountLocale()];
  const onExportJson = () => {
    const brain = getBrain(projectId);
    const blob = new Blob([JSON.stringify(brain ?? {}, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `business-brain-${projectId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const onExportMd = () => {
    const brain = getBrain(projectId);
    const md = brain
      ? `# Business Brain — ${brain.brandName || projectId}\n\n- Tono: ${brain.toneOfVoice}\n- Offerta: ${brain.offer}\n- Target: ${brain.targetAudience}\n\n## Decisioni\n${brain.decisions.map((d) => `- ${d}`).join("\n")}\n\n## Asset\n${brain.assets.map((a) => `- ${a}`).join("\n")}\n`
      : "# Business Brain vuoto\n";
    const blob = new Blob([md], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `business-brain-${projectId}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <main className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">{t.exportTitle}</h1>
      <label className="block mb-2">{t.project}
        <input className="border rounded p-2 w-full mt-1" value={projectId} onChange={(e) => setProjectId(e.target.value)} />
      </label>
      <div className="flex gap-2">
        <button onClick={onExportJson} className="px-4 py-2 bg-blue-600 text-white rounded">{t.exportJson}</button>
        <button onClick={onExportMd} className="px-4 py-2 bg-gray-600 text-white rounded">{t.exportMd}</button>
      </div>
    </main>
  );
}