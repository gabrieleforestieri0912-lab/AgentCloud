"use client";
import BrandLogo from "@/components/BrandLogo";
import { FEATURED_AGENTS } from "@/data/landing";

export default function FeaturedAgents() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="text-3xl font-bold text-white">Agenti in evidenza</h2>
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {FEATURED_AGENTS.map((a) => (
          <div key={a.name} className="rounded-2xl border border-white/10 bg-neutral-900 p-6">
            <h3 className="text-lg font-semibold text-white">{a.name}</h3>
            <p className="mt-2 text-sm text-neutral-400">{a.description}</p>
            <p className="mt-4 text-sm font-medium text-brand-400">{a.price}</p>
            <div className="mt-4 flex gap-2">
              {a.tools.map((t) => (
                <BrandLogo key={t} slug={t} size={20} />
              ))}
            </div>
            <a href={a.href} className="mt-5 inline-block text-sm text-neutral-300 hover:text-white">
              Dettagli →
            </a>
          </div>
        ))}
      </div>
      <div className="mt-10 flex flex-col items-center gap-3">
        <a href="/agents" className="rounded-xl border border-white/10 px-6 py-3 font-semibold text-white hover:bg-white/5">
          Vedi tutti gli agenti
        </a>
        <a href="/contact?topic=custom" className="text-sm text-neutral-400 hover:text-white">
          Serve un agente su misura? Contattaci
        </a>
      </div>
    </section>
  );
}