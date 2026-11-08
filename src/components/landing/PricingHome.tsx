"use client";
import { useState } from "react";
import { PLANS } from "@/data/landing";

export default function PricingHome() {
  const [yearly, setYearly] = useState(false);
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="text-3xl font-bold text-white">Prezzi</h2>
      <div className="mt-6 flex items-center gap-3">
        <span className="text-sm text-neutral-400">Mensile</span>
        <button
          onClick={() => setYearly((v) => !v)}
          aria-pressed={yearly}
          className="relative h-7 w-12 rounded-full bg-white/10"
        >
          <span
            className={`absolute top-1 h-5 w-5 rounded-full bg-brand-500 transition ${yearly ? "left-6" : "left-1"}`}
          />
        </button>
        <span className="text-sm text-neutral-400">
          Annuale <span className="text-brand-400">-20%</span>
        </span>
      </div>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {PLANS.map((p) => (
          <div
            key={p.id}
            className={`rounded-2xl border p-6 ${
              p.highlighted ? "border-brand-500 bg-brand-500/5" : "border-white/10 bg-neutral-900"
            }`}
          >
            {p.highlighted && (
              <span className="mb-3 inline-block rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white">
                Più scelto
              </span>
            )}
            <h3 className="text-xl font-bold text-white">{p.name}</h3>
            <p className="mt-2 text-3xl font-bold text-white">
              €{yearly ? p.priceYearly : p.priceMonthly}
              <span className="text-base font-normal text-neutral-400">/mese</span>
            </p>
            <ul className="mt-6 space-y-2">
              {p.features.map((f) => (
                <li key={f} className="text-sm text-neutral-300">
                  ✓ {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-neutral-400">Enterprise: su misura — contattaci.</p>
      <div className="mt-6">
        <a href="/pricing" className="text-sm text-brand-400 hover:underline">
          Confronta tutti i piani →
        </a>
      </div>
    </section>
  );
}