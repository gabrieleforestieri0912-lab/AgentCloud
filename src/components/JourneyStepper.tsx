"use client";

import { journeyDict, getJourneyLocale } from "@/lib/i18n/journey";

export default function JourneyStepper({ current = 0 }: { current?: number }) {
  const STEPS = journeyDict[getJourneyLocale()].steps;
  return (
    <nav className="flex items-center gap-2 text-sm">
      {STEPS.map((s, i) => (
        <div key={s} className="flex items-center gap-2">
          <span className={i <= current ? "font-bold text-blue-600" : "text-gray-400"}>{s}</span>
          {i < STEPS.length - 1 && <span className="text-gray-300">→</span>}
        </div>
      ))}
    </nav>
  );
}