"use client";
import BrandLogo from "@/components/BrandLogo";
import { INTEGRATIONS } from "@/data/landing";

export default function LogoStrip() {
  return (
    <section className="border-y border-white/5 bg-neutral-950 py-10">
      <div className="mx-auto max-w-6xl px-6">
        <p className="mb-6 text-center text-sm text-neutral-400">
          Si collega in 2 clic, in sicurezza
        </p>
        <div className="flex flex-wrap items-center justify-center gap-8">
          {INTEGRATIONS.map((slug) => (
            <div
              key={slug}
              className="opacity-50 grayscale transition hover:opacity-100 hover:grayscale-0"
            >
              <BrandLogo slug={slug} size={28} />
            </div>
          ))}
        </div>
        <div className="mt-6 text-center">
          <a href="/integrations" className="text-sm text-brand-400 hover:underline">
            Vedi tutte le integrazioni →
          </a>
        </div>
      </div>
    </section>
  );
}