"use client";
/**
 * Come funziona: demo del prodotto in un solo riquadro, subito sotto la hero.
 *
 * Il riquadro resta fisso mentre si scorre: ogni tratto di scroll porta al
 * passo successivo (o al precedente, tornando su). Il video del passo parte da
 * capo e, finito, resta sul risultato finché non si scorre. Un clic su un passo
 * nella barra porta allo stesso punto dello scroll.
 *
 * Regia: i video sono registrazioni a schermo intero (1920×1200), quindi una
 * "camera" virtuale li inquadra da vicino seguendo l'azione (CAMERA, legata al
 * tempo del video), il cambio di passo è una dissolvenza sfocata e il
 * riquadro entra in scena con una leggera prospettiva. Come i video, la regia
 * gira anche con "riduci movimento": è la demo, non decorazione.
 *
 * Il blocco barra + video + testo è dimensionato sull'altezza dello schermo,
 * così su un portatile sta tutto nella vista.
 *
 * I video sono in `public/how-it-works/step-N.<it|en>.mp4`, con il fotogramma
 * finale come poster `.webp`. Le altre lingue usano la versione inglese.
 */
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { Lock } from "@/components/icons";
import { reveal } from "@/lib/motion";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/interpolate";
import { AVAILABLE_AGENTS } from "@/lib/agents";

// Pagina del prodotto mostrata in ogni video, nell'ordine dei passi: compare
// nella barra dell'indirizzo della cornice.
const STEP_PATHS = ["agents", "dashboard/connections", "chat", "dashboard"];

/** Inquadratura: secondo del video, punto messo a fuoco (% del fotogramma), zoom. */
type Shot = readonly [t: number, x: number, y: number, zoom: number];

/**
 * Piano di ripresa di ogni video, ricavato dai fotogrammi: tra un'inquadratura
 * e la successiva la camera si muove con un'accelerazione morbida.
 */
const CAMERA: readonly (readonly Shot[])[] = [
  // 1. Catalogo agenti: titolo, filtro "Assistenza clienti", "Vedi agente".
  [
    [0, 20, 30, 1.08],
    [1.2, 28, 28, 1.25],
    [2.3, 50, 50, 1.1],
    [3.1, 14, 36, 1.5],
    [4.1, 14, 36, 1.5],
    [5.2, 28, 60, 1.25],
    [6.1, 26, 96, 1.55],
  ],
  // 2. Connessioni: passi di Google, "Collega", conferma, "Collegato".
  [
    [0, 25, 25, 1.12],
    [1, 40, 35, 1.1],
    [2.5, 50, 50, 1.15],
    [3.6, 50, 62, 1.5],
    [4.6, 50, 62, 1.5],
    [5.3, 50, 50, 1.03],
    [6.3, 50, 45, 1.22],
    [7.1, 55, 48, 1.22],
    [8.7, 55, 60, 1.35],
    [9.8, 65, 62, 1.42],
  ],
  // 3. Chat: si scrive la richiesta, l'agente lavora, arriva la tabella.
  [
    [0, 60, 40, 1.05],
    [1.3, 60, 52, 1.55],
    [4.9, 60, 52, 1.55],
    [5.8, 60, 45, 1.06],
    [7, 55, 22, 1.4],
    [8.8, 55, 25, 1.4],
    [10.5, 58, 45, 1.35],
    [12.4, 58, 55, 1.35],
    [13.6, 58, 50, 1.15],
  ],
  // 4. Dashboard: visitatori, tempo risparmiato, prossime esecuzioni, dock.
  [
    [0, 30, 30, 1.05],
    [1.5, 25, 45, 1.38],
    [2.8, 85, 45, 1.38],
    [4.3, 15, 32, 1.4],
    [5, 15, 32, 1.4],
    [5.8, 92, 30, 1.45],
    [6.6, 92, 30, 1.45],
    [8, 50, 70, 1.12],
    [9.2, 14, 100, 1.5],
    [11.2, 66, 100, 1.5],
    [12, 55, 100, 1.2],
  ],
];

const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);

