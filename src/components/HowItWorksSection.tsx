"use client";
/**
 * Come funziona — quattro passi, pinnati mentre si scorre.
 *
 * Il blocco resta fermo al centro dello schermo mentre la pagina scorre
 * (track alto `steps × 70vh`, pannello `sticky`). Per ogni passo la barra
 * sotto il titolo si riempie in proporzione allo scroll già consumato, e il
 * riquadro a destra mostra l'immagine di quel passo con un crossfade.
 *
 * Le immagini si aggiungono senza toccare il codice: basta mettere i file in
 * `public/how-it-works/step-1.webp` … `step-4.webp` (uno per passo, nell'ordine
 * dei titoli). Finché il file manca, il riquadro mostra una miniatura di
 * interfaccia costruita qui sotto: la cornice non resta mai vuota.
 */
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  Activity,
  ArrowRight,
  Calendar,
  Check,
  Mail,
  ShoppingBag,
  Users,
  Zap,
} from "lucide-react";
import { reveal } from "@/lib/motion";
import { useLanguage } from "./LanguageProvider";
import { t } from "@/lib/i18n/dictionaries";
import {
  AGENTS,
  AVAILABLE_AGENTS,
  localizeAgent,
  formatAgentPriceRange,
  type Agent,
} from "@/lib/agents";
import { formatPrice } from "@/lib/format";
import AgentIcon from "./AgentIcon";
import { StepConnector } from "@/components/decor";
import { demoCopy, type DemoCopy } from "@/lib/i18n/how-it-works-demo";

// Prodotti dell'esempio: nomi e prezzi non si traducono, sono il catalogo di
// un negozio fittizio. `share` è la larghezza della barra proporzionale.
const DEMO_PRODUCTS = [
  { name: "Essential Hoodie", price: "€59", share: 100 },
  { name: "Basic Tee", price: "€24", share: 62 },
  { name: "Logo Cap", price: "€19", share: 38 },
];

// Agenti mostrati nella miniatura del primo passo: nomi dal catalogo, così
// restano localizzati e coerenti con il marketplace.
const PICK_SLUGS = [
  "shopify-agent",
  "order-shipping-manager",
  "cart-recovery-agent",
  "support-agent",
];

// Immagini dei passi: nomi fissi, così aggiungerle è un drop-in nel repo.
const STEP_VISUALS = [
  "/how-it-works/step-1.webp",
  "/how-it-works/step-2.webp",
  "/how-it-works/step-3.webp",
  "/how-it-works/step-4.webp",
];

