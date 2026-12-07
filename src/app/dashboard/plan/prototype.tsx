"use client";

import { AGENTS } from "@/lib/agents";
import { useState } from "react";
import { planDict, getPlanLocale } from "@/lib/i18n/plan";

export default function PlanPage() {
  const [selected, setSelected] = useState<string[]>([]);
  const t = planDict[getPlanLocale()];
  const toggle = (slug: string) =>
    setSelected((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : [...s, slug]));

  return (
    <main className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">{t.title}</h1>
      <p className="text-gray-500 mb-4">{t.subtitle}</p>
      <ul className="space-y-2">
        {AGENTS.slice(0, 12).map((a) => (
          <li key={a.slug} className="flex items-center gap-2 border rounded p-2">
            <input type="checkbox" checked={selected.includes(a.slug)} onChange={() => toggle(a.slug)} />
            <span className="font-medium">{a.name}</span>
            <span className="text-sm text-gray-500">{a.category}</span>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm">{t.selected}: {selected.length}</p>
    </main>
  );
}