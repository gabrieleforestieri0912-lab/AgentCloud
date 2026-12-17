"use client";

/**
 * Dock di navigazione in basso, alla maniera del Dock del Mac: icone a
 * piastrella colorata che si ingrandiscono avvicinando il puntatore.
 * L'ingrandimento c'è solo con un mouse vero; con "riduci movimento" segue
 * il puntatore senza l'effetto molla. Su touch il dock scorre in orizzontale
 * a dimensione fissa.
 * Con la tastiera l'icona a fuoco si ingrandisce come al passaggio del mouse.
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import type { LucideIcon } from "lucide-react";

export type DockItem = {
  href: string;
  label: string;
  icon?: LucideIcon;
  /** Contenuto della piastrella al posto dell'icona (per esempio il logo). */
  art?: ReactNode;
  /** Due colori del gradiente della piastrella, dall'alto in basso. */
  tint: readonly [string, string];
  active?: boolean;
  badge?: number;
  onboard?: string;
};

const BASE = 48;
const PEAK = 78;
/** Distanza dal puntatore (px) entro cui le icone vicine crescono. */
const REACH = 150;

function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)");
    const update = () => setFine(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return fine;
}

export default function Dock({
  groups,
  label,
  onboard,
}: {
  groups: DockItem[][];
  label: string;
  onboard?: string;
}) {
  const pointerX = useMotionValue(Infinity);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const magnify = fine;

  return (
    <nav
      aria-label={label}
      data-onboard={onboard}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-header flex justify-center px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] lg:pb-3"
    >
      <ul
        onMouseMove={(e) => magnify && pointerX.set(e.clientX)}
        onMouseLeave={() => pointerX.set(Infinity)}
        className="dock-bar pointer-events-auto relative flex max-w-full items-end gap-1 overflow-x-auto rounded-[22px] border border-line surface-glass-80 px-2 py-1.5 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.45)] backdrop-blur-2xl [scrollbar-width:none] lg:h-[84px] lg:gap-1.5 lg:overflow-visible lg:px-2.5 lg:pb-2 lg:pt-0"
      >
        {groups.map((group, g) => (
          <li key={g} className="flex items-end gap-1 lg:gap-1.5">
            {g > 0 && <span aria-hidden className="mx-1 mb-[26px] hidden h-10 w-px self-end bg-[var(--line,rgba(127,127,127,0.25))] lg:block" />}
            {g > 0 && <span aria-hidden className="mx-0.5 h-8 w-px self-center bg-[var(--line,rgba(127,127,127,0.25))] lg:hidden" />}
            <ul className="flex items-end gap-1 lg:gap-1.5">
              {group.map((item) => (
                <li key={item.href} className="flex">
                  <DockIcon item={item} pointerX={pointerX} magnify={magnify} instant={!!reduce} />
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function DockIcon({
  item,
  pointerX,
  magnify,
  instant,
}: {
  item: DockItem;
  pointerX: MotionValue<number>;
  magnify: boolean;
  /** Senza molla: la dimensione segue il puntatore e basta. */
  instant: boolean;
}) {
  const ref = useRef<HTMLAnchorElement>(null);
  const distance = useTransform(pointerX, (x) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box || !Number.isFinite(x)) return Infinity;
    return x - (box.left + box.width / 2);
  });
  const target = useTransform(distance, [-REACH, 0, REACH], [BASE, PEAK, BASE], { clamp: true });
  const spring = useSpring(target, { mass: 0.1, stiffness: 190, damping: 14 });
  const live = instant ? target : spring;
  const glyph = useTransform(live, (s) => Math.round(s * 0.5));
  const size = magnify ? live : BASE;

  const focusIn = () => {
    if (!magnify || !ref.current) return;
    const box = ref.current.getBoundingClientRect();
    pointerX.set(box.left + box.width / 2);
  };

  const Icon = item.icon;

  return (
    <Link
      ref={ref}
      href={item.href}
      aria-current={item.active ? "page" : undefined}
      aria-label={item.badge ? `${item.label} (${item.badge})` : item.label}
      data-onboard={item.onboard}
      onFocus={focusIn}
      onBlur={() => pointerX.set(Infinity)}
      className="dock-item group relative flex flex-col items-center rounded-2xl outline-none"
    >
      <motion.span
        style={{ width: size, height: size, background: `linear-gradient(180deg, ${item.tint[0]}, ${item.tint[1]})` }}
        className="dock-tile relative flex items-center justify-center rounded-[26%] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),inset_0_-1px_0_rgba(0,0,0,0.12),0_4px_10px_-4px_rgba(15,23,42,0.5)] transition-[filter] group-active:brightness-90"
      >
        {Icon ? (
          <motion.span style={{ width: magnify ? glyph : 24, height: magnify ? glyph : 24 }} className="flex items-center justify-center">
            <Icon className="h-full w-full drop-shadow-[0_1px_1px_rgba(0,0,0,0.18)]" strokeWidth={2} aria-hidden />
          </motion.span>
        ) : (
          item.art
        )}
        {!!item.badge && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#ef3b30] px-1 text-[11px] font-bold tabular-nums text-white shadow-[0_0_0_2px_var(--surface-glass-80)]">
            {item.badge > 99 ? "99+" : item.badge}
          </span>
        )}
      </motion.span>
      <span
        className={`mt-1 hidden whitespace-nowrap px-0.5 text-[11px] leading-4 lg:block ${
          item.active ? "font-semibold text-[var(--ink)]" : "text-[var(--ink-muted)] group-hover:text-[var(--ink)]"
        }`}
      >
        {item.label}
      </span>
      {/* Il punto sotto l'icona indica la sezione aperta, come le app attive del Mac. */}
      <span
        aria-hidden
        className={`absolute -bottom-1 h-1 w-1 rounded-full bg-[var(--ink)] lg:-bottom-1.5 ${item.active ? "opacity-70" : "opacity-0"}`}
      />
    </Link>
  );
}
