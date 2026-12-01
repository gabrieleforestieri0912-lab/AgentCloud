"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { BRANDS } from "@/lib/brands";

// Strumenti realmente collegabili ad AgentCloud (vedi src/lib/brands.ts):
// il logo e il colore sono quelli ufficiali del marchio, non ricostruiti.
const INTEGRATIONS = [
  "google",
  "slack",
  "notion",
  "stripe",
  "shopify",
  "hubspot",
  "airtable",
  "github",
];

export default function TrustedBySection() {
  return (
    <section className="relative px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-[var(--ink-faint)]">
          Si integra con gli strumenti che già usi
        </p>

        <ul className="mt-8 flex flex-wrap items-center justify-center gap-x-10 gap-y-6">
          {INTEGRATIONS.map((slug) => {
            const brand = BRANDS[slug];
            if (!brand) return null;
            return (
              <li
                key={slug}
                className="group inline-flex items-center gap-2.5"
              >
                <BrandLogo slug={slug} size={22} className="shrink-0" />
                <span className="text-[15px] font-semibold tracking-tight text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)]">
                  {brand.title}
                </span>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 flex justify-center">
          <Link
            href="/chat"
            className="o3d-button group inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-8 py-4 text-base font-bold text-(--ink) transition-colors hover:bg-brand-400"
          >
            Avvia la tua attività
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
