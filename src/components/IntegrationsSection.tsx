"use client";

/**
 * Sezione "integrazioni" della landing: colonna sinistra con i vantaggi in
 * forma di lista che si avanza da sola (ogni voce si apre con la sua
 * descrizione e la riga sotto si riempie di gradiente mentre è attiva),
 * colonna destra con la griglia 5×5 dei loghi collegabili e il tile centrale
 * AgentCloud in luce.
 *
 * Perché così: la lista racconta lo scopo voce per voce (store, Google,
 * azioni con approvazione...), la griglia risponde alla domanda "con cosa?"
 * in un solo sguardo. I loghi sono solo quelli live — l'assenza di segni
 * dice già che funzionano; il resto resta su /integrations (tile "+N").
 *
 * Tema chiaro: le utility usate (bg-neutral-900, border-white/10, text-white,
 * from-brand-500…) sono mappate in globals.css per `html.light`, quindi la
 * sezione cambia pelle senza regole specifiche. Il mosaico di codice in fondo
 * è bianco al 5%: in chiaro si perde sul fondo carta (scelta desiderata, è
 * un dettaglio da tema scuro).
 */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { reveal } from "@/lib/motion";
import { Sparkles } from "lucide-react";
import BrandLogo from "./BrandLogo";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/dictionaries";
import { INTEGRATIONS as REGISTRY } from "@/lib/integrations";

/** Griglia 5×5:25 tile, il centro (indice 12) è AgentCloud. */
const GRID_TILES = 25;
const CENTER_INDEX = 12;
/** Millisecondi per voce prima del passaggio automatico. */
const STEP_MS = 5000;

/** Mosaico di codice in fondo alla sezione: testo deterministico per evitare
 *  mismatch di hydration. È solo texture, niente da tradurre. */
const CODE_LINES = [
  "shopify.orders.sync()   →  cart.recover()      ✓  ok",
  "gmail.draft()           →  approval.ask()      ?  pending",
  "calendar.slot()         →  booking.create()    ✓  ok",
  "slack.notify(team)      →  notion.page()       ✓  ok",
  "sheets.append(row)      →  analytics.track()   ✓  ok",
  "outlook.send()          →  approval.ask()      ?  pending",
];

