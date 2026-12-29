"use client";

/**
 * Dock di navigazione in basso, alla maniera del Dock del Mac: icone a
 * piastrella colorata che si ingrandiscono avvicinando il puntatore.
 * L'ingrandimento c'è solo con un mouse vero; con "riduci movimento" segue
 * il puntatore senza l'effetto molla. Usa solo transform, calcolati dalle
 * posizioni a riposo (vedi lib/dock-layout.ts): le icone non si ridispongono
 * a ogni movimento del mouse. Sotto lg le prime quattro voci restano
 * nella barra e "Menu" apre la griglia con tutte: una fila da scorrere
 * nascondeva più di metà delle sezioni.
 * Con la tastiera l'icona a fuoco si ingrandisce come al passaggio del mouse.
 */
import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { LayoutGrid, X, type LucideIcon } from "@/components/icons";
import { DOCK_BASE as BASE, dockLayout, type DockSlot } from "@/lib/dock-layout";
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

/** Voci sempre visibili nella barra sotto lg; le altre stanno in "Menu". */
const BAR_ITEMS = 4;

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
  const { dict } = useLanguage();
  const [open, setOpen] = useState(false);
  const all = groups.flat();
  const bar = all.slice(0, BAR_ITEMS);
  const hidden = all.slice(BAR_ITEMS);
  const hiddenBadge = hidden.reduce((sum, item) => sum + (item.badge ?? 0), 0);
  const closeMenu = () => setOpen(false);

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
                <DockIcon item={item} onNavigate={closeMenu} />
              </li>
            ))}
          </ul>
        </>
      )}
      <ul className="pointer-events-auto relative grid w-full max-w-md grid-cols-5 rounded-[22px] border border-line surface-glass-80 px-1 pb-1.5 pt-2 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.45)] backdrop-blur-2xl lg:hidden">
        {bar.map((item) => (
          <li key={item.href} className="flex min-w-0 justify-center">
            <DockIcon item={item} onNavigate={closeMenu} />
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
      <DesktopDock groups={groups} />
    </nav>
  );
}

const POINTER_SPRING = { stiffness: 900, damping: 60, mass: 0.6 };
const AMOUNT_SPRING = { stiffness: 320, damping: 32, mass: 0.7 };

function DesktopDock({ groups }: { groups: DockItem[][] }) {
  const reduce = useReducedMotion();
  const magnify = useFinePointer();
  const barRef = useRef<HTMLUListElement>(null);
  const slots = useRef<DockSlot[]>([]);
  const barLeft = useRef(0);
  const pointer = useSpring(0, POINTER_SPRING);
  /** Da 0 (a riposo) a 1 (ingrandimento pieno): entrata e uscita morbide. */
  const amount = useSpring(0, AMOUNT_SPRING);
  const layout = useTransform([pointer, amount], ([x, a]: number[]) => dockLayout(slots.current, x, a));
  const left = useTransform(layout, (l) => -l.growLeft);
  const right = useTransform(layout, (l) => -l.growRight);

  // Se con tutti i nomi la barra esce dallo schermo (finestre strette, lingue
  // con parole lunghe) restano le icone: il nome compare al passaggio.
  useLayoutEffect(() => {
    const fit = () => {
      const bar = barRef.current;
      if (!bar) return;
      bar.removeAttribute("data-compact");
      bar.toggleAttribute("data-compact", bar.scrollWidth > bar.clientWidth);
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [groups]);

  /** Le posizioni a riposo si leggono una volta, quando il puntatore entra. */
  const measure = () => {
    const bar = barRef.current;
    if (!bar) return;
    barLeft.current = bar.getBoundingClientRect().left + bar.clientLeft;
    slots.current = Array.from(bar.querySelectorAll<HTMLElement>("[data-dock-slot]"), (el) => ({
      left: el.offsetLeft,
      width: el.offsetWidth,
    }));
  };
  const show = (x: number) => {
    // Da fermo si parte già dal punto giusto, senza attraversare la barra.
    if (reduce || amount.get() < 0.01) pointer.jump(x);
    else pointer.set(x);
    if (reduce) amount.jump(1);
    else amount.set(1);
  };
  const hide = () => (reduce ? amount.jump(0) : amount.set(0));
  const focusIn = (e: FocusEvent<HTMLElement>) => {
    if (!magnify || !e.target.matches(":focus-visible")) return;
    measure();
    const index = Array.from(e.currentTarget.querySelectorAll("a")).findIndex((link) => link.contains(e.target));
    const slot = slots.current[index];
    if (slot) show(slot.left + slot.width / 2);
  };

  return (
    <ul
      ref={barRef}
      onMouseEnter={measure}
      onMouseMove={(e) => magnify && show(e.clientX - barLeft.current)}
      onMouseLeave={hide}
      onFocus={focusIn}
      onBlur={hide}
      className="group/dock pointer-events-auto relative hidden h-[84px] max-w-full items-end gap-1.5 px-2.5 pb-2 lg:flex"
    >
      <motion.li
        aria-hidden
        role="presentation"
        style={{ left, right }}
        className="absolute inset-y-0 rounded-[22px] border border-line surface-glass-80 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.45)] backdrop-blur-2xl"
      />
      {groups.map((group, g) => {
        const first = groups.slice(0, g).flat().length;
        return (
          <li key={g} className="flex items-end gap-1.5">
            {g > 0 && <DockDivider layout={layout} index={first} />}
            <ul className="flex items-end gap-1.5">
              {group.map((item, i) => (
                <li key={item.href} data-dock-slot className="flex">
                  <DockIcon item={item} layout={layout} index={first + i} />
                </li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

type DockMotion = MotionValue<ReturnType<typeof dockLayout>>;

function DockDivider({ layout, index }: { layout: DockMotion; index: number }) {
  const x = useTransform(layout, (l) => l.icons[index]?.before ?? 0);
  return (
    <motion.span aria-hidden style={{ x }} className="relative mx-1 mb-[26px] h-10 w-px self-end bg-[var(--line,rgba(127,127,127,0.25))]" />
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
      className={`mt-1 line-clamp-2 max-w-full px-0.5 text-center text-[11px] leading-[14px] [overflow-wrap:anywhere] lg:block lg:max-w-none lg:whitespace-nowrap lg:leading-4 group-data-[compact]/dock:flex group-data-[compact]/dock:w-0 group-data-[compact]/dock:justify-center group-data-[compact]/dock:overflow-visible group-data-[compact]/dock:px-0 group-data-[compact]/dock:opacity-0 group-hover:!opacity-100 group-focus-visible:!opacity-100 ${
        active ? "font-semibold text-[var(--ink)]" : "text-[var(--ink-muted)] group-hover:text-[var(--ink)]"
      }`}
    >
      {children}
    </span>
  );
}

function DockIcon({
  item,
  layout,
  index = 0,
  onNavigate,
}: {
  item: DockItem;
  /** Solo nella barra desktop: senza, l'icona resta ferma. */
  layout?: DockMotion;
  index?: number;
  onNavigate?: () => void;
}) {
  const still = useMotionValue(dockLayout([], 0, 0));
  const x = useTransform(layout ?? still, (l) => l.icons[index]?.shift ?? 0);
  const scale = useTransform(layout ?? still, (l) => l.icons[index]?.scale ?? 1);
  const Icon = item.icon;

  return (
    <motion.span style={{ x }} className="relative flex min-w-0 max-w-full">
      <Link
        href={item.href}
        aria-current={item.active ? "page" : undefined}
        aria-label={item.badge ? `${item.label} (${item.badge})` : item.label}
        data-onboard={item.onboard}
        onClick={onNavigate}
        className="dock-item group relative flex min-w-0 max-w-full flex-col items-center rounded-2xl outline-none max-lg:focus-visible:ring-2 max-lg:focus-visible:ring-brand-400"
      >
        <motion.span style={{ scale, transformOrigin: "50% 100%" }} className="block">
          <span
            style={{
              width: BASE,
              height: BASE,
              ["--dock-face-top" as string]: item.tint[0],
              ["--dock-face-bottom" as string]: item.tint[1],
            }}
            className="dock-tile relative flex items-center justify-center rounded-[26%]"
          >
            {Icon ? <Icon className="dock-glyph h-6 w-6" strokeWidth={2.25} aria-hidden /> : item.art}
            <DockBadge count={item.badge} />
          </span>
        </motion.span>
        <DockLabel active={item.active}>{item.label}</DockLabel>
        {/* Il punto sotto l'icona indica la sezione aperta, come le app attive del Mac. */}
        <span
          aria-hidden
          className={`absolute -bottom-1.5 hidden h-1 w-1 rounded-full bg-[var(--ink)] lg:block ${item.active ? "opacity-70" : "opacity-0"}`}
        />
      </Link>
    </motion.span>
  );
}
