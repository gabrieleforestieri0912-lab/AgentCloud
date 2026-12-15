"use client";

/**
 * "Cosa fanno gli agenti": a sinistra le funzionalità (una aperta alla volta,
 * avanzano da sole), a destra la griglia delle app collegabili con il logo
 * AgentCloud al centro. La voce aperta accende le app che usa.
 */
import { useRef, useState } from "react";
import Image from "next/image";
import { useInView } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { useLanguage } from "./LanguageProvider";
import { CONNECTABLE_INTEGRATIONS } from "@/lib/integrations";

const LIVE_COUNT = CONNECTABLE_INTEGRATIONS.filter((i) => i.available).length;

// 5×5: "logo" è la tessera centrale, "shield" la sicurezza dei dati.
// Solo integrazioni già collegabili (lo verifica capabilities-grid.test.ts).
export const GRID = [
  "gmail", "googlecalendar", "slack", "notion", "googleanalytics",
  "woocommerce", "hubspot", "shopify", "mailchimp", "trello",
  "microsoftoutlook", "googlesheets", "logo", "shield", "googledrive",
  "microsoftexcel", "clickup", "airtable", "github", "googledocs",
  "googleforms", "microsoftword", "asana", "microsoftpowerpoint", "microsoftonenote",
];

// App accese da ciascuna voce, nello stesso ordine di dict.capabilities.items.
const LIT: (string[] | "all")[] = [
  ["shopify", "woocommerce", "gmail", "mailchimp"],
  ["gmail", "microsoftoutlook", "slack", "shopify", "woocommerce"],
  ["shopify", "woocommerce", "googlesheets", "gmail", "slack"],
  ["gmail", "slack", "shopify", "shield"],
  "all",
  ["shield"],
];

const STEP_MS = 6000;

export default function CapabilitiesSection() {
  const { dict } = useLanguage();
  const items = dict.capabilities.items;
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLElement>(null);
  // Fuori dallo schermo la barra si ferma: chi arriva trova la voce dove l'ha lasciata.
  const inView = useInView(ref, { amount: 0.4 });
  const lit = LIT[active] ?? "all";
  const isLit = (slug: string) => slug === "logo" || lit === "all" || lit.includes(slug);

  return (
    <section ref={ref} id="capabilities" className="group/cap relative px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:gap-16">
        <div>
          <h2 className="max-w-xl text-3xl font-bold leading-[1.1] tracking-tight text-(--ink) sm:text-5xl">
            {dict.capabilities.title}
          </h2>

          <ul className="mt-10 border-b border-line-hair">
            {items.map((item, i) => {
              const open = i === active;
              return (
                <li key={item.title} className="border-t border-line-hair">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`cap-panel-${i}`}
                    onClick={() => setActive(i)}
                    className={`w-full py-4 text-left text-lg font-semibold tracking-tight transition-colors ${
                      open ? "text-(--ink)" : "text-(--ink-muted) hover:text-(--ink)"
                    }`}
                  >
                    {item.title}
                  </button>
                  <div id={`cap-panel-${i}`} hidden={!open}>
                    <div>
                      <p className="max-w-lg pb-4 text-base leading-7 text-(--ink-muted)">
                        {item.desc.replace("{count}", String(LIVE_COUNT))}
                      </p>
                      {/* Avanza alla voce successiva a fine barra. Si ferma con il
                          puntatore o il focus sulla sezione; con movimento ridotto
                          non parte e la barra resta piena. */}
                      <div
                        key={active}
                        aria-hidden="true"
                        onAnimationEnd={() => setActive((i + 1) % items.length)}
                        className="h-px origin-left bg-linear-to-r from-(--accent-from) to-(--accent-to) motion-safe:animate-[cap-progress_linear_forwards] group-hover/cap:[animation-play-state:paused] group-focus-within/cap:[animation-play-state:paused] motion-reduce:hidden"
                        style={{
                          animationDuration: `${STEP_MS}ms`,
                          animationPlayState: inView ? undefined : "paused",
                        }}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="relative overflow-hidden rounded-[28px] border border-line-hair bg-(--card) p-4 sm:p-8">
          {/* Alone dietro la tessera centrale: l'unico punto di luce della sezione. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(79,140,255,0.28),transparent_45%)]"
          />
          <ul aria-label={dict.capabilities.gridLabel} className="relative grid grid-cols-5 gap-2 sm:gap-3">
            {GRID.map((slug) => {
              const on = isLit(slug);
              if (slug === "logo") {
                return (
                  <li
                    key={slug}
                    className="flex aspect-square items-center justify-center rounded-2xl bg-(--logo-tile) shadow-[0_0_48px_rgba(79,140,255,0.55)]"
                  >
                    <Image src="/agentcloud-transparent.png" alt="AgentCloud" width={56} height={56} className="h-3/5 w-3/5" />
                  </li>
                );
              }
              return (
                <li
                  key={slug}
                  className={`flex aspect-square items-center justify-center rounded-2xl border transition-[opacity,background-color,border-color] duration-300 ${
                    on
                      ? "border-white/10 bg-(--surface-hover-chip) opacity-100"
                      : "border-transparent bg-(--card-2) opacity-35"
                  }`}
                >
                  {slug === "shield" ? (
                    <ShieldCheck aria-hidden="true" className="h-2/5 w-2/5 text-(--ink-muted)" />
                  ) : (
                    <BrandLogo slug={slug} size={32} className={slug === "woocommerce" ? "w-3/5" : "h-2/5 w-2/5"} />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