export default function IntegrationsSection() {
  const { dict } = useLanguage();
  const ig = dict.integrations;
  const points = ig.points;

  const reduce = Boolean(useReducedMotion());
  const [active, setActive] = useState(0);

  // Avanzamento automatico voce per voce, disattivato se l'utente preferisce
  // meno movimento: in quel caso resta il click manuale.
  useEffect(() => {
    if (reduce || points.length < 2) return;
    const id = window.setTimeout(() => {
      setActive((a) => (a + 1) % points.length);
    }, STEP_MS);
    return () => window.clearTimeout(id);
  }, [active, reduce, points.length]);

  // Loghi live, deduplicati per brand (alcuni marchi compaiono due volte
  // in catalogo) e limitati ai 24 slot intorno al centro.
  const seen = new Set<string>();
  const live = REGISTRY.filter((i) => {
    if (!i.available || seen.has(i.brand)) return false;
    seen.add(i.brand);
    return true;
  });
  const coming = REGISTRY.filter((i) => !i.available);
  const maxLogos = GRID_TILES - 1;
  const logos = live.slice(0, maxLogos);
  const showMore = live.length < maxLogos;

  // Costruzione cella per cella: il centro (indice 12) è sempre AgentCloud,
  // gli altri slot si riempiono di loghi live, l'ultimo diventa "+N" se ci
  // sono marchi ancora da esplorare.
  const cells: ReactNode[] = [];
  let logoCursor = 0;
  for (let i = 0; i < GRID_TILES; i++) {
    if (i === CENTER_INDEX) {
      cells.push(
        <li
          key="center"
          className="flex items-center justify-center"
        >
          <span
            title="AgentCloud"
            className="flex aspect-square w-full items-center justify-center rounded-xl border border-brand-500/40 bg-brand-500/15 shadow-[0_0_28px_rgba(3,139,254,0.40)] sm:rounded-2xl"
          >
            <Image
              src="/agentcloud-transparent.png"
              alt="AgentCloud"
              width={34}
              height={34}
              className="h-[52%] w-[52%] object-contain"
            />
          </span>
        </li>,
      );
      continue;
    }
    const int = logos[logoCursor];
    if (int) {
      cells.push(
        <li
          key={int.brand}
          className="flex items-center justify-center"
        >
          <span
            title={int.name}
            className="flex aspect-square w-full items-center justify-center rounded-xl border border-white/10 bg-neutral-900 transition-colors hover:border-white/25 sm:rounded-2xl"
          >
            <BrandLogo
              slug={int.brand}
              size={26}
              className="max-h-[52%] max-w-[52%]"
            />
          </span>
        </li>,
      );
      logoCursor++;
    } else if (showMore) {
      cells.push(
        <li
          key="more"
          className="flex items-center justify-center"
        >
          <Link
            href="/integrations"
            title={t(ig.comingShort, { count: coming.length })}
            className="flex aspect-square w-full items-center justify-center rounded-xl border border-dashed border-brand-500/40 bg-brand-500/10 text-xs font-black text-brand-400 transition-colors hover:bg-brand-500/20 sm:rounded-2xl sm:text-sm"
          >
            +{coming.length}
          </Link>
        </li>,
      );
    } else {
      cells.push(
        <li
          key={`empty-${i}`}
          aria-hidden="true"
          className="aspect-square"
        />,
      );
    }
  }

  return (
    <section id="integrazioni" className="relative py-16 sm:py-20">
      {/* Texture di codice in fondo: dettaglio da tema scuro, in chiaro si perde. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 overflow-hidden select-none [-webkit-mask-image:linear-gradient(to_top,black,transparent)] [mask-image:linear-gradient(to_top,black,transparent)]"
      >
        <div className="font-mono text-[10px] leading-4 text-white/[0.05] sm:text-xs">
          {CODE_LINES.map((line) => (
            <div key={line} className="whitespace-pre">
              {line}
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Colonna sinistra: titolo + lista a progresso + CTA */}
          <motion.div {...reveal(20, 0.6)}>
            <div className="mb-4 flex items-center gap-2">
              <Sparkles size={13} className="text-brand-400" />
              <span className="text-xs font-bold uppercase tracking-[0.08em] text-brand-400">
                {ig.badge}
              </span>
            </div>
            <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {ig.titleA}
              <br />
              <span className="bg-linear-to-r from-brand-500 to-pink-500 bg-clip-text text-transparent">
                {ig.titleB}
              </span>
            </h2>

            {/* Lista a progresso: ogni voce si apre con la sua descrizione e la
                riga sotto si riempie di gradiente mentre è attiva; le voci già
                passate restano piene, quelle future solo traccia. */}
            <ol className="mt-8">
              {points.map((p, idx) => {
                const isActive = idx === active;
                const passed = idx < active;
                return (
                  <li key={p.title}>
                    <button
                      type="button"
                      onClick={() => setActive(idx)}
                      aria-current={isActive ? "step" : undefined}
                      className="w-full rounded-lg py-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                    >
                      <span
                        className={`block text-base font-bold transition-colors sm:text-lg ${
                          isActive
                            ? "text-white"
                            : "text-neutral-400 hover:text-white group-hover:text-white"
                        }`}
                      >
                        {p.title}
                      </span>
                      <AnimatePresence initial={false}>
                        {isActive && (
                          <motion.span
                            key="desc"
                            className="block overflow-hidden text-sm font-medium leading-6 text-neutral-400"
                            initial={reduce ? false : { height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
                            transition={{ duration: reduce ? 0 : 0.35 }}
                          >
                            <span className="block pt-1.5">{p.desc}</span>
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </button>
                    <div className="relative h-px w-full overflow-hidden rounded-full bg-white/10">
                      {(passed || isActive) && (
                        <motion.span
                          key={`${active}-${idx}`}
                          className="absolute inset-0 origin-left bg-linear-to-r from-brand-500 to-purple-500"
                          initial={isActive && !reduce ? { scaleX: 0 } : { scaleX: 1 }}
                          animate={{ scaleX: 1 }}
                          transition={
                            isActive && !reduce
                              ? { duration: STEP_MS / 1000, ease: "linear" }
                              : { duration: 0 }
                          }
                        />
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            <Link
              href="/integrations"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-500 px-8 py-3.5 font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-brand-400"
            >
              {ig.cta}
            </Link>
          </motion.div>

          {/* Colonna destra: griglia 5×5 dei loghi, AgentCloud al centro in luce */}
          <motion.div {...reveal(20, 0.6)}>
            <div className="rounded-3xl border border-white/10 bg-neutral-900/60 p-4 sm:p-6">
              <ul
                aria-label={ig.liveHeading}
                className="grid grid-cols-5 gap-2 sm:gap-3"
              >
                {cells}
              </ul>
            </div>
            <p className="mt-4 text-center text-xs font-semibold text-neutral-500">
              {t(ig.summary, { live: live.length })}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

