"use client";
import { useState, useEffect } from "react";

const STEPS = [
  { title: "Scegli un agente", desc: "Seleziona l'agente giusto per il tuo store." },
  { title: "Collega strumenti", desc: "Connetti Shopify, Gmail, Slack in 2 clic." },
  { title: "Delega in chat", desc: "Chiedi all'agente di fare il lavoro." },
];

export default function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="text-3xl font-bold text-white">Come funziona</h2>
      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <ol className="space-y-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500/20 text-brand-400">
                {i + 1}
              </span>
              <div>
                <h3 className="font-semibold text-white">{s.title}</h3>
                <p className="mt-1 text-sm text-neutral-400">{s.desc}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="rounded-2xl border border-white/10 bg-neutral-900 p-4">
          <div className="rounded-xl bg-neutral-950 p-4 text-sm">
            <p className="text-neutral-300">Tu: Trovami il best seller e crea un link carrello</p>
            <p className="mt-3 text-brand-400">Agente: Best seller: T-shirt Basic (124 vendite). Link carrello creato.</p>
            <button className="mt-3 rounded-lg bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white">
              Copia link carrello
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}