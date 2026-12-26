"use client";

/**
 * Sezione scura delle integrazioni, a scorrimento bloccato.
 *
 * Il contenitore esterno è alto più schermi e il pannello resta fermo
 * (`sticky`) mentre si scorre: l'avanzamento (0 → 1) si divide in cinque
 * tratti, uno per passo, e la barra sotto il passo si riempie con lo scroll.
 * A destra la griglia 5×5 di tessere scure con la nuvola AgentCloud al centro:
 * le app del passo attivo si accendono con un alone, quelle dei passi completati restano
 * accese, così in fondo è tutto collegato.
 *
 * Sotto `md` la griglia non entra nello schermo bloccato: i loghi del passo
 * attivo compaiono sotto la sua descrizione.
 */
import Image from "next/image";
import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Bell } from "@/components/icons";
import BrandLogo from "./BrandLogo";
import { useLanguage } from "./LanguageProvider";
import { integrationStepsCopy } from "@/lib/i18n/integration-steps";
import { t } from "@/lib/i18n/interpolate";

const STEP_COUNT = 5;
const ALERTS = "alerts";

/** Le 23 integrazioni collegabili più gli avvisi in-app (campanella), in griglia 5×5 attorno alla nuvola (cella 12). */
const GRID = [
  "gmail", "googlecalendar", "shopify", "slack", "notion",
  "mailchimp", "googlesheets", "googleanalytics", "trello", "microsoftoutlook",
  "hubspot", "googleforms", /* nuvola */ "github", "woocommerce",
  "airtable", ALERTS, "googledocs", "asana", "microsoftexcel",
  "googledrive", "microsoftword", "clickup", "microsoftonenote", "microsoftpowerpoint",
] as const;

/** App di ogni passo, nell'ordine dei testi. */
const STEP_APPS: readonly (readonly string[])[] = [
  ["shopify", "woocommerce", "googleanalytics"],
  ["gmail", "microsoftoutlook", "mailchimp", "hubspot"],
  ["googlecalendar", "googleforms", "microsoftoutlook"],
  ["googlesheets", "googledocs", "googledrive", "microsoftword", "microsoftexcel", "microsoftpowerpoint", "microsoftonenote", "notion", "airtable"],
  ["slack", "trello", "asana", "clickup", "github", ALERTS],
];

type TileState = "active" | "done" | "idle";

function tileState(slug: string, active: number): TileState {
  if (STEP_APPS[active].includes(slug)) return "active";
  return STEP_APPS.slice(0, active).some((apps) => apps.includes(slug)) ? "done" : "idle";
}

