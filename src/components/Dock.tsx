"use client";

/**
 * Dock di navigazione in basso, alla maniera del Dock del Mac: icone a
 * piastrella colorata che si ingrandiscono avvicinando il puntatore.
 * L'ingrandimento c'è solo con un mouse vero; con "riduci movimento" segue
 * il puntatore senza l'effetto molla. Sotto lg le prime quattro voci restano
 * nella barra e "Menu" apre la griglia con tutte: una fila da scorrere
 * nascondeva più di metà delle sezioni.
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
import { LayoutGrid, X, type LucideIcon } from "lucide-react";
import { useLanguage } from "./LanguageProvider";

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
/** Voci sempre visibili nella barra sotto lg; le altre stanno in "Menu". */
const BAR_ITEMS = 4;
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
  const { dict } = useLanguage();
  const [open, setOpen] = useState(false);
  const all = groups.flat();
  const bar = all.slice(0, BAR_ITEMS);
  const hidden = all.slice(BAR_ITEMS);
  const hiddenBadge = hidden.reduce((sum, item) => sum + (item.badge ?? 0), 0);
  const cell = { pointerX, magnify: false, instant: true, onNavigate: () => setOpen(false) };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <nav
      aria-label={label}
      data-onboard={onboard}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-header flex flex-col items-center px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] lg:pb-3"
    >
      {open && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label={dict.common.close}
            onClick={() => setOpen(false)}
            className="pointer-events-auto fixed inset-0 overlay-soft lg:hidden"
          />
          <ul
            id="dock-menu"
            className="menu-panel pointer-events-auto relative mb-2 grid max-h-[calc(100dvh-8rem)] w-full max-w-md grid-cols-4 gap-x-1 gap-y-3 overflow-y-auto overscroll-contain p-3 pt-4 lg:hidden"
          >
            {all.map((item) => (
              <li key={item.href} className="flex min-w-0 justify-center">
                <DockIcon item={item} {...cell} />
              </li>
            ))}
          </ul>
        </>
      )}
      <ul className="pointer-events-auto relative grid w-full max-w-md grid-cols-5 rounded-[22px] border border-line surface-glass-80 px-1 pb-1.5 pt-2 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.45)] backdrop-blur-2xl lg:hidden">
        {bar.map((item) => (
          <li key={item.href} className="flex min-w-0 justify-center">
            <DockIcon item={item} {...cell} />
          </li>
        ))}
        <li className="flex min-w-0 justify-center">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="dock-menu"
            aria-label={hiddenBadge ? `${dict.navbar.menu} (${hiddenBadge})` : dict.navbar.menu}
            onClick={() => setOpen((v) => !v)}
            className="dock-item relative flex w-full min-w-0 flex-col items-center rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          >
            <span
              style={{ width: BASE, height: BASE, ["--dock-face-top" as string]: "#b9bec7", ["--dock-face-bottom" as string]: "#6b7280" }}
              className="dock-tile relative flex items-center justify-center rounded-[26%]"
            >
              {open ? <X className="dock-glyph h-6 w-6" strokeWidth={2.25} aria-hidden /> : <LayoutGrid className="dock-glyph h-6 w-6" strokeWidth={2.25} aria-hidden />}
              <DockBadge count={hiddenBadge} />
            </span>
            <DockLabel active={hidden.some((item) => item.active)}>{dict.navbar.menu}</DockLabel>
          </button>
        </li>
      </ul>
      <ul
        onMouseMove={(e) => magnify && pointerX.set(e.clientX)}
        onMouseLeave={() => pointerX.set(Infinity)}
        className="dock-bar pointer-events-auto relative hidden h-[84px] max-w-full items-end gap-1.5 rounded-[22px] border border-line surface-glass-80 px-2.5 pb-2 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.45)] backdrop-blur-2xl lg:flex"
      >
        {groups.map((group, g) => (
          <li key={g} className="flex items-end gap-1.5">
            {g > 0 && <span aria-hidden className="mx-1 mb-[26px] h-10 w-px self-end bg-[var(--line,rgba(127,127,127,0.25))]" />}
            <ul className="flex items-end gap-1.5">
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

function DockBadge({ count }: { count?: number }) {
  if (!count) return null;
  return (
    <span className="dock-badge absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold tabular-nums">
      {count > 99 ? "99+" : count}
    </span>
  );
}

function DockLabel({ active, children }: { active?: boolean; children: ReactNode }) {
  return (
    <span
      className={`mt-1 line-clamp-2 max-w-full px-0.5 text-center text-[11px] leading-[14px] [overflow-wrap:anywhere] lg:block lg:max-w-none lg:whitespace-nowrap lg:leading-4 ${
        active ? "font-semibold text-[var(--ink)]" : "text-[var(--ink-muted)] group-hover:text-[var(--ink)]"
      }`}
    >
      {children}
    </span>
  );
}

function DockIcon({
  item,
  pointerX,
  magnify,
  instant,
  onNavigate,
}: {
  item: DockItem;
  pointerX: MotionValue<number>;
  magnify: boolean;
  /** Senza molla: la dimensione segue il puntatore e basta. */
  instant: boolean;
  onNavigate?: () => void;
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
      onClick={onNavigate}
      onFocus={focusIn}
      onBlur={() => pointerX.set(Infinity)}
      className="dock-item group relative flex min-w-0 max-w-full flex-col items-center rounded-2xl outline-none max-lg:focus-visible:ring-2 max-lg:focus-visible:ring-brand-400"
    >
      <motion.span
        style={{
          width: size,
          height: size,
          ["--dock-face-top" as string]: item.tint[0],
          ["--dock-face-bottom" as string]: item.tint[1],
        }}
        className="dock-tile relative flex items-center justify-center rounded-[26%]"
      >
        {Icon ? (
          <motion.span style={{ width: magnify ? glyph : 24, height: magnify ? glyph : 24 }} className="flex items-center justify-center">
            <Icon className="dock-glyph h-full w-full" strokeWidth={2.25} aria-hidden />
          </motion.span>
        ) : (
          item.art
        )}
        <DockBadge count={item.badge} />
      </motion.span>
      <DockLabel active={item.active}>{item.label}</DockLabel>
      {/* Il punto sotto l'icona indica la sezione aperta, come le app attive del Mac. */}
      <span
        aria-hidden
        className={`absolute -bottom-1.5 hidden h-1 w-1 rounded-full bg-[var(--ink)] lg:block ${item.active ? "opacity-70" : "opacity-0"}`}
      />
    </Link>
  );
}
