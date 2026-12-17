"use client";

/**
 * Decorazioni ai lati dell'hero: due griglie di cerchi grigi chiari.
 * A sinistra alcuni cerchi mostrano le app collegabili, a destra gli agenti
 * con il loro nome in una pillola. Gli elementi restano fermi per un po',
 * poi a intervalli casuali uno sparisce e, appena finito, un altro (app o
 * agente diverso) spunta in un cerchio vuoto: la griglia "vive" senza mai
 * riempirsi.
 *
 * Solo decorative (aria-hidden, nessun puntatore) e solo su schermi larghi:
 * sotto `xl` non c'è spazio ai lati della colonna centrale. Lo stato
 * iniziale è fisso (uguale tra server e client, niente mismatch di
 * idratazione); la casualità parte dopo il montaggio. Animata anche con
 * "riduci movimento": è un cambio piccolo, scelto apposta.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import BrandLogo from "./BrandLogo";
import AgentIcon from "./AgentIcon";
import { useLanguage } from "./LanguageProvider";
import { AVAILABLE_AGENTS, localizeAgent, type Agent } from "@/lib/agents";

const COLS = 4;
const ROWS = 6;
const SLOTS = COLS * ROWS;
/** Cerchi pieni contemporaneamente per lato. */
const FILLED = 6;
/** Meno agenti: con le pillole distanziate resta posto per farli muovere. */
const FILLED_AGENTS = 4;
/** Pausa casuale tra un cambio e il successivo (alternando i due lati). */
const TICK_MIN_MS = 800;
const TICK_MAX_MS = 1600;
/** Durata dell'uscita: il nuovo elemento entra solo dopo. */
const EXIT_S = 0.25;

const APP_SLUGS = [
  "gmail", "googlesheets", "slack", "microsoftword", "googledocs", "whatsapp",
  "microsoftoutlook", "airtable", "dropbox", "googlecalendar", "shopify", "notion",
  "hubspot", "instagram", "stripe", "googledrive",
] as const;

/** Sfondi degli avatar degli agenti: solo toni della palette del brand. */
const AVATAR_BG = [
  "bg-[linear-gradient(135deg,var(--accent-from),var(--color-brand-600))]",
  "bg-[linear-gradient(135deg,var(--accent-to),var(--color-brand-500))]",
  "bg-[linear-gradient(135deg,var(--color-brand-500),var(--accent-from))]",
  "bg-[var(--accent-gradient)]",
];

/** Posizioni iniziali fisse: sparse, vicine alla colonna centrale. */
const LEFT_START = [3, 6, 11, 14, 19, 22];
const RIGHT_START = [0, 8, 13, 21];

/** Geometria della griglia (px): cerchio, passo tra colonne, margine interno. */
const CIRCLE = 56;
const PITCH = 72;
const PAD = 32;
/** Larghezza massima di una pillola col nome dell'agente (metà per lato). */
const PILL_HALF = 70;

type Side = "left" | "right";
type Placement = Record<number, number>; // slot → indice dell'elemento

function initialPlacement(slots: number[]): Placement {
  return Object.fromEntries(slots.map((slot, i) => [slot, i]));
}