export default function HowItWorksSection() {
  const { dict, locale } = useLanguage();
  const hw = dict.howItWorks;
  const demo = demoCopy(locale);
  // Conteggi pubblici: solo gli agenti attivabili oggi. Il catalogo `AGENTS`
  // contiene anche le voci "in arrivo" e non va usato per i numeri mostrati.
  const categories = new Set(AVAILABLE_AGENTS.map((a) => a.category)).size;
  const total = hw.steps.length;
  const pickAgents = PICK_SLUGS.map((slug) =>
    AGENTS.find((agent) => agent.slug === slug),
  )
    .filter((agent): agent is Agent => Boolean(agent))
    .map((agent) => localizeAgent(agent, locale));

  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const [active, setActive] = useState(0);
  // Le immagini dei passi arrivano da `public/how-it-works/`. Finché il file
  // non esiste (o non ha finito di caricare) mostriamo la miniatura qui sotto:
  // niente icona di immagine rotta, la cornice non resta mai vuota.
  const [loadedVisuals, setLoadedVisuals] = useState<Record<number, boolean>>({});

  useEffect(() => {
    let cancelled = false;
    const probes: HTMLImageElement[] = [];
    for (let idx = 0; idx < total; idx += 1) {
      const probe = new Image();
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

  return (
    <section id="how-it-works" className="py-16 sm:py-20">
      <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-4 sm:px-6 lg:px-8">
        <motion.div className="mx-auto max-w-3xl" {...reveal(16, 0.5)}>
          <h2 className="text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
            {hw.titleA} {hw.titleB}
          </h2>
          <p className="mt-4 text-base leading-7 text-[var(--ink-muted)]">
            {hw.subtitle}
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
          <div className="mx-auto w-full max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-6 sm:gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-14">
              {/* Passi (a sinistra su desktop, sotto il riquadro su mobile). */}
              <ol className="order-2 space-y-4 sm:space-y-7 lg:order-1 lg:space-y-8">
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
                    <li
                      key={s.title}
                      aria-current={isActive ? "step" : undefined}
                      className="relative"
                    >
                      {/* Circuito dei passi: nodo + tratto a sinistra del
                          numero, accesi fino al passo raggiunto. Assoluto e
                          solo da lg, quindi il testo non si sposta. */}
                      <StepConnector
                        lit={idx <= active}
                        isLast={idx === total - 1}
                        className="-start-4 xl:-left-6"
                      />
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
                          {s.title}
                        </h3>
                      </div>

                      <StepProgress
                        index={idx}
                        total={total}
                        progress={scrollYProgress}
                      />

                      {/* Su mobile restano titoli e barre: il riquadro mostra il
                          resto. Da desktop la descrizione accompagna il passo. */}
                      <p
                        className={`mt-2 hidden text-sm leading-6 transition-colors sm:mt-3 lg:block ${
                          isActive ? "text-[var(--ink-quiet)]" : "text-neutral-400"
                        }`}
                      >
                        {desc}
                      </p>
                    </li>
                  );
                })}
              </ol>

              {/* Riquadro: un'immagine per passo, crossfade. */}
              <div className="order-1 lg:order-2">
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-line surface-base shadow-2xl shadow-black/30 sm:aspect-5/4 lg:aspect-4/3">
                  {hw.steps.map((s, idx) => (
                    <div
                      key={s.title}
                      className={`absolute inset-0 transition-opacity duration-500 ease-out motion-reduce:transition-none ${
                        idx === active ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      <StepMock
                        index={idx}
                        title={s.title}
                        demo={demo}
                        result={hw.demoResult}
                        agents={pickAgents}
                      />
                      {loadedVisuals[idx] && (
                        // eslint-disable-next-line @next/next/no-img-element -- file aggiunti dall'utente in public/, non ottimizzabili a build time
                        <img
                          src={STEP_VISUALS[idx % STEP_VISUALS.length]}
                          alt={s.title}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Barra del passo: si riempie da sinistra mentre lo scroll attraversa il passo. */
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
      className="mt-2.5 h-[3px] w-full overflow-hidden rounded-full surface-tint-soft"
    >
      <motion.div
        className="h-full w-full origin-left rounded-full bg-brand-500"
        style={{ scaleX }}
      />
    </div>
  );
}

/** Cornice comune delle miniature: barra del titolo + area contenuto. */
function StepMock({
  index,
  title,
  demo,
  result,
  agents,
}: {
  index: number;
  title: string;
  demo: DemoCopy;
  result: string;
  agents: Agent[];
}) {
  return (
    <div
      aria-hidden
      className="absolute inset-0 flex flex-col surface-base"
    >
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-line-hair px-4">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
        <p className="truncate text-[11px] font-semibold text-[var(--ink)]">{title}</p>
      </div>
      <div className="flex min-h-0 flex-1 items-center p-3 sm:p-5">
        {index === 0 && <PickMock agents={agents} />}
        {index === 1 && <ConnectMock />}
        {index === 2 && <ChatMock demo={demo} result={result} />}
        {index === 3 && <DashboardMock />}
      </div>
    </div>
  );
}

function PickMock({ agents }: { agents: Agent[] }) {
  return (
    <div className="grid w-full grid-cols-2 gap-2.5">
      {agents.map((agent, i) => {
        const selected = i === 0;
        return (
          <div
            key={agent.slug}
            className={`flex items-center gap-2.5 rounded-lg border px-2.5 py-2.5 ${
              selected
                ? "border-brand-500/60 bg-brand-500/10"
                : "border-line-hair surface-tint-faint"
            }`}
          >
            <span
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-md ${
                selected
                  ? "bg-brand-500 text-white"
                  : "surface-tint-muted text-neutral-400"
              }`}
            >
              <AgentIcon icon={agent.icon} brand={agent.brand} size={15} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[11px] font-semibold text-[var(--ink)]">
                {agent.shortName}
              </span>
              <span className="mt-0.5 block text-[10px] tabular-nums text-[var(--ink-muted)]">
                {formatPrice(agent.priceCents / 100)}
              </span>
            </span>
            {selected && (
              <Check size={13} className="shrink-0 text-brand-300" />
            )}
          </div>
        );
      })}
    </div>
  );
}

