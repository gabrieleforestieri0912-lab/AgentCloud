"use client";

/**
 * Sezione "integrazioni" — un pannello unico, pinnato mentre si scorre.
 *
 * Il pannello presenta i benefici a sinistra e il muro delle app a destra.
 * Lo scroll illumina le barre e mette in evidenza i loghi collegati a ogni
 * beneficio.
 *
 * Il pannello è a tema chiaro su ogni tema della pagina; i token sono in
 * `globals.css`, classe `integrations-panel`.
 *
 * La meccanica di scroll è quella di "come funziona": il track è alto
 * `punti × 70vh` e il pannello è `sticky`, così resta fermo mentre i punti
 * si susseguono.
 */
import Image from "next/image";
import { LockKeyhole } from "lucide-react";
import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { reveal } from "@/lib/motion";
import BrandLogo from "./BrandLogo";
import { useLanguage } from "./LanguageProvider";
import { INTEGRATIONS as REGISTRY, type Integration } from "@/lib/integrations";

/** Griglia 5×5: 25 tile, il centro (indice 12) è AgentCloud. */
const GRID_TILES = 25;
const CENTER_INDEX = 12;

/**
 * A ogni passo accendiamo un gruppo di loghi: sono gli strumenti che
 * raccontano quel passo. L'ordine è fisso, così mentre il passo cambia la
 * luce si sposta lungo il muro.
 */
const STEP_BRANDS: string[][] = [
  ["shopify", "woocommerce", "prestashop"],
  ["paypal", "shopify", "woocommerce"],
  [
    "gmail",
    "mailchimp",
    "microsoftoutlook",
    "instagram",
    "facebook",
    "tiktok",
    "linkedin",
    "youtube",
    "slack",
  ],
  ["whatsapp", "telegram", "discord"],
  [
    "notion",
    "googlesheets",
    "googlecalendar",
    "asana",
    "clickup",
    "googledocs",
    "googleforms",
    "hubspot",
    "trello",
    "airtable",
  ],
  [
    "googledrive",
    "github",
    "googleanalytics",
    "microsoftword",
    "microsoftexcel",
    "microsoftpowerpoint",
    "microsoftonenote",
  ],
];

