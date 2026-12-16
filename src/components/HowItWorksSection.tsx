"use client";
/**
 * Come funziona — quattro passi, una barra orizzontale che si riempie.
 *
 * Il blocco resta fermo al centro dello schermo mentre la pagina scorre
 * (track alto `steps × 70vh`, pannello `sticky`). In alto una barra orizzontale
 * si riempie da sinistra a destra con lo scroll, attraversando un nodo per
 * passo; sotto restano sempre in vista l'immagine del passo attivo, il suo
 * titolo e il suo testo.
 *
 * Ogni passo ha un breve video registrato in
 * `public/how-it-works/<lingua>/step-1.mp4` … `step-4.mp4` (e `-mobile.mp4`,
 * composti in quadrato per il telefono): parte da capo
 * quando il passo diventa attivo e si ferma sull'ultimo fotogramma. Sotto il
 * video resta la miniatura statica costruita qui sotto: la vede chi ha
 * "riduci movimento" attivo e chiunque finché il video non è pronto.
 */
import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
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
import { t } from "@/lib/i18n/interpolate";
import {
  AGENTS,
  AVAILABLE_AGENTS,
  localizeAgent,
  formatAgentPriceRange,
  type Agent,
} from "@/lib/agents";
import { formatPrice } from "@/lib/format";
import AgentIcon from "./AgentIcon";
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

// Lingue con i video registrati; le altre usano quelli in inglese, come
// `demoCopy` e i testi della sezione che ricadono sull'inglese.
const VIDEO_LOCALES = ["it", "en", "es", "de", "fr"];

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
  const reduceMotion = useReducedMotion();
  // I video si scaricano solo quando la sezione si avvicina allo schermo.
  const nearView = useInView(trackRef, { once: true, margin: "600px 0px" });
  const inView = useInView(trackRef);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const videoLang = VIDEO_LOCALES.includes(locale) ? locale : "en";

  useEffect(() => {
    videoRefs.current.forEach((video, idx) => {
      if (!video) return;
      if (idx === active && inView) {
        video.currentTime = 0;
        // play() può essere rifiutato (risparmio energetico): resta la miniatura.
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [active, inView, nearView]);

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
            <div className="relative mx-auto mb-8 w-full max-w-4xl px-4 sm:mb-10 sm:px-0">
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
                          } ${isActive ? "shadow-[0_0_0_4px_rgba(46, 155, 247,0.18)]" : ""}`}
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

            {/* Pannello: immagine, titolo e testo del passo attivo. */}
            <div className="mx-auto max-w-4xl">
              <div className="relative aspect-square max-h-[calc(100dvh-20rem)] sm:aspect-[2/1] min-h-[170px] w-full overflow-hidden rounded-2xl border border-line bg-[var(--surface-raised)] shadow-xl shadow-black/20">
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
                    {nearView && !reduceMotion && (
                      <video
                        ref={(el) => {
                          videoRefs.current[idx] = el;
                        }}
                        aria-hidden
                        muted
                        playsInline
                        preload="auto"
                        className="absolute inset-0 h-full w-full object-cover"
                      >
                        {/* Sotto `sm` il riquadro è quadrato: video composto per il telefono, testo leggibile. */}
                        <source
                          media="(min-width: 640px)"
                          src={`/how-it-works/${videoLang}/step-${idx + 1}.mp4`}
                          type="video/mp4"
                        />
                        <source
                          src={`/how-it-works/${videoLang}/step-${idx + 1}-mobile.mp4`}
                          type="video/mp4"
                        />
                      </video>
                    )}
                  </div>
                ))}
              </div>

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
