"use client";

/**
 * Sezione "integrazioni" — tre punti, pinnati mentre si scorre.
 *
 * Stessa meccanica della sezione "come funziona": il track è alto
 * `punti × 70vh`, il pannello interno è `sticky top-0`, la barra sotto ogni
 * titolo si riempie con lo scroll già consumato e il riquadro a destra mostra
 * un contenuto diverso per ogni punto.
 *
 * Le immagini si aggiungono senza toccare il codice: basta mettere i file in
 * `public/integrations/step-1.webp` … `step-3.webp` (uno per punto, nell'ordine
 * della lista). Finché il file manca, il riquadro mostra una miniatura
 * costruita qui sotto: la cornice non resta mai vuota e non appare l'icona di
 * immagine rotta.
 */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Lock, ShieldCheck, Users } from "lucide-react";
import { reveal } from "@/lib/motion";
import BrandLogo from "./BrandLogo";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/dictionaries";
import { INTEGRATIONS as REGISTRY } from "@/lib/integrations";
import { OrbitRings, useDecorInView } from "@/components/decor";

/** Griglia 5×5: 25 tile, il centro (indice 12) è AgentCloud. */
const GRID_TILES = 25;
const CENTER_INDEX = 12;

// Immagini dei punti: nomi fissi, così aggiungerle è un drop-in nel repo.
const STEP_VISUALS = [
  "/integrations/step-1.webp",
  "/integrations/step-2.webp",
  "/integrations/step-3.webp",
];

