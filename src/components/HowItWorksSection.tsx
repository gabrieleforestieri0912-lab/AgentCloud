"use client";
/**
 * Come funziona — quattro passi, una barra orizzontale che si riempie.
 *
 * Il blocco resta fermo al centro dello schermo mentre la pagina scorre
 * (track alto `steps × 70vh`, pannello `sticky`). In alto una barra orizzontale
 * si riempie da sinistra a destra con lo scroll, attraversando un nodo per
 * passo; sotto restano sempre in vista il video del passo attivo, il suo
 * titolo e il suo testo.
 *
 * I video sono registrazioni del prodotto vero (dati di un negozio di prova)
 * in `public/how-it-works/step-N.<it|en>.mp4`, con il fotogramma finale come
 * poster `.webp`. Le altre lingue usano la versione inglese. Parte solo il
 * video del passo attivo, e solo con la sezione in vista; con "riduci
 * movimento" resta il poster e il video si avvia a mano dai controlli.
 */
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { Lock } from "lucide-react";
import { reveal } from "@/lib/motion";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/interpolate";
import { AVAILABLE_AGENTS, formatAgentPriceRange } from "@/lib/agents";

// Pagina del prodotto mostrata in ogni video, nell'ordine dei passi: compare
// nella barra dell'indirizzo della cornice.
const STEP_PATHS = ["agents", "dashboard/connections", "chat", "dashboard"];

// Sul telefono la cornice è 4:5 e il video 16:10 la copre ingrandito ~2×:
// questo è il punto orizzontale dove succede l'azione di ogni video (prime
// schede del catalogo, scheda Gmail, chat, pannello dei risultati).
const STEP_FOCUS = ["0%", "76%", "71%", "48%"];

// Larghezza della cornice: piena sul telefono, mai oltre 56rem, e abbastanza
// stretta da far stare video 16:10 + barra + testo nell'altezza dello schermo.
const FRAME_WIDTH = "min(100%, 56rem, calc((100dvh - 23rem) * 1.6))";