export default function IntegrationsSection() {
  const { dict } = useLanguage();
  const ig = dict.integrations;
  const total = 6;
  const points = ig.points.slice(0, total);
  const reduceMotion = useReducedMotion();
  const stateTransition = {
    duration: reduceMotion ? 0 : 0.22,
    ease: [0.16, 1, 0.3, 1] as const,
  };

  const live = REGISTRY.filter((i) => i.available);
  // Alcuni marchi compaiono in più categorie: sul muro ogni marchio conta
  // una volta sola.

  // Raggruppa i loghi per messaggio. Un'integrazione può partecipare a più
  // punti, ma nella griglia compare una sola volta.
  const byBrand = new Map(live.map((i) => [i.brand, i]));
  const grouped: Integration[][] = STEP_BRANDS.map((brands) =>
    brands
      .map((brand) => byBrand.get(brand))
      .filter((i): i is Integration => Boolean(i)),
  );
  const usedBrands = new Set(STEP_BRANDS.flat());
  const extra = live.filter((i) => !usedBrands.has(i.brand));
  if (extra.length > 0) {
    grouped[grouped.length - 1] = [...grouped[grouped.length - 1], ...extra];
  }
  // Tutte le integrazioni disponibili occupano le tessere; quelle non ancora
  // attive non vengono conteggiate né mostrate come un numero anonimo.
  const wall = [
    ...new Map(
      grouped.flat().map((integration) => [integration.brand, integration]),
    ).values(),
  ].slice(0, GRID_TILES - 1);

  const stepOfBrand = new Map<string, Set<number>>();
  STEP_BRANDS.forEach((brands, step) => {
    brands.forEach((brand) => {
      const steps = stepOfBrand.get(brand) ?? new Set<number>();
      steps.add(step);
      stepOfBrand.set(brand, steps);
    });
  });
  extra.forEach((integration) => {
    const steps = stepOfBrand.get(integration.brand) ?? new Set<number>();
    steps.add(total - 1);
    stepOfBrand.set(integration.brand, steps);
  });

  // Le 25 caselle del muro: il centro è AgentCloud, le altre mostrano le app
  // disponibili.
  type WallSlot =
    | { kind: "hub" }
    | { kind: "logo"; integration: Integration }
    | { kind: "security" }
    | { kind: "empty" };
  const slots: WallSlot[] = [];
  let logoCursor = 0;
  let securityPlaced = false;
  for (let idx = 0; idx < GRID_TILES; idx++) {
    if (idx === CENTER_INDEX) {
      slots.push({ kind: "hub" });
      continue;
    }
    const integration = wall[logoCursor];
    if (integration) {
      slots.push({ kind: "logo", integration });
      logoCursor++;
    } else if (!securityPlaced) {
      slots.push({ kind: "security" });
      securityPlaced = true;
    } else {
      slots.push({ kind: "empty" });
    }
  }

  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const [active, setActive] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(total - 1, Math.max(0, Math.floor(value * total)));
    setActive((prev) => (prev === next ? prev : next));
  });

  return (
    <section id="integrations" className="relative isolate">
      {/* Track: la sua altezza è la corsa dello scroll; il pannello dentro è
     `sticky`, quindi resta fermo mentre i punti si accendono. */}
      <div
        ref={trackRef}
        className="integrations-track relative"
        style={{ height: `calc(${total} * 70vh)` }}
      >
        <div className="integrations-sticky sticky top-0 flex h-dvh items-center overflow-hidden pb-4 pt-18 sm:pb-6 lg:pb-8">
          <div className="mx-auto w-full max-w-294 px-4 sm:px-6 lg:px-8">
            {/* Pannello a tema chiaro: padding e titolo si compattano con l'altezza
     dello schermo (clamp su vh) così il pannello pinnato rientra nella
     view anche sui laptop. */}
            <div className="integrations-panel relative isolate overflow-hidden rounded-4xl border p-4 shadow-[0_24px_60px_-40px_rgba(0,0,0,0.55)] sm:p-9 lg:p-[clamp(1.5rem,3.5vh,3.5rem)]">
              <div className="relative grid items-center gap-5 sm:gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-[clamp(1.5rem,4vh,3.5rem)]">
                {/* Colonna di sinistra: il titolo e i punti. */}
                <div>
                  <motion.div {...reveal(16, 0.5)}>
                    <h2 className="text-[26px] font-bold leading-tight tracking-tight sm:text-4xl lg:text-[clamp(26px,4.5vh,42px)] lg:leading-[1.1]">
                      {ig.titleA}
                      <br />
                      {ig.titleB}
                    </h2>
                    {ig.subtitle && (
                      <p
                        className="mt-3 max-w-lg text-caption leading-6 sm:mt-4 sm:text-base sm:leading-7 max-[380px]:hidden"
                        style={{ color: "var(--integ-muted)" }}
                      >
                        {ig.subtitle}
                      </p>
                    )}
                  </motion.div>

                  {/* I punti si attivano con lo scroll; la descrizione appare solo su quello attivo. */}
                  <ol className="mt-5 space-y-3 sm:mt-6 sm:space-y-3 lg:mt-6 lg:space-y-3">
                    {points.map((point, idx) => {
                      const isActive = idx === active;
                      return (
                        <motion.li
                          key={point.title}
                          layout="position"
                          transition={{ layout: stateTransition }}
                          aria-current={isActive ? "step" : undefined}
                        >
                          <div className="flex items-baseline gap-3">
                            <motion.h3
                              className="text-[15px] font-bold tracking-tight sm:text-lg"
                              animate={{
                                opacity: isActive ? 1 : 0.7,
                                x: isActive || reduceMotion ? 0 : -2,
                              }}
                              transition={stateTransition}
                              style={{ color: "var(--integ-ink)" }}
                            >
                              {point.title}
                            </motion.h3>
                          </div>

                          <div className="mt-1.5 sm:mt-2">
                            <AnimatePresence mode="wait" initial={false}>
                              {isActive && point.desc && (
                                <motion.p
                                  key={point.title}
                                  initial={{
                                    opacity: 0,
                                    y: reduceMotion ? 0 : 5,
                                  }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{
                                    opacity: 0,
                                    y: reduceMotion ? 0 : -3,
                                  }}
                                  transition={stateTransition}
                                  className="line-clamp-2 text-xs leading-5 sm:text-sm sm:leading-5"
                                  style={{ color: "var(--integ-muted)" }}
                                >
                                  {point.desc}
                                </motion.p>
                              )}
                            </AnimatePresence>
                          </div>
                          <StepProgress
                            index={idx}
                            total={total}
                            progress={scrollYProgress}
                          />
                        </motion.li>
                      );
                    })}
                  </ol>
                </div>

                {/* Colonna di destra: le app del punto attivo hanno una superficie chiara
   e un bordo netto, mentre i loghi mantengono i loro colori originali. */}
                <div>
                  <ul
                    aria-label={ig.liveHeading}
                    className="mx-auto grid w-full max-w-59 grid-cols-5 gap-1.5 rounded-3xl border p-2.5 sm:max-w-[320px] sm:gap-2.5 sm:p-4 md:max-w-85 lg:max-w-[min(500px,52vh)]"
                    style={{
                      backgroundColor: "var(--integ-wall-bg)",
                      borderColor: "var(--integ-line)",
                    }}
                  >
                    {slots.map((slot, idx) => {
                      if (slot.kind === "hub") {
                        return (
                          <li key="center" className="min-h-0 min-w-0">
                            <span
                              title="AgentCloud"
                              className="flex aspect-square h-full w-full items-center justify-center rounded-xl border border-sky-200/50 bg-linear-to-br from-sky-300 to-blue-400 shadow-[0_12px_30px_-16px_rgba(80,150,255,0.9)] sm:rounded-2xl"
                            >
                              <Image
                                src="/agentcloud-transparent.png"
                                alt=""
                                width={34}
                                height={34}
                                className="h-[54%] w-[54%] object-contain brightness-0 invert"
                              />
                            </span>
                          </li>
                        );
                      }
                      if (slot.kind === "empty") {
                        return <li key={`empty-${idx}`} aria-hidden="true" />;
                      }
                      if (slot.kind === "security") {
                        const lit = active === total - 1;
                        return (
                          <li key="security" className="min-h-0 min-w-0">
                            <span
                              title={points[total - 1]?.title}
                              className={`flex aspect-square h-full w-full items-center justify-center rounded-xl border transition-all duration-500 sm:rounded-2xl ${
                                lit ? "scale-[1.03]" : "opacity-70"
                              }`}
                              style={{
                                backgroundColor: lit
                                  ? "var(--integ-tile-lit-bg)"
                                  : "var(--integ-tile-bg)",
                                borderColor: lit
                                  ? "var(--integ-tile-lit-border)"
                                  : "var(--integ-tile-border)",
                                boxShadow: lit
                                  ? "var(--integ-tile-lit-shadow)"
                                  : undefined,
                              }}
                            >
                              <LockKeyhole
                                size={26}
                                aria-hidden="true"
                                className="max-h-[54%] max-w-[54%] text-(--integ-muted)"
                              />
                            </span>
                          </li>
                        );
                      }
                      const integration = slot.integration;
                      const steps = stepOfBrand.get(integration.brand);
                      const lit = steps?.has(active) ?? false;
                      return (
                        <li key={integration.brand} className="min-h-0 min-w-0">
                          <span
                            title={integration.name}
                            className={`flex aspect-square h-full w-full items-center justify-center rounded-xl border p-px transition-all duration-500 sm:rounded-2xl ${
                              lit ? "scale-[1.03]" : "opacity-70"
                            }`}
                            style={{
                              backgroundColor: lit
                                ? "var(--integ-tile-lit-bg)"
                                : "var(--integ-tile-bg)",
                              borderColor: lit
                                ? "var(--integ-tile-lit-border)"
                                : "var(--integ-tile-border)",
                              boxShadow: lit
                                ? "var(--integ-tile-lit-shadow)"
                                : undefined,
                            }}
                          >
                            <span
                              className="flex h-full w-full items-center justify-center rounded-[inherit]"
                              style={{
                                backgroundColor: lit
                                  ? "var(--integ-tile-lit-inner)"
                                  : "transparent",
                              }}
                            >
                              <BrandLogo
                                slug={integration.brand}
                                size={26}
                                className="max-h-[54%] max-w-[54%] transition-transform duration-300"
                              />
                            </span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Linea del punto: si riempie da sinistra mentre lo scroll attraversa il punto. */
function StepProgress({
  index,
  total,
  progress,
}: {
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const scaleX = useTransform(progress, (value) =>
    Math.min(1, Math.max(0, value * total - index)),
  );
  return (
    <div
      aria-hidden
      className="mt-3 h-0.5 w-full overflow-hidden rounded-full"
      style={{ backgroundColor: "var(--integ-line)" }}
    >
      <motion.div
        className="h-full w-full origin-left rounded-full bg-linear-to-r from-[#78b4ff] via-[#a18cff] to-[#e295ff]"
        style={{ scaleX }}
      />
    </div>
  );
}