export default function IntegrationsSection() {
  const { dict } = useLanguage();
  const ig = dict.integrations;
  const points = ig.points;
  const total = points.length;

  // Loghi live, deduplicati per brand (alcuni marchi compaiono due volte in
  // catalogo) e limitati ai 24 slot intorno al centro.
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
  // sono marchi ancora da esplorare. La "+N" è un semplice segno, non un
  // link: vive dentro una miniatura decorativa.
  const cells: ReactNode[] = [];
  let logoCursor = 0;
  for (let i = 0; i < GRID_TILES; i++) {
    if (i === CENTER_INDEX) {
      cells.push(
        <li key="center" className="min-h-0 min-w-0">
          <span
            title="AgentCloud"
            className="flex h-full w-full items-center justify-center rounded-lg border border-brand-500/40 bg-brand-500/15 sm:rounded-xl"
          >
            <Image
              src="/agentcloud-transparent.png"
              alt=""
              width={34}
              height={34}
              className="h-[52%] w-[52%] object-contain"
            />
          </span>
        </li>,
      );
      continue;
    }
    const integration = logos[logoCursor];
    if (integration) {
      cells.push(
        <li key={integration.brand} className="min-h-0 min-w-0">
          <span
            title={integration.name}
            className="flex h-full w-full items-center justify-center rounded-lg border border-white/10 bg-neutral-900 transition-colors hover:border-white/25 sm:rounded-xl"
          >
            <BrandLogo
              slug={integration.brand}
              size={26}
              className="max-h-[52%] max-w-[52%]"
            />
          </span>
        </li>,
      );
      logoCursor++;
    } else if (showMore) {
      cells.push(
        <li key="more" className="min-h-0 min-w-0">
          <span className="flex h-full w-full items-center justify-center rounded-lg border border-dashed border-brand-500/40 bg-brand-500/10 text-[10px] font-bold text-brand-400 sm:rounded-xl sm:text-xs">
            +{coming.length}
          </span>
        </li>,
      );
    } else {
      cells.push(
        <li key={`empty-${i}`} aria-hidden="true" />,
      );
    }
  }

  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const [active, setActive] = useState(0);
  // Le immagini dei punti arrivano da `public/integrations/`. Finché il file
  // non esiste (o non ha finito di caricare) mostriamo la miniatura qui sotto:
  // niente icona di immagine rotta, la cornice non resta mai vuota.
  const [loadedVisuals, setLoadedVisuals] = useState<Record<number, boolean>>({});

  useEffect(() => {
    let cancelled = false;
    const probes: HTMLImageElement[] = [];
    for (let idx = 0; idx < total; idx += 1) {
      const probe = new window.Image();
      probe.onload = () => {
        if (!cancelled) {
          setLoadedVisuals((prev) =>
            prev[idx] ? prev : { ...prev, [idx]: true },
          );
        }
      };
      probe.src = STEP_VISUALS[idx % STEP_VISUALS.length];
      probes.push(probe);
    }
    return () => {
      cancelled = true;
      probes.forEach((probe) => {
        probe.onload = null;
      });
    };
  }, [total]);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const next = Math.min(total - 1, Math.max(0, Math.floor(value * total)));
    setActive((prev) => (prev === next ? prev : next));
  });

  // Le orbite si fermano quando la sezione esce dallo schermo.
  const { ref: orbitsRef, inView: orbitsInView } =
    useDecorInView<HTMLDivElement>({ rootMargin: "150px" });

  return (
    <section id="integrations" className="relative isolate py-16 sm:py-20">
      {/* Diagramma orbitale in filigrana: anelli concentrici con i marchi che
          girano attorno al logo AgentCloud, nell'angolo in alto a destra dove
          il titolo non arriva. `-z-10` dentro la sezione `isolate` lo tiene
          sotto ogni contenuto, quindi non copre mai testo né CTA.
          Da `xl` in su: sotto, lo spazio libero a destra del titolo è minore
          del diagramma e le chip dei marchi finirebbero sopra le parole. */}
      <div
        ref={orbitsRef}
        className="pointer-events-none absolute -z-10 right-4 top-10 hidden h-[340px] w-[340px] xl:block 2xl:right-6 2xl:h-[460px] 2xl:w-[460px]"
        data-decor-paused={!orbitsInView}
      >
        <OrbitRings
          animate={orbitsInView}
          logoSize={26}
          center={
            <span className="grid h-12 w-12 place-items-center rounded-2xl border border-brand-500/30 bg-neutral-950/60 backdrop-blur-sm xl:h-16 xl:w-16">
              <Image
                src="/agentcloud-transparent.png"
                alt=""
                width={40}
                height={40}
                className="h-1/2 w-1/2 object-contain"
              />
            </span>
          }
        />
      </div>
      <div className="relative z-10 mx-auto max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
        <motion.div className="max-w-3xl" {...reveal(16, 0.5)}>
          <h2 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            {ig.titleA}
            <br />
            {ig.titleB}
          </h2>
          <p className="mt-4 text-base leading-7 text-neutral-400">
            {ig.subtitle}
          </p>
        </motion.div>
      </div>

      {/* Track: la sua altezza è la corsa dello scroll; il figlio sticky è la
          vista che resta ferma mentre le barre si riempiono. */}
      <div
        ref={trackRef}
        className="relative mt-10 sm:mt-12"
        style={{ height: `calc(${total} * 70vh)` }}
      >
        <div className="sticky top-0 flex h-dvh items-center overflow-hidden pt-16 pb-4 sm:pb-6">
          <div className="mx-auto w-full max-w-7xl 3xl:max-w-[1720px] px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-6 sm:gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
              {/* Punti (a sinistra su desktop, sotto il riquadro su mobile). */}
              <ol className="order-2 space-y-4 sm:space-y-7 lg:order-1 lg:space-y-8">
                {points.map((point, idx) => {
                  const isActive = idx === active;
                  return (
                    <li key={point.title} aria-current={isActive ? "step" : undefined}>
                      <div className="flex items-baseline gap-3">
                        <span
                          className={`text-[11px] font-semibold tabular-nums transition-colors ${
                            isActive ? "text-brand-400" : "text-neutral-500"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <h3
                          className={`text-base font-semibold tracking-tight transition-colors sm:text-xl ${
                            isActive ? "text-white" : "text-neutral-500"
                          }`}
                        >
                          {point.title}
                        </h3>
                      </div>

                      <StepProgress
                        index={idx}
                        total={total}
                        progress={scrollYProgress}
                      />

                      {/* Su mobile restano titoli e barre: il riquadro mostra il
                          resto. Da desktop la descrizione accompagna il punto. */}
                      <p
                        className={`mt-2 hidden text-sm leading-6 transition-colors sm:mt-3 lg:block ${
                          isActive ? "text-neutral-300" : "text-neutral-400"
                        }`}
                      >
                        {point.desc}
                      </p>
                    </li>
                  );
                })}
              </ol>

              {/* Riquadro: un contenuto per punto, crossfade. */}
              <div className="order-1 lg:order-2">
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 shadow-2xl shadow-black/30 sm:aspect-5/4 lg:aspect-4/3">
                  {points.map((point, idx) => (
                    <div
                      key={point.title}
                      className={`absolute inset-0 transition-opacity duration-500 ease-out motion-reduce:transition-none ${
                        idx === active ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      <PointMock
                        index={idx}
                        title={point.title}
                        cells={cells}
                        label={ig.liveHeading}
                      />
                      {loadedVisuals[idx] && (
                        // eslint-disable-next-line @next/next/no-img-element -- file aggiunti dall'utente in public/, non ottimizzabili a build time
                        <img
                          src={STEP_VISUALS[idx % STEP_VISUALS.length]}
                          alt={point.title}
                          decoding="async"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      )}
                    </div>
                  ))}
                </div>

                <p className="mt-3 hidden text-center text-xs font-semibold text-neutral-500 sm:block">
                  {t(ig.summary, { live: live.length })}
                </p>
              </div>
            </div>

            {/* CTA: dentro il pannello da desktop, sotto la sequenza su mobile
                (dove non ci starebbe senza comprimere il riquadro). */}
            <div className="mt-6 hidden justify-center lg:flex">
              <CtaLink label={ig.cta} />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-7xl justify-center px-4 sm:px-6 lg:hidden">
        <CtaLink label={ig.cta} />
      </div>
    </section>
  );
}

function CtaLink({ label }: { label: string }) {
  return (
    <Link
      href="/integrations"
      className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-8 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-400"
    >
      {label}
    </Link>
  );
}

/** Barra del punto: si riempie da sinistra mentre lo scroll attraversa il punto. */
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
      className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full bg-white/10"
    >
      <motion.div
        className="h-full w-full origin-left rounded-full bg-brand-500"
        style={{ scaleX }}
      />
    </div>
  );
}