const CONNECT_APPS = [
  { name: "Shopify", Icon: ShoppingBag },
  { name: "Gmail", Icon: Mail },
  { name: "Google Calendar", Icon: Calendar },
];

function ConnectMock() {
  return (
    <div className="w-full space-y-2">
      {CONNECT_APPS.map(({ name, Icon }) => (
        <div
          key={name}
          className="flex items-center gap-2.5 rounded-lg border border-line-hair surface-tint-faint px-3 py-2.5"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md surface-tint-muted text-[var(--ink-quiet)]">
            <Icon size={15} />
          </span>
          <span className="flex-1 truncate text-[11px] font-semibold text-[var(--ink)]">
            {name}
          </span>
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
            <Check size={11} />
          </span>
        </div>
      ))}
    </div>
  );
}

function ChatMock({ demo, result }: { demo: DemoCopy; result: string }) {
  return (
    <div className="w-full space-y-3">
      <div className="flex justify-end">
        <p className="max-w-[88%] rounded-2xl rounded-br-sm bg-brand-500 px-3 py-1.5 text-[11px] leading-5 text-[var(--ink)]">
          {demo.question}
        </p>
      </div>

      <div>
        <p className="text-[10px] font-medium text-[var(--ink-faint)]">
          {demo.bestSellers}
        </p>
        <ul className="mt-1.5 divide-y divide-line-hair rounded-lg border border-line-hair">
          {DEMO_PRODUCTS.map((product) => (
            <li
              key={product.name}
              className="flex items-center gap-2 px-2.5 py-1.5"
            >
              <span className="flex-1 truncate text-[11px] font-semibold text-[var(--ink)]">
                {product.name}
              </span>
              <span
                aria-hidden
                className="hidden h-1.5 w-14 overflow-hidden rounded-full surface-tint sm:block"
              >
                <span
                  className="block h-full rounded-full bg-brand-400/70"
                  style={{ width: `${product.share}%` }}
                />
              </span>
              <span className="w-8 text-end text-[11px] tabular-nums text-[var(--ink-muted)]">
                {product.price}
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-2 hidden rounded-lg border border-line-hair surface-tint-faint px-2.5 py-2 sm:block">
          <p className="text-[10px] leading-4 text-[var(--ink-muted)]">{result}</p>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-full surface-tint-muted px-2.5 py-1 text-[10px] font-semibold text-[var(--ink)]">
            {demo.cart}
            <ArrowRight size={10} />
          </span>
        </div>
      </div>
    </div>
  );
}

const STAT_ICONS = [
  { Icon: Users, value: "4" },
  { Icon: Activity, value: "128" },
  { Icon: Zap, value: "1K" },
];

function DashboardMock() {
  return (
    <div className="w-full space-y-2.5">
      <div className="grid grid-cols-3 gap-2">
        {STAT_ICONS.map(({ Icon, value }, i) => (
          <div
            key={i}
            className="rounded-lg border border-line-hair surface-tint-faint px-2.5 py-2.5"
          >
            <Icon size={13} className="text-brand-400" />
            <p className="mt-2 text-base font-semibold tabular-nums text-[var(--ink)]">
              {value}
            </p>
          </div>
        ))}
      </div>
      <div className="flex h-20 items-end gap-1.5 rounded-lg border border-line-hair surface-tint-faint px-3 py-3 lg:h-24">
        {[38, 62, 48, 74, 58, 88, 70].map((height, i) => (
          <span
            key={i}
            className="flex-1 rounded-sm bg-brand-500/60"
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
    </div>
  );
}
