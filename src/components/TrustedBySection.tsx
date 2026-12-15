"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { useLanguage } from "./LanguageProvider";
import { BRANDS } from "@/lib/brands";
import { CONNECTABLE_INTEGRATIONS } from "@/lib/integrations";

// Solo app davvero collegabili oggi: il filtro su `available` toglie un logo
// appena un'integrazione viene spenta in src/lib/integrations.ts.
const LIVE = CONNECTABLE_INTEGRATIONS.filter((i) => i.available);
const INTEGRATIONS = [
  "shopify",
  "woocommerce",
  "gmail",
  "googlesheets",
  "mailchimp",
  "hubspot",
  "slack",
  "notion",
].filter((slug) => LIVE.some((i) => i.brand === slug));

export default function TrustedBySection() {
  const it = useLanguage().locale === "it";
  return (
    <section className="relative px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-[var(--ink-faint)]">
          {it ? "Si collega agli strumenti che già usi" : "Connects to the tools you already use"}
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

        <div className="mt-8 flex justify-center">
          <Link
            href="/integrations"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent)] hover:underline"
          >
            {it ? `Tutte le ${LIVE.length} integrazioni` : `All ${LIVE.length} integrations`}
            <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
