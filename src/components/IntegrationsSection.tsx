"use client";

/**
 * Sezione "integrazioni" — un pannello unico, pinnato mentre si scorre.
 *
 * Il pannello contiene tutto: a sinistra il titolo, la descrizione e i punti
 * con la linea che si illumina man mano che il passo cambia; a destra
 * il muro delle app, dove i loghi del gruppo del passo attivo sono accesi e
 * gli altri restano in penombra.
 *
 * Il pannello si inverte col tema: nero quasi scuro in tema chiaro, carta
 * chiara in tema scuro (i token sono in `globals.css`, classe
 * `integrations-panel`).
 *
 * La meccanica di scroll è quella di "come funziona": il track è alto
 * `punti × 70vh` e il pannello è `sticky`, così resta fermo mentre i punti
 * si susseguono.
 */
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import {
 motion,
 useMotionValueEvent,
 useScroll,
 useTransform,
 type MotionValue,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { reveal } from "@/lib/motion";
import BrandLogo from "./BrandLogo";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/dictionaries";
import { INTEGRATIONS as REGISTRY, type Integration } from "@/lib/integrations";
import { NodeConstellation } from "@/components/decor";

/** Griglia 5×5: 25 tile, il centro (indice 12) è AgentCloud. */
const GRID_TILES = 25;
const CENTER_INDEX = 12;

/**
 * A ogni passo accendiamo un gruppo di loghi: sono gli strumenti che
 * raccontano quel passo. L'ordine è fisso, così mentre il passo cambia la
 * luce si sposta lungo il muro.
 */
const STEP_BRANDS: string[][] = [
 [
  "shopify",
  "gmail",
  "microsoftoutlook",
  "googlecalendar",
  "slack",
  "hubspot",
  "mailchimp",
 ],
 [
  "notion",
  "googlesheets",
  "asana",
  "clickup",
  "googledocs",
  "googleforms",
  "microsoftword",
  "microsoftexcel",
 ],
 [
  "microsoftpowerpoint",
  "microsoftonenote",
  "googleanalytics",
  "trello",
  "airtable",
  "github",
  "googledrive",
 ],
];

export default function IntegrationsSection() {
 const { dict } = useLanguage();
 const ig = dict.integrations;
 const points = ig.points;
 const total = points.length;

 // Marchi il cui glifo e' un wordmark: a 26 px non si leggono, quindi non
 // entrano nel muro (restano nel catalogo delle integrazioni).
 const EXCLUDED_BRANDS = new Set(["woocommerce"]);
 const availableCount = REGISTRY.filter((i) => i.available).length;
 const live = REGISTRY.filter((i) => i.available && !EXCLUDED_BRANDS.has(i.brand));
 // Alcuni marchi compaiono in due categorie: sul muro ogni marchio conta
 // una volta sola.
 const uniqueLive: Integration[] = [];
 const seenBrand = new Set<string>();
 for (const integration of live) {
  if (seenBrand.has(integration.brand)) continue;
  seenBrand.add(integration.brand);
  uniqueLive.push(integration);
 }
 const comingCount = REGISTRY.filter((i) => !i.available).length;

 // Un solo elenco di loghi, raggruppato per passo: il muro si accende a
 // gruppi mentre lo scroll cambia punto.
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
 // Se ci sono marchi in più del previsto, l'ultimo slot utile mostra "+N":
 // gli altri arrivano dopo, non spariscono.
 const wall = grouped.flat().slice(0, GRID_TILES - 1);
 const extraCount = comingCount;

 const stepOfBrand = new Map<string, number>();
 wall.forEach((integration) => {
  const idx = grouped.findIndex((group) => group.includes(integration));
  if (idx >= 0) stepOfBrand.set(integration.brand, idx);
 });

 // Le 25 caselle del muro: il centro è AgentCloud, gli altri slot prendono i
 // loghi e l'ultimo libero mostra quante integrazioni arrivano dopo.
 type WallSlot =
  | { kind: "hub" }
  | { kind: "logo"; integration: Integration }
  | { kind: "more" }
  | { kind: "empty" };
 const slots: WallSlot[] = [];
 let logoCursor = 0;
 let morePlaced = false;
 for (let idx = 0; idx < GRID_TILES; idx++) {
  if (idx === CENTER_INDEX) {
   slots.push({ kind: "hub" });
   continue;
  }
  const integration = wall[logoCursor];
  if (integration) {
   slots.push({ kind: "logo", integration });
   logoCursor++;
  } else if (!morePlaced && extraCount > 0) {
   slots.push({ kind: "more" });
   morePlaced = true;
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
  <div className="integrations-sticky sticky top-0 flex h-dvh items-center overflow-hidden pb-4 pt-[72px] sm:pb-6 sm:pt-20 lg:py-20">
  <div className="mx-auto w-full max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-4 sm:px-6 lg:px-8">
 {/* Pannello: la superficie si inverte col tema (nera in chiaro, chiara in
     scuro) così il blocco si stacca sempre dalla pagina. */}
 <div className="integrations-panel relative isolate overflow-hidden rounded-[32px] border border-black/10 p-4 shadow-[0_24px_60px_-40px_rgba(1,20,40,0.55)] sm:p-9 lg:p-14 dark:border-line">
 <NodeConstellation className="-z-10 inset-x-0 top-0 h-[260px] w-full opacity-70" />

 <div className="relative grid items-center gap-5 sm:gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14">
 {/* Colonna di sinistra: il titolo e i punti. */}
 <div>
 <motion.div {...reveal(16, 0.5)}>
 <h2 className="text-[26px] font-bold leading-tight tracking-tight sm:text-4xl lg:text-[42px] lg:leading-[1.1]">
 {ig.titleA}
 <br />
 {ig.titleB}
 </h2>
 <p
  className="mt-3 max-w-lg text-[13px] leading-6 sm:mt-4 sm:text-base sm:leading-7 max-[380px]:hidden"
  style={{ color: "var(--integ-muted)" }}
 >
 {ig.subtitle}
 </p>
 </motion.div>

 {/* I punti si attivano con lo scroll; la descrizione appare solo su quello attivo. */}
 <ol className="mt-5 space-y-3 sm:mt-8 sm:space-y-4 lg:space-y-5">
 {points.map((point, idx) => {
  const isActive = idx === active;
  return (
  <li key={point.title} aria-current={isActive ? "step" : undefined}>
  <div className="flex items-baseline gap-3">
  <span
  className={`text-[11px] font-semibold tabular-nums transition-colors ${
  isActive ? "text-brand-400" : ""
  }`}
  style={!isActive ? { color: "var(--integ-muted)", opacity: 0.7 } : undefined}
  >
  {String(idx + 1).padStart(2, "0")}
  </span>
  <h3
  className={`text-[15px] font-bold tracking-tight transition-opacity sm:text-lg ${
  isActive ? "opacity-100" : "opacity-70"
  }`}
  style={{ color: "var(--integ-ink)" }}
  >
  {point.title}
  </h3>
  </div>

  <StepProgress
  index={idx}
  total={total}
  progress={scrollYProgress}
  />

  <div className="mt-1.5 min-h-10 sm:mt-2">
  {isActive && (
  <p
  className="line-clamp-2 text-xs leading-5 sm:text-sm sm:leading-5"
  style={{ color: "var(--integ-muted)" }}
  >
  {point.desc}
  </p>
  )}
  </div>
  </li>
  );
 })}
 </ol>

 <div className="mt-5 sm:mt-10">
 <Link
  href="/integrations"
  className="o3d-button inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-brand-400 sm:px-7 sm:py-3.5"
 >
  {ig.cta}
  <ArrowRight size={16} />
 </Link>
 </div>
 </div>

 {/* Colonna di destra: il muro delle app. I loghi del passo attivo sono
     accesi, gli altri restano in penombra. */}
 <div>
 <ul
  aria-label={ig.liveHeading}
  className="mx-auto grid w-full max-w-[236px] grid-cols-5 gap-1.5 rounded-3xl border p-2.5 sm:max-w-[320px] sm:gap-2.5 sm:p-4 md:max-w-[340px] lg:max-w-none"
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
  className="flex aspect-square h-full w-full items-center justify-center rounded-xl border border-brand-500/40 bg-brand-500/15 sm:rounded-2xl"
  >
  <Image
  src="/agentcloud-transparent.png"
  alt=""
  width={34}
  height={34}
  className="h-[54%] w-[54%] object-contain"
  />
  </span>
  </li>
  );
  }
  if (slot.kind === "empty") {
  return <li key={`empty-${idx}`} aria-hidden="true" />;
  }
  if (slot.kind === "more") {
  return (
  <li key="more" className="min-h-0 min-w-0">
  <span
  className="flex aspect-square h-full w-full items-center justify-center rounded-xl border border-dashed text-[11px] font-bold transition-all duration-500 sm:rounded-2xl sm:text-xs"
  style={{ color: "var(--integ-muted)", opacity: 0.6 }}
  >
  +{extraCount}
  </span>
  </li>
  );
  }
  const integration = slot.integration;
  const step = stepOfBrand.get(integration.brand) ?? -1;
  const lit = step === active;
  return (
  <li key={integration.brand} className="min-h-0 min-w-0">
  <span
  title={integration.name}
  className={`flex aspect-square h-full w-full items-center justify-center rounded-xl border transition-all duration-500 sm:rounded-2xl ${
  lit
  ? "border-brand-500/45 shadow-[0_10px_24px_-14px_rgba(3,139,254,0.85)]"
  : "opacity-45"
  }`}
  style={{
  backgroundColor: "var(--integ-tile-bg)",
  borderColor: lit ? undefined : "var(--integ-tile-border)",
  }}
  >
  <BrandLogo
  slug={integration.brand}
  size={26}
  className="max-h-[54%] max-w-[54%] transition-opacity duration-500"
  />
  </span>
  </li>
  );
 })}
 </ul>

 <p
  className="mt-4 hidden text-center text-xs font-semibold sm:block sm:text-sm"
  style={{ color: "var(--integ-muted)" }}
 >
  {t(ig.summary, { live: availableCount })}
  </p>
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
  className="mt-3 h-px w-full overflow-hidden"
  style={{ backgroundColor: "var(--integ-line)" }}
 >
  <motion.div
  className="h-full w-full origin-left bg-brand-500"
  style={{ scaleX }}
  />
 </div>
 );
}