export default function HowItWorksSection() {
  const { dict, locale } = useLanguage();
  const hw = dict.howItWorks;
  const media = locale === "it" ? "it" : "en";
  // Conteggi pubblici: solo gli agenti attivabili oggi. Il catalogo `AGENTS`
  // contiene anche le voci "in arrivo" e non va usato per i numeri mostrati.
  const categories = new Set(AVAILABLE_AGENTS.map((a) => a.category)).size;
  const total = hw.steps.length;

  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const [active, setActive] = useState(0);
  const inView = useInView(trackRef, { amount: 0.05 });
  const reduceMotion = useReducedMotion();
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

  // Il video attivo gira solo con la sezione in vista e senza "riduci movimento".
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

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    // I nodi sono posizionati a `idx / (total - 1)`: il passo cambia nel
    // momento esatto in cui la barra li raggiunge, così nodo acceso e
    // contenuto restano in sincrono con il riempimento.
    const units = value * (total - 1);
    const next = Math.min(total - 1, Math.max(0, Math.floor(units + 1e-9)));
    setActive((prev) => (prev === next ? prev : next));
  });

  const scrollToStep = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const range = track.offsetHeight - window.innerHeight;
    const top = track.offsetTop + (idx / Math.max(1, total - 1)) * range;
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <section id="how-it-works" className="py-16 sm:py-20">
      <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-4 sm:px-6 lg:px-8">
        <motion.div className="mx-auto max-w-3xl" {...reveal(16, 0.5)}>
          <h2 className="text-balance text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
            {hw.titleA} {hw.titleB}
          </h2>
          <p className="mt-4 max-w-2xl text-pretty text-base leading-7 text-[var(--ink-muted)]">
            {hw.subtitle}
          </p>
        </motion.div>
      </div>

      {/* Track: la sua altezza è la corsa dello scroll; il figlio sticky è la
          vista che resta ferma mentre la barra orizzontale si riempie. */}
      <div
        ref={trackRef}
        className="relative mt-10 sm:mt-12"
        style={{ height: `calc(${total} * 70vh)` }}
      >
        <div className="sticky top-0 flex h-dvh items-center overflow-hidden pt-16 pb-4 sm:pb-6">
          <div className="mx-auto w-full max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-4 sm:px-6 lg:px-8">
            {/* Barra orizzontale: si riempie da sinistra a destra con lo scroll. */}
            <div
              className="relative mx-auto mb-8 px-4 sm:mb-10 sm:px-0"
              style={{ width: FRAME_WIDTH }}
            >
              <div
                aria-hidden
                className="absolute left-4 right-4 top-2 h-[3px] -translate-y-1/2 rounded-full surface-tint-soft sm:left-0 sm:right-0"
              />
              <motion.div
                aria-hidden
                className="absolute left-4 right-4 top-2 h-[3px] origin-left -translate-y-1/2 rounded-full bg-brand-500 sm:left-0 sm:right-0"
                style={{ scaleX: scrollYProgress }}
              />
              <ol className="relative h-14 sm:h-16">
                {hw.steps.map((s, idx) => {
                  const isActive = idx === active;
                  const lit = idx <= active;
                  const left = total > 1 ? (idx / (total - 1)) * 100 : 0;
                  return (
                    <li
                      key={s.title}
                      aria-current={isActive ? "step" : undefined}
                      className="absolute top-0 -translate-x-1/2"
                      style={{ left: `${left}%` }}
                    >
                      <button
                        type="button"
                        onClick={() => scrollToStep(idx)}
                        className="flex flex-col items-center rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/70"
                      >
                        <span
                          aria-hidden
                          className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border-2 transition-all duration-300 ${
                            lit
                              ? "border-brand-400 bg-brand-500"
                              : "border-line surface-base"
                          } ${isActive ? "shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent-from)_18%,transparent)]" : ""}`}
                        />
                        <span
                          className={`mt-2 text-[11px] font-semibold tabular-nums transition-colors ${
                            isActive ? "text-brand-400" : "text-neutral-500"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`hidden max-w-[7rem] truncate text-center text-xs font-semibold tracking-tight transition-colors sm:block lg:max-w-[10rem] lg:text-sm ${
                            isActive ? "text-white" : "text-neutral-500"
                          }`}
                        >
                          {s.title}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Pannello: video, titolo e testo del passo attivo. */}
            <div className="mx-auto" style={{ width: FRAME_WIDTH }}>
              <figure className="overflow-hidden rounded-xl border border-line bg-[var(--surface-raised)] shadow-xl shadow-black/10">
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
                <div className="relative aspect-[4/5] max-h-[calc(100dvh-23rem)] w-full surface-base sm:aspect-[16/10] sm:max-h-none">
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
                        loop
                        playsInline
                        preload={isActive ? "auto" : "none"}
                        controls={Boolean(reduceMotion) && isActive}
                        tabIndex={isActive ? undefined : -1}
                        style={{ objectPosition: `${STEP_FOCUS[idx]} top` }}
                        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out motion-reduce:transition-none ${
                          isActive ? "opacity-100" : "pointer-events-none opacity-0"
                        }`}
                      />
                    );
                  })}
                </div>
              </figure>

              <div className="relative mt-5 min-h-[7.5rem] sm:mt-6 sm:min-h-[6.5rem]">
                {hw.steps.map((s, idx) => {
                  const desc =
                    idx === 0
                      ? t(s.desc, {
                          count: AVAILABLE_AGENTS.length,
                          cats: categories,
                          price: formatAgentPriceRange(locale),
                        })
                      : s.desc;
                  const isActive = idx === active;
                  return (
                    <div
                      key={s.title}
                      aria-hidden={!isActive}
                      className={`absolute inset-0 transition-all duration-500 ease-out motion-reduce:transition-none ${
                        isActive
                          ? "translate-y-0 opacity-100"
                          : "pointer-events-none translate-y-2 opacity-0"
                      }`}
                    >
                      <div className="flex items-baseline gap-3">
                        <span
                          className={`text-[11px] font-semibold tabular-nums transition-colors ${
                            isActive ? "text-brand-400" : "text-neutral-600"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <h3
                          className={`text-lg font-semibold tracking-tight transition-colors sm:text-xl ${
                            isActive ? "text-white" : "text-neutral-600"
                          }`}
                        >
                          {s.title}
                        </h3>
                      </div>
                      <p
                        className={`mt-2 text-sm leading-6 transition-colors sm:mt-3 sm:text-base sm:leading-7 ${
                          isActive ? "text-[var(--ink-quiet)]" : "text-transparent"
                        }`}
                      >
                        {desc}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
