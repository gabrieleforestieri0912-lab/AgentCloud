"use client";

/**
 * Sezione "integrazioni" della landing: colonna sinistra con i vantaggi in
 * forma di lista (nessuna animazione automatica: tutto leggibile a uno
 * sguardo), colonna destra con la griglia 5×5 dei loghi collegabili e il
 * tile centrale AgentCloud in luce.
 *
 * Perché così: la lista racconta lo scopo voce per voce (store, Google,
 * azioni con approvazione...), la griglia risponde alla domanda "con cosa?"
 * in un solo sguardo. I loghi sono solo quelli live — l'assenza di segni
 * dice già che funzionano; il resto resta su /integrations (tile "+N").
 *
 * Tema chiaro: le utility usate (bg-neutral-900, border-white/10, text-white,
 * from-brand-500…) sono mappate in globals.css per `html.light`, quindi la
 * sezione cambia pelle senza regole specifiche.
 */
import Image from "next/image";
import Link from "next/link";
import { type ReactNode } from "react";
import { motion } from "framer-motion";
import { reveal } from "@/lib/motion";
import BrandLogo from "./BrandLogo";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/dictionaries";
import { INTEGRATIONS as REGISTRY } from "@/lib/integrations";

/** Griglia 5×5:25 tile, il centro (indice 12) è AgentCloud. */
const GRID_TILES = 25;
const CENTER_INDEX = 12;

export default function IntegrationsSection() {
  const { dict } = useLanguage();
  const ig = dict.integrations;
  const points = ig.points;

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
            className="group flex aspect-square w-full items-center justify-center rounded-xl border border-white/10 bg-neutral-900 transition-colors hover:border-white/25 sm:rounded-2xl"
          >
            <BrandLogo
              slug={int.brand}
              size={26}
              className="max-h-[52%] max-w-[52%] grayscale opacity-70 transition-opacity group-hover:opacity-100 group-hover:grayscale-0"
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
    <section id="integrations" className="relative py-16 sm:py-20">
      <div className="relative z-10 mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          {/* Colonna sinistra: titolo + lista dei vantaggi + CTA */}
          <motion.div {...reveal(20, 0.6)}>
            <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {ig.titleA}
              <br />
              {ig.titleB}
            </h2>

            {/* Lista statica: tutte le voci visibili a uno sguardo, senza
                avanzamento automatico (il movimento deve rispondere a un gesto,
                non partire da solo). */}
            <ol className="mt-8 divide-y divide-white/5">
              {points.map((p) => (
                <li key={p.title} className="py-4">
                  <p className="text-base font-bold text-white sm:text-lg">
                    {p.title}
                  </p>
                  <p className="mt-1.5 text-sm font-medium leading-6 text-neutral-400">
                    {p.desc}
                  </p>
                </li>
              ))}
            </ol>

            <Link
              href="/integrations"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-500 px-8 py-3.5 font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-brand-400"
            >
              {ig.cta}
            </Link>
          </motion.div>

          {/* Colonna destra: griglia 5×5 dei loghi in monocromia, AgentCloud
              al centro in luce azzurra — l'unico colore della griglia. */}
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