function cameraAt(shots: readonly Shot[], time: number) {
  const next = shots.findIndex(([at]) => at > time);
  if (next === -1) return shots[shots.length - 1];
  if (next === 0) return shots[0];
  const a = shots[next - 1];
  const b = shots[next];
  const k = ease((time - a[0]) / (b[0] - a[0]));
  return [time, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k] as const;
}

/** Quanto si scorre per passare al video successivo (svh). */
const STEP_SCROLL = 70;

// Barra del passo (3.5rem), spazi, barra indirizzo, testo e navbar: il resto
// dell'altezza dello schermo va al video 16:10.
const FRAME_WIDTH = "min(100%, calc((100svh - 17rem) * 1.6))";

export default function HowItWorksSection() {
  const { dict, locale } = useLanguage();
  const hw = dict.howItWorks;
  const media = locale === "it" ? "it" : "en";
  const total = hw.steps.length;

  const trackRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const inView = useInView(frameRef, { amount: 0.4 });
  const [active, setActive] = useState(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const cameraRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Avanzamento complessivo della demo (0 → 1): riempie la barra dei passi.
  const demoProgress = useMotionValue(0);

  // Entrata in scena: il riquadro arriva inclinato e si raddrizza con lo scroll.
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start end", "start start"] });
  const tilt = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const lift = useTransform(scrollYProgress, [0, 1], [0.93, 1]);

  // Riquadro fisso: il tratto di scroll in cui ci si trova decide il passo.
  const { scrollYProgress: pinned } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  useMotionValueEvent(pinned, "change", (p) => setActive(Math.min(total - 1, Math.floor(p * total))));

  const goTo = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const travel = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: track.getBoundingClientRect().top + window.scrollY + (travel * (idx + 0.2)) / total });
  };

  // Cambio passo: i video non attivi si fermano e ripartono da capo.
  useEffect(() => {
    videoRefs.current.forEach((video, idx) => {
      if (!video || idx === active) return;
      video.pause();
      video.currentTime = 0;
    });
    demoProgress.set(active / total);
  }, [active, total, demoProgress]);

  // Il video attivo gira solo con la demo in vista; la camera lo segue.
  useEffect(() => {
    const video = videoRefs.current[active];
    const camera = cameraRefs.current[active];
    if (!video) return;
    const frame = () => {
      const clip = video.duration ? video.currentTime / video.duration : 0;
      demoProgress.set((active + clip) / total);
      if (!camera) return;
      const [, x, y, zoom] = cameraAt(CAMERA[active], video.currentTime);
      camera.style.transformOrigin = `${x}% ${y}%`;
      camera.style.transform = `scale(${zoom})`;
    };
    frame();
    if (!inView) {
      video.pause();
      return;
    }
    video.play().catch(() => {});
    let raf = 0;
    const tick = () => {
      frame();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [active, inView, total, demoProgress]);

  const activeStep = hw.steps[active];
  const activeDesc =
    active === 0 ? t(activeStep.desc, { count: AVAILABLE_AGENTS.length }) : activeStep.desc;

  return (
    <section id="how-it-works" className="py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          className="grid gap-3 lg:grid-cols-[1fr_minmax(0,24rem)] lg:items-end lg:gap-10"
          {...reveal(16, 0.5)}
        >
          <h2 className="text-balance text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
            {hw.titleA} {hw.titleB}
          </h2>
          <p className="text-pretty text-base leading-7 text-[var(--ink-muted)]">{hw.subtitle}</p>
        </motion.div>

        <div ref={trackRef} style={{ height: `${100 + STEP_SCROLL * total}svh` }}>
          <div className="sticky top-0 flex h-svh flex-col justify-center pt-16">
            <div className="mx-auto" style={{ width: FRAME_WIDTH }}>
              {/* Barra dei passi: una linea sola che si riempie con la demo. */}
              <div className="relative">
                <div aria-hidden className="absolute inset-x-0 top-[5px] h-0.5 rounded-full bg-[color-mix(in_srgb,var(--ink)_12%,transparent)]" />
                <motion.div
                  aria-hidden
                  className="absolute inset-x-0 top-[5px] h-0.5 origin-left rounded-full bg-brand-500"
                  style={{ scaleX: demoProgress }}
                />
                <ol className="relative grid grid-cols-4" role="tablist">
                  {hw.steps.map((s, idx) => {
                    const isActive = idx === active;
                    const reached = idx <= active;
                    return (
                      <li key={s.title} role="presentation">
                        <button
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => goTo(idx)}
                          className="group flex w-full flex-col items-start rounded-md pe-2 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/70"
                        >
                          <span
                            aria-hidden
                            className={`h-3 w-3 rounded-full border-2 transition-[background-color,border-color,box-shadow] duration-300 ${
                              reached ? "border-brand-500 bg-brand-500" : "border-line surface-base group-hover:border-brand-400"
                            } ${isActive ? "shadow-[0_0_0_4px_color-mix(in_srgb,var(--color-brand-500)_20%,transparent)]" : ""}`}
                          />
                          <span className="mt-2.5 flex items-baseline gap-1.5 text-sm leading-5">
                            <span
                              className={`font-semibold tabular-nums ${isActive ? "text-brand-500" : "text-[var(--ink-faint)]"}`}
                            >
                              {idx + 1}
                            </span>
                            <span
                              className={`hidden font-semibold tracking-tight transition-colors sm:inline ${
                                isActive ? "text-[var(--ink)]" : "text-[var(--ink-faint)] group-hover:text-[var(--ink-muted)]"
                              }`}
                            >
                              {s.title}
                            </span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
              </div>

              <div className="mt-5 [perspective:1600px]">
                <motion.figure
                  ref={frameRef}
                  style={{ rotateX: tilt, scale: lift, transformOrigin: "50% 100%" }}
                  className="overflow-hidden rounded-xl border border-line bg-[var(--surface-raised)] shadow-[0_40px_80px_-32px_rgba(10,20,40,0.35),0_12px_24px_-12px_rgba(10,20,40,0.18)]"
                >
                  <div className="flex h-9 items-center gap-2 border-b border-line px-3.5 text-xs">
                    <Lock size={12} aria-hidden className="shrink-0 text-[var(--ink-faint)]" />
                    <p className="truncate">
                      <span className="text-[var(--ink-faint)]">agentcloud.agency/</span>
                      <span className="font-medium text-[var(--ink)]">{STEP_PATHS[active]}</span>
                    </p>
                  </div>
                  <div className="relative aspect-[16/10] w-full overflow-hidden surface-base">
                    {hw.steps.map((s, idx) => {
                      const isActive = idx === active;
                      const base = `/how-it-works/step-${idx + 1}.${media}`;
                      return (
                        <div
                          key={s.title}
                          aria-hidden={!isActive}
                          className={`absolute inset-0 transition-[opacity,filter,transform] duration-700 ease-out ${
                            isActive ? "opacity-100 blur-0" : "pointer-events-none scale-[1.03] opacity-0 blur-md"
                          }`}
                        >
                          <div
                            ref={(el) => {
                              cameraRefs.current[idx] = el;
                            }}
                            className="h-full w-full will-change-transform"
                          >
                            <video
                              ref={(el) => {
                                videoRefs.current[idx] = el;
                              }}
                              src={`${base}.mp4`}
                              poster={`${base}.webp`}
                              aria-label={s.title}
                              muted
                              playsInline
                              disablePictureInPicture
                              disableRemotePlayback
                              preload={inView && Math.abs(idx - active) <= 1 ? "auto" : "metadata"}
                              tabIndex={isActive ? undefined : -1}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </div>
                      );
                    })}
                    {/* Vignettatura leggera: porta l'occhio al centro dell'inquadratura. */}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_62%,rgba(10,20,40,0.10)_100%)]"
                    />
                  </div>
                </motion.figure>
              </div>

              <div className="mt-4 min-h-[9.75rem] sm:min-h-[3.5rem]">
                <h3 className="text-lg font-semibold tracking-tight text-[var(--ink)] sm:hidden">
                  {activeStep.title}
                </h3>
                <p className="mt-1 text-pretty text-sm leading-6 text-[var(--ink-quiet)] sm:mt-0">{activeDesc}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