/** Cornice comune delle miniature: barra del titolo + area contenuto. */
function PointMock({
  index,
  title,
  cells,
  label,
}: {
  index: number;
  title: string;
  cells: ReactNode[];
  label: string;
}) {
  return (
    <div aria-hidden className="absolute inset-0 flex flex-col bg-neutral-950">
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-white/5 px-4">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
        <p className="truncate text-[11px] font-semibold text-white">{title}</p>
      </div>
      <div className="flex min-h-0 flex-1 items-center p-2.5 sm:p-4">
        {index === 0 && <GridMock cells={cells} label={label} />}
        {index === 1 && <ConnectMock />}
        {index === 2 && <IsolationMock />}
      </div>
    </div>
  );
}

/** Punto 1 — la griglia dei servizi collegabili. */
function GridMock({ cells, label }: { cells: ReactNode[]; label: string }) {
  return (
    <ul
      aria-label={label}
      className="grid h-full w-full grid-cols-5 grid-rows-5 gap-1.5 sm:gap-2"
    >
      {cells}
    </ul>
  );
}

/** Punto 2 — ogni servizio passa da un collegamento con accesso protetto. */
function ConnectMock() {
  const nodes = [
    { brand: "gmail", position: "left-1/2 top-[12%] -translate-x-1/2 -translate-y-1/2" },
    { brand: "googlecalendar", position: "left-[14%] top-[84%] -translate-x-1/2 -translate-y-1/2" },
    { brand: "slack", position: "left-[86%] top-[84%] -translate-x-1/2 -translate-y-1/2" },
  ];
  const locks = [
    "left-1/2 top-[31%] -translate-x-1/2 -translate-y-1/2",
    "left-[32%] top-[67%] -translate-x-1/2 -translate-y-1/2",
    "left-[68%] top-[67%] -translate-x-1/2 -translate-y-1/2",
  ];
  return (
    <div className="relative mx-auto aspect-square h-full max-h-[320px] w-auto max-w-full">
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        fill="none"
        className="absolute inset-0 h-full w-full text-white/15"
      >
        <line
          x1="50"
          y1="50"
          x2="50"
          y2="12"
          stroke="currentColor"
          strokeWidth="0.5"
          strokeDasharray="1.6 1.6"
        />
        <line
          x1="50"
          y1="50"
          x2="14"
          y2="84"
          stroke="currentColor"
          strokeWidth="0.5"
          strokeDasharray="1.6 1.6"
        />
        <line
          x1="50"
          y1="50"
          x2="86"
          y2="84"
          stroke="currentColor"
          strokeWidth="0.5"
          strokeDasharray="1.6 1.6"
        />
      </svg>

      {/* Mozzo: AgentCloud al centro della raggiera. */}
      <span className="absolute left-1/2 top-1/2 grid h-[26%] w-[26%] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-2xl border border-brand-500/40 bg-brand-500/10">
        <Image
          src="/agentcloud-transparent.png"
          alt=""
          width={28}
          height={28}
          className="h-[58%] w-[58%] object-contain"
        />
      </span>

      {nodes.map((node) => (
        <span
          key={node.brand}
          className={`absolute grid h-[18%] w-[18%] place-items-center rounded-xl border border-white/10 bg-neutral-900 ${node.position}`}
        >
          <BrandLogo slug={node.brand} size={18} />
        </span>
      ))}

      {locks.map((position) => (
        <span
          key={position}
          className={`absolute grid h-[9%] w-[9%] min-h-5 min-w-5 place-items-center rounded-full border border-white/10 bg-neutral-950 text-brand-400 ${position}`}
        >
          <Lock size={10} />
        </span>
      ))}
    </div>
  );
}

/** Punto 3 — due account, due insiemi di dati, nessuna mescolanza. */
function IsolationMock() {
  return (
    <div className="mx-auto w-full max-w-[320px]">
      <AccountPane />
      <div className="flex items-center gap-2 py-2">
        <span className="h-px flex-1 border-t border-dashed border-white/10" />
        <ShieldCheck size={13} className="shrink-0 text-brand-400" />
        <span className="h-px flex-1 border-t border-dashed border-white/10" />
      </div>
      <AccountPane />
    </div>
  );
}

function AccountPane() {
  return (
    <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
      <div className="flex items-center gap-2">
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/[0.06] text-neutral-300">
          <Users size={12} />
        </span>
        <span className="h-1.5 w-16 rounded-full bg-white/20" />
        <Lock size={11} className="ml-auto shrink-0 text-emerald-400" />
      </div>
      <div className="mt-2 space-y-1.5">
        <span className="block h-1.5 w-3/4 rounded-full bg-white/10" />
        <span className="block h-1.5 w-1/3 rounded-full bg-white/10" />
      </div>
    </div>
  );
}
