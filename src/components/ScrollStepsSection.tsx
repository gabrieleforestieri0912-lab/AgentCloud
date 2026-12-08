"use client";

/**
 * Sezione scura "a scorrimento bloccato" prima dei prezzi.
 *
 * Come funziona: il contenitore esterno è alto più schermi; dentro, il
 * pannello resta fermo (`sticky`) mentre l'utente scorre. L'avanzamento dello
 * scroll nel contenitore (0 → 1) si divide in cinque tratti uguali: ogni
 * tratto è un passo, e la barra sotto il passo si riempie con lo scroll.
 * Il passo attivo si espande e mostra la descrizione; a destra la griglia di
 * app accende le integrazioni che quel passo usa, con il logo AgentCloud al
 * centro.
 *
 * Sotto `md` la griglia è nascosta: il pannello deve stare in un'altezza di
 * schermo anche sui telefoni, o l'effetto bloccato taglierebbe il contenuto.
 */
import Image from "next/image";
import { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import BrandLogo from "./BrandLogo";
import { useLanguage } from "./LanguageProvider";
import { scrollStepsCopy } from "@/lib/i18n/scroll-steps";
import { t } from "@/lib/i18n/interpolate";

const STEP_COUNT = 5;

/**
 * Le 24 app della griglia 5×5 (il centro, indice 12, è il logo AgentCloud).
 * Tutti gli slug esistono in `BRANDS` o hanno il logo multicolore.
 */
const GRID_SLUGS = [
  "gmail", "shopify", "slack", "googledrive", "stripe",
  "hubspot", "instagram", "notion", "whatsapp", "mailchimp",
  "googlesheets", "calendly", /* logo */ "microsoftoutlook", "tiktok",
  "airtable", "googledocs", "canva", "trello", "linkedin",
  "googlecalendar", "facebook", "dropbox", "youtube", "x",
] as const;

/** Le app che si accendono a ogni passo (in ordine con i testi). */
const STEP_APPS: ReadonlyArray<ReadonlySet<string>> = [
  new Set(["shopify", "gmail", "slack", "googledrive", "stripe", "whatsapp"]),
  new Set(["hubspot", "mailchimp", "instagram", "tiktok", "calendly", "canva", "facebook"]),
  new Set(["notion", "googledocs", "googledrive", "dropbox", "airtable", "googlesheets"]),
  new Set(["gmail", "whatsapp", "slack", "microsoftoutlook", "googlecalendar", "instagram", "x"]),
  new Set(["googlesheets", "stripe", "hubspot", "airtable", "trello", "linkedin", "youtube"]),
];

export default function ScrollStepsSection() {
  const { locale } = useLanguage();
  const copy = scrollStepsCopy(locale);
  const targetRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const next = Math.min(STEP_COUNT - 1, Math.max(0, Math.floor(p * STEP_COUNT)));
    setActive((prev) => (prev === next ? prev : next));
  });

  const lit = STEP_APPS[active];

  return (
    <section id="how-agentcloud-works" aria-labelledby="scroll-steps-title" className="relative">
      {/* Alto più schermi: è lo "spazio di scroll" che fa avanzare i passi. */}
      <div ref={targetRef} className="relative h-[420vh] md:h-[500vh]">
        <div className="sticky top-0 flex h-dvh items-center px-3 pb-3 pt-[4.75rem] sm:px-6 sm:pb-5 sm:pt-[5.25rem]">
          <div className="relative mx-auto flex h-full max-h-[52rem] w-full max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] items-center overflow-hidden rounded-[2rem] bg-[#070b14] text-[#fff] shadow-[0_30px_80px_-20px_rgba(7,11,20,0.55)] ring-1 ring-[rgba(255,255,255,0.08)]">
            {/* Bagliori di fondo, nei toni del brand. */}
            <div
              aria-hidden
              className="pointer-events-none absolute -right-32 top-1/2 h-[36rem] w-[36rem] -translate-y-1/2 rounded-full bg-[rgba(46,155,247,0.25)] blur-[120px]"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -left-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-[rgba(99,102,241,0.12)] blur-[110px]"
            />

            <div className="relative grid w-full grid-cols-1 items-center gap-10 px-5 py-6 sm:px-10 sm:py-8 md:grid-cols-2 lg:gap-16 lg:px-16">
              {/* Colonna sinistra: titolo e passi. */}
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#5cb8ff]">
                  {copy.eyebrow}
                </p>
                <h2
                  id="scroll-steps-title"
                  className="mt-2 text-[1.65rem] font-bold leading-tight tracking-tight text-[#fff] sm:mt-3 sm:text-4xl lg:text-5xl"
                >
                  {copy.title}
                </h2>
                <p className="mt-3 max-w-xl text-[13px] leading-relaxed sm:mt-4 text-[rgba(255,255,255,0.6)] sm:text-base">
                  {copy.subtitle}
                </p>

                <ol className="mt-5 space-y-3 sm:mt-10 sm:space-y-5">
                  {copy.steps.map((step, i) => {
                    const isActive = i === active;
                    return (
                      <li key={step.title} aria-current={isActive ? "step" : undefined}>
                        <div className="flex items-baseline gap-3">
                          <span
                            className={`text-xs font-semibold tabular-nums transition-colors duration-300 ${
                              isActive ? "text-[#5cb8ff]" : "text-[rgba(255,255,255,0.3)]"
                            }`}
                          >
                            0{i + 1}
                          </span>
                          <h3
                            className={`text-[15px] font-semibold transition-colors duration-300 sm:text-lg ${
                              isActive ? "text-[#fff]" : "text-[rgba(255,255,255,0.4)]"
                            }`}
                          >
                            {step.title}
                          </h3>
                        </div>
                        <div
                          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
                            isActive ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                          }`}
                        >
                          <p className="overflow-hidden pl-7 text-[13px] leading-relaxed sm:text-sm text-[rgba(255,255,255,0.65)]">
                            <span className="block pt-2">{step.desc}</span>
                          </p>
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

              {/* Colonna destra: griglia di app con il logo al centro. */}
              <div aria-hidden className="hidden justify-center md:flex">
                <div className="relative rounded-[1.75rem] border border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.04)] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-sm sm:p-5 lg:p-6">
                  <div className="grid grid-cols-5 gap-2.5 sm:gap-3 lg:gap-4">
                    {Array.from({ length: 25 }, (_, cell) => {
                      if (cell === 12) return <CenterLogo key="logo" />;
                      const slug = GRID_SLUGS[cell < 12 ? cell : cell - 1];
                      const on = lit.has(slug);
                      return (
                        <div
                          key={slug}
                          className={`flex aspect-square w-11 items-center justify-center rounded-2xl transition-all duration-500 sm:w-12 lg:w-16 ${
                            on
                              ? "scale-100 bg-[#fff] opacity-100 shadow-[0_0_24px_rgba(46,155,247,0.45)]"
                              : "scale-[0.92] bg-[#fff] opacity-25"
                          } ${reduceMotion ? "!transition-none" : ""}`}
                        >
                          <BrandLogo slug={slug} size={26} className="h-6 w-6 lg:h-8 lg:w-8" />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Barra di avanzamento di un passo: si riempie nel suo quinto di scroll. */
function StepBar({ progress, index }: { progress: MotionValue<number>; index: number }) {
  const fill = useTransform(progress, (p) =>
    Math.min(1, Math.max(0, p * STEP_COUNT - index)),
  );
  return (
    <div className="mt-2 h-[3px] w-full sm:mt-3 overflow-hidden rounded-full bg-[rgba(255,255,255,0.1)]">
      <motion.div
        className="h-full origin-left rounded-full bg-gradient-to-r from-[#2e9bf7] to-[#8accff]"
        style={{ scaleX: fill }}
      />
    </div>
  );
}

/** Tessera centrale: il logo AgentCloud con un alone luminoso. */
function CenterLogo() {
  return (
    <div className="relative flex aspect-square w-11 items-center justify-center sm:w-12 lg:w-16">
      <div className="absolute -inset-4 rounded-3xl bg-[rgba(46,155,247,0.45)] blur-2xl" />
      <div className="relative flex h-full w-full scale-110 items-center justify-center rounded-2xl bg-[#0b1322] shadow-[0_0_40px_rgba(46,155,247,0.65)] ring-1 ring-[rgba(92,184,255,0.6)]">
        <Image
          src="/agentcloud-transparent.png"
          alt=""
          width={96}
          height={96}
          className="h-8 w-8 object-contain lg:h-11 lg:w-11"
        />
      </div>
    </div>
  );
}
