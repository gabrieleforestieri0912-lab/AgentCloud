"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

const BRANDS = [
  "Stripe",
  "Shopify",
  "Notion",
  "Slack",
  "HubSpot",
  "GitHub",
  "Google",
  "Airtable",
];

export default function TrustedBySection() {
  const { dict } = useLanguage();
  return (
    <section className="relative px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-[var(--ink-faint)]">
          Si integra con gli strumenti che già usi
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          {BRANDS.map((brand) => (
            <span
              key={brand}
              className="text-lg font-bold tracking-tight text-[var(--ink-muted)] opacity-70 transition-opacity hover:opacity-100"
            >
              {brand}
            </span>
          ))}
        </div>
        <div className="mt-10 flex justify-center">
          <Link
            href="/chat"
            className="group inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-8 py-4 text-base font-bold text-(--ink) transition-colors hover:bg-brand-400 o3d-button"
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
