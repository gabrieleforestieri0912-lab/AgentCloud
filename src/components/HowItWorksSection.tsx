"use client";
/**
 * Come funziona: demo del prodotto in un solo riquadro, subito sotto la hero.
 *
 * Quattro passi a schede sotto il video. Il video del passo attivo parte con la
 * sezione in vista e, finito, passa al successivo: i quattro insieme fanno la
 * demo di circa un minuto. Un clic su un passo salta lì.
 *
 * I video sono registrazioni del prodotto vero (dati di un'attività di prova, tema chiaro)
 * in `public/how-it-works/step-N.<it|en>.mp4`, con il fotogramma finale come
 * poster `.webp`. Le altre lingue usano la versione inglese. Con "riduci
 * movimento" nulla parte da solo: resta il poster e il video si avvia dai
 * controlli.
 */
import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { Lock } from "lucide-react";
import { reveal } from "@/lib/motion";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/interpolate";
import { AVAILABLE_AGENTS } from "@/lib/agents";

// Pagina del prodotto mostrata in ogni video, nell'ordine dei passi: compare
// nella barra dell'indirizzo della cornice.
const STEP_PATHS = ["agents", "dashboard/connections", "chat", "dashboard"];

// Sul telefono la cornice è 4:5 e il video 16:10 la copre ingrandito ~2×:
// questo è il punto orizzontale dove succede l'azione di ogni video.
const STEP_FOCUS = ["0%", "76%", "71%", "48%"];

export default function HowItWorksSection() {
  const { dict, locale } = useLanguage();
  const hw = dict.howItWorks;
  const media = locale === "it" ? "it" : "en";
  const total = hw.steps.length;

  const frameRef = useRef<HTMLDivElement>(null);
  const inView = useInView(frameRef, { amount: 0.4 });
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  // Avanzamento del video attivo: riempie la linea sotto la barra indirizzo.
  const clipProgress = useMotionValue(0);

  // Cambio passo: i video non attivi si fermano e ripartono da capo.
  useEffect(() => {
    videoRefs.current.forEach((video, idx) => {
      if (!video || idx === active) return;
      video.pause();
      video.currentTime = 0;
    });
    clipProgress.set(0);
  }, [active, clipProgress]);

  // Il video attivo gira solo con la demo in vista e senza "riduci movimento".
  useEffect(() => {
    const video = videoRefs.current[active];
    if (!video || reduceMotion) return;
    if (!inView) {
      video.pause();
      return;
    }
    video.play().catch(() => {});
    let raf = 0;
    const tick = () => {
      if (video.duration) clipProgress.set(video.currentTime / video.duration);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, inView, reduceMotion, clipProgress]);

  const activeStep = hw.steps[active];
  const activeDesc =
    active === 0 ? t(activeStep.desc, { count: AVAILABLE_AGENTS.length }) : activeStep.desc;

  return (
    <section id="how-it-works" className="py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <motion.div {...reveal(16, 0.5)}>
          <h2 className="text-balance text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            {hw.titleA} {hw.titleB}
          </h2>
          <p className="mt-3 max-w-2xl text-pretty text-base leading-7 text-[var(--ink-muted)]">
            {hw.subtitle}
          </p>
        </motion.div>

        <figure
          ref={frameRef}
          className="mt-8 overflow-hidden rounded-xl border border-line bg-[var(--surface-raised)] shadow-xl shadow-black/10"
        >
          <div className="relative flex h-9 items-center gap-2 border-b border-line px-3.5 text-xs">
            <Lock size={12} aria-hidden className="shrink-0 text-[var(--ink-faint)]" />
            <p className="truncate">
              <span className="text-[var(--ink-faint)]">agentcloud.agency/</span>
              <span className="font-medium text-[var(--ink)]">{STEP_PATHS[active]}</span>
            </p>
            <motion.span
              aria-hidden
              className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-brand-500"
              style={{ scaleX: clipProgress }}
            />
          </div>
          <div className="relative aspect-[4/5] w-full surface-base sm:aspect-[16/10]">
            {hw.steps.map((s, idx) => {
              const isActive = idx === active;
              const base = `/how-it-works/step-${idx + 1}.${media}`;
              return (
                <video
                  key={s.title}
                  ref={(el) => {
                    videoRefs.current[idx] = el;
                  }}
                  src={`${base}.mp4`}
                  poster={`${base}.webp`}
                  aria-label={s.title}
                  aria-hidden={!isActive}
                  muted
                  playsInline
                  preload={isActive ? "metadata" : "none"}
                  controls={Boolean(reduceMotion) && isActive}
                  tabIndex={isActive ? undefined : -1}
                  onEnded={() => setActive((idx + 1) % total)}
                  style={{ objectPosition: `${STEP_FOCUS[idx]} top` }}
                  className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out motion-reduce:transition-none ${
                    isActive ? "opacity-100" : "pointer-events-none opacity-0"
                  }`}
                />
              );
            })}
          </div>
        </figure>

        {/* Passi: schede sotto il video, il testo del passo attivo sotto. */}
        <ol className="mt-5 grid grid-cols-4 gap-2" role="tablist">
          {hw.steps.map((s, idx) => {
            const isActive = idx === active;
            return (
              <li key={s.title} role="presentation">
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActive(idx)}
                  className={`w-full border-t-2 pt-2 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/70 ${
                    isActive ? "border-brand-400" : "border-line hover:border-line-soft"
                  }`}
                >
                  <span
                    className={`block text-xs font-semibold tabular-nums ${
                      isActive ? "text-brand-400" : "text-[var(--ink-faint)]"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <span
                    className={`hidden text-sm font-semibold tracking-tight sm:block ${
                      isActive ? "text-[var(--ink)]" : "text-[var(--ink-faint)]"
                    }`}
                  >
                    {s.title}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <div className="mt-4 min-h-[5.5rem]">
          <h3 className="text-lg font-semibold tracking-tight text-[var(--ink)] sm:hidden">
            {activeStep.title}
          </h3>
          <p className="mt-1 text-sm leading-6 text-[var(--ink-quiet)] sm:mt-0 sm:text-base sm:leading-7">
            {activeDesc}
          </p>
        </div>
      </div>
    </section>
  );
}