export default function IntegrationStepsSection() {
  const { locale } = useLanguage();
  const copy = integrationStepsCopy(locale);
  const targetRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: targetRef, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(STEP_COUNT - 1, Math.max(0, Math.floor(p * STEP_COUNT)));
    setActive((prev) => (prev === next ? prev : next));
  });
  // L'alone della nuvola cresce con lo scroll: più app collegate, più luce.
  const glow = useTransform(scrollYProgress, [0, 1], [0.35, 1]);

  return (
    <section id="integrations" aria-labelledby="integration-steps-title" className="integration-steps-dark relative">
      <div ref={targetRef} className="relative h-[420vh] md:h-[500vh]">
        <div className="sticky top-0 flex h-dvh items-center px-3 pb-3 pt-[4.75rem] sm:px-6 sm:pb-5 sm:pt-[5.25rem]">
          <div className="mx-auto grid h-full max-h-[46rem] w-full max-w-[var(--container-page)] grid-cols-1 items-center gap-10 overflow-hidden rounded-[2rem] bg-[#070A12] px-6 py-8 text-[#E9EEF8] sm:px-10 md:grid-cols-[1fr_auto] lg:gap-16 lg:px-16">
            <div className="min-w-0 max-w-xl">
              <h2
                id="integration-steps-title"
                className="text-balance text-[1.75rem] font-bold leading-[1.1] tracking-tight sm:text-4xl lg:text-[2.75rem]"
              >
                {copy.title}
              </h2>

              <ol className="mt-6 border-t border-[#1C2336] sm:mt-8">
                {copy.steps.map((step, i) => {
                  const isActive = i === active;
                  return (
                    <li key={step.title} aria-current={isActive ? "step" : undefined} className="relative border-b border-[#1C2336]">
                      <h3
                        className={`py-3 text-base font-semibold transition-colors duration-300 sm:py-3.5 sm:text-lg ${
                          isActive ? "text-[#FFFFFF]" : "text-[#8C97B0]"
                        }`}
                      >
                        {step.title}
                      </h3>
                      <div
                        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
                          isActive ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <p className="pb-4 text-sm leading-relaxed text-[#B4BDD0] sm:text-[15px]">{step.desc}</p>
                          <div className="flex flex-wrap gap-2 pb-4 md:hidden">
                            {STEP_APPS[i].map((slug) => (
                              <span key={slug} className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16203A] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_0_0_1px_rgba(255,255,255,0.08)]">
                                <TileIcon slug={slug} size={18} className="h-[18px] w-[18px]" />
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                      <StepBar progress={scrollYProgress} index={i} />
                    </li>
                  );
                })}
              </ol>
              <p className="sr-only" aria-live="polite">
                {t(copy.progress, { n: active + 1 })}
              </p>
            </div>

            <div aria-hidden className="hidden md:block">
              <div className="rounded-[1.75rem] border border-[#161C2C] bg-[#0A0E19] p-5 lg:p-7">
                <div className="grid grid-cols-5 gap-3 lg:gap-4">
                  {Array.from({ length: 25 }, (_, cell) => {
                    if (cell === 12) return <CloudTile key="cloud" glow={glow} />;
                    const slug = GRID[cell < 12 ? cell : cell - 1];
                    return <AppTile key={slug} slug={slug} state={tileState(slug, active)} />;
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Colori espliciti in tutta la sezione: in tema chiaro globals.css rimappa
// text-white, bg-white e bg-black verso l'inchiostro, e qui il fondo è scuro.

/**
 * Tessere scure su fondo scuro, con il logo a colori. Spenta: logo in grigio
 * e smorzato. Accesa: bordo e alone del colore d'accento. Collegata: resta a
 * colori con un bordo d'accento leggero.
 */
function AppTile({ slug, state }: { slug: string; state: TileState }) {
  const look = {
    active:
      "bg-[#16203A] scale-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_0_0_1px_color-mix(in_srgb,var(--accent-from)_80%,transparent),0_0_32px_color-mix(in_srgb,var(--accent-from)_55%,transparent)]",
    done: "bg-[#111829] scale-[0.96] shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_0_0_1px_color-mix(in_srgb,var(--accent-from)_30%,transparent)]",
    idle: "bg-[#0E1322] scale-[0.92] shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_0_0_1px_rgba(255,255,255,0.06)]",
  }[state];
  return (
    <div
      className={`flex aspect-square w-12 items-center justify-center rounded-2xl transition-all duration-500 ease-out lg:w-[4.25rem] ${look}`}
    >
      <TileIcon
        slug={slug}
        size={32}
        className={`h-6 w-6 transition-[filter,opacity] duration-500 lg:h-8 lg:w-8 ${
          state === "idle" ? "opacity-45 grayscale" : state === "done" ? "opacity-90" : ""
        }`}
      />
    </div>
  );
}

function TileIcon({ slug, size, className }: { slug: string; size: number; className?: string }) {
  if (slug === ALERTS) return <Bell size={size} className={`text-[#5B8CFF] ${className ?? ""}`} />;
  // Il glifo di WooCommerce è una scritta larga: a parità di riquadro sembra minuscolo.
  const wide = slug === "woocommerce" ? "scale-[1.35]" : "";
  return <BrandLogo slug={slug} size={size} className={`${wide} ${className ?? ""}`} />;
}

/** La nuvola AgentCloud su fondo nero, con l'alone legato allo scroll. */
function CloudTile({ glow }: { glow: MotionValue<number> }) {
  return (
    <div className="relative flex aspect-square w-12 items-center justify-center lg:w-[4.25rem]">
      <motion.div
        style={{ opacity: glow }}
        className="absolute -inset-5 rounded-[2rem] bg-[color-mix(in_srgb,var(--accent-from)_45%,transparent)] blur-2xl"
      />
      <div className="relative flex h-full w-full scale-110 items-center justify-center rounded-2xl bg-[#000000] ring-1 ring-[color-mix(in_srgb,var(--accent-from)_70%,transparent)]">
        <Image
          src="/agentcloud-transparent.png"
          alt=""
          width={96}
          height={96}
          className="h-9 w-9 object-contain lg:h-12 lg:w-12"
        />
      </div>
    </div>
  );
}

/** Barra del passo: si riempie nel suo quinto di scroll e resta piena dopo. */
function StepBar({ progress, index }: { progress: MotionValue<number>; index: number }) {
  const fill = useTransform(progress, (p) => Math.min(1, Math.max(0, p * STEP_COUNT - index)));
  return (
    <motion.span
      aria-hidden
      className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-[image:var(--accent-gradient)]"
      style={{ scaleX: fill }}
    />
  );
}