function pick<T>(list: T[]): T {
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Cerchi in cui un elemento si vede per intero: fuori dalla sfumatura verso
 * il bordo dello schermo e, per gli agenti, con la pillola del nome dentro
 * la colonna laterale. Dipende dalla larghezza della finestra.
 */
function visibleSlots(side: Side, viewport: number): number[] {
  const width = Math.min(352, Math.max(0, (viewport - 896) / 2));
  const fade = width * 0.3;
  const slots: number[] = [];
  for (let slot = 0; slot < SLOTS; slot++) {
    const row = Math.floor(slot / COLS);
    const col = slot % COLS;
    const shift = row % 2 === 1 ? CIRCLE / 2 : 0;
    if (side === "left") {
      // Griglia ancorata a destra: la colonna 3 è la più vicina al centro.
      const right = width - PAD - (COLS - 1 - col) * PITCH + shift;
      if (right - CIRCLE >= fade && right <= width) slots.push(slot);
    } else {
      const center = PAD + col * PITCH + shift + CIRCLE / 2;
      if (center + PILL_HALF <= width - fade / 2) slots.push(slot);
    }
  }
  return slots;
}

/** Centro orizzontale del cerchio, con lo sfalsamento delle righe dispari. */
function centerX(slot: number): number {
  return (slot % COLS) * PITCH + (Math.floor(slot / COLS) % 2 === 1 ? CIRCLE / 2 : 0);
}

/**
 * Due agenti troppo vicini: nella stessa riga le pillole si toccherebbero,
 * nella riga sotto la pillola coprirebbe il cerchio dell'altro agente.
 */
function hasNeighbour(placement: Placement, slot: number): boolean {
  const row = Math.floor(slot / COLS);
  return Object.keys(placement).some((key) => {
    const other = Number(key);
    const dx = Math.abs(centerX(other) - centerX(slot));
    const rows = Math.abs(Math.floor(other / COLS) - row);
    return other !== slot && ((rows === 0 && dx < 2 * PILL_HALF) || (rows === 1 && dx < PILL_HALF + CIRCLE / 2));
  });
}

function freeSlots(p: Placement, allowed: number[], spaced: boolean): number[] {
  return allowed.filter((i) => !(i in p) && !(spaced && hasNeighbour(p, i)));
}

function unusedItems(p: Placement, itemCount: number): number[] {
  const used = new Set(Object.values(p));
  return Array.from({ length: itemCount }, (_, i) => i).filter((i) => !used.has(i));
}

/** Tiene solo i cerchi visibili e riempie fino a FILLED (FILLED_AGENTS per gli agenti). */
function fit(prev: Placement, allowed: number[], itemCount: number, spaced: boolean): Placement {
  const ok = new Set(allowed);
  const next: Placement = {};
  for (const [slot, item] of Object.entries(prev)) {
    if (ok.has(Number(slot))) next[Number(slot)] = item;
  }
  while (Object.keys(next).length < (spaced ? FILLED_AGENTS : FILLED)) {
    const empty = freeSlots(next, allowed, spaced);
    const unused = unusedItems(next, itemCount);
    if (!empty.length || !unused.length) break;
    next[pick(empty)] = pick(unused);
  }
  return next;
}

/** Sposta un elemento: uno sparisce, uno nuovo (non visibile) compare altrove. */
function shuffleOne(prev: Placement, allowed: number[], itemCount: number, spaced: boolean): Placement {
  const filled = Object.keys(prev).map(Number);
  if (!filled.length) return fit(prev, allowed, itemCount, spaced);
  const next = { ...prev };
  delete next[pick(filled)];
  const empty = freeSlots(next, allowed, spaced).filter((i) => !(i in prev));
  const unused = unusedItems(prev, itemCount);
  if (!empty.length || !unused.length) return prev;
  next[pick(empty)] = pick(unused);
  return next;
}

export default function HeroSideDecor() {
  const { locale } = useLanguage();
  const agents = useMemo(
    () => AVAILABLE_AGENTS.map((a) => localizeAgent(a, locale)),
    [locale],
  );
  const [left, setLeft] = useState<Placement>(() => initialPlacement(LEFT_START));
  const [right, setRight] = useState<Placement>(() => initialPlacement(RIGHT_START));
  const [allowed, setAllowed] = useState<{ left: number[]; right: number[] } | null>(null);

  // Cerchi visibili per la larghezza attuale, ricalcolati al ridimensionamento:
  // gli elementi finiti fuori vista lasciano il posto ad altri, visibili.
  const agentCount = agents.length;
  useEffect(() => {
    const measure = () => {
      const next = {
        left: visibleSlots("left", window.innerWidth),
        right: visibleSlots("right", window.innerWidth),
      };
      setAllowed(next);
      setLeft((p) => fit(p, next.left, APP_SLUGS.length, false));
      setRight((p) => fit(p, next.right, agentCount, true));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [agentCount]);

  useEffect(() => {
    if (!allowed) return;
    let side = 0;
    let id = 0;
    const tick = () => {
      if (document.visibilityState === "visible") {
        if (side % 2 === 0) setLeft((p) => shuffleOne(p, allowed.left, APP_SLUGS.length, false));
        else setRight((p) => shuffleOne(p, allowed.right, agentCount, true));
        side += 1;
      }
      id = window.setTimeout(tick, TICK_MIN_MS + Math.random() * (TICK_MAX_MS - TICK_MIN_MS));
    };
    id = window.setTimeout(tick, TICK_MAX_MS);
    return () => window.clearTimeout(id);
  }, [allowed, agentCount]);

  return (
    // "never": il MotionConfig globale toglierebbe la scala con "riduci movimento".
    <MotionConfig reducedMotion="never">
    <div aria-hidden className="pointer-events-none absolute inset-0 hidden xl:block">
      <SideGrid side="left" placement={left} render={(i) => <AppBubble slug={APP_SLUGS[i]} />} />
      <SideGrid
        side="right"
        placement={right}
        render={(i) => (agents[i] ? <AgentBubble agent={agents[i]} tone={i} /> : null)}
      />
    </div>
    </MotionConfig>
  );
}

function SideGrid({
  side,
  placement,
  render,
}: {
  side: Side;
  placement: Placement;
  render: (item: number) => ReactNode;
}) {
  // La griglia è ancorata verso la colonna centrale e tagliata dal bordo
  // dello schermo, come se continuasse oltre.
  const position =
    side === "left"
      ? "left-0 justify-end [mask-image:linear-gradient(to_right,transparent,black_35%)]"
      : "right-0 justify-start [mask-image:linear-gradient(to_left,transparent,black_35%)]";
  return (
    <div
      className={`absolute top-[42%] flex w-[calc((100%-56rem)/2)] max-w-[22rem] -translate-y-1/2 overflow-hidden ${position}`}
    >
      <div className="grid shrink-0 grid-cols-4 gap-x-4 gap-y-5 px-8 py-8">
        {Array.from({ length: SLOTS }, (_, slot) => {
          const row = Math.floor(slot / COLS);
          const item = placement[slot];
          return (
            <div
              key={slot}
              // Righe alterne sfalsate di mezzo cerchio: trama a nido d'ape.
              className={`relative h-14 w-14 rounded-full surface-raised ring-1 ring-[var(--line)] ${
                row % 2 === 1 ? "translate-x-1/2" : ""
              } ${item !== undefined ? "z-10" : ""}`}
            >
              <AnimatePresence>
                {item !== undefined && (
                  <motion.div
                    key={`${slot}-${item}`}
                    className="absolute inset-0"
                    initial={{ opacity: 0, scale: 0.3 }}
                    // Entra dopo l'uscita dell'altro, con un piccolo rimbalzo.
                    animate={{
                      opacity: 1,
                      scale: 1,
                      transition: { delay: EXIT_S + 0.05, duration: 0.4, ease: [0.34, 1.56, 0.64, 1] },
                    }}
                    exit={{ opacity: 0, scale: 0.3, transition: { duration: EXIT_S, ease: "easeIn" } }}
                  >
                    {render(item)}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AppBubble({ slug }: { slug: string }) {
  return (
    <div className="flex h-full w-full items-center justify-center rounded-full bg-[var(--logo-tile)] shadow-[0_6px_18px_-6px_var(--overlay)]">
      <BrandLogo slug={slug} size={26} className="h-[26px] w-[26px]" />
    </div>
  );
}

function AgentBubble({ agent, tone }: { agent: Agent; tone: number }) {
  return (
    <div className="relative h-full w-full">
      <div
        className={`flex h-full w-full items-center justify-center rounded-full text-[var(--accent-ink)] shadow-[0_8px_20px_-6px_color-mix(in_srgb,var(--accent-from)_55%,transparent)] ring-2 ring-[var(--surface)] ${
          AVATAR_BG[tone % AVATAR_BG.length]
        }`}
      >
        <AgentIcon icon={agent.icon} brand={agent.brand} size={24} className="text-[var(--accent-ink)]" />
      </div>
      <span className="absolute left-1/2 top-full z-10 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-full surface-raised px-2.5 py-1 text-[11px] font-medium leading-none text-[var(--ink-quiet)] ring-1 ring-[var(--line)]">
        {agent.shortName}
      </span>
    </div>
  );
}
