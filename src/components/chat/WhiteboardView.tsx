"use client";

/**
 * Lavagna modificabile nel pannello dell'artefatto: si trascina lo sfondo per
 * muoversi, gli elementi per spostarli, doppio clic per scrivere. Le modifiche
 * restano una bozza finché "Salva" non le trasforma in una nuova versione.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { Circle, Maximize2, Spline, Square, StickyNote, Trash2, Type } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import { zoomAt, type BoardView } from "@/lib/create/board";
import { whiteboardCopy } from "@/lib/i18n/whiteboard";
import {
  BOARD_COLORS,
  BOARD_SIZE,
  MAX_BOARD_ITEMS,
  boardBounds,
  linkLine,
  parseWhiteboard,
  serializeWhiteboard,
  type BoardColor,
  type BoardItemKind,
  type Whiteboard,
  type WhiteboardItem,
} from "@/lib/whiteboard";

const ADD: { kind: BoardItemKind; Icon: typeof Square }[] = [
  { kind: "note", Icon: StickyNote },
  { kind: "box", Icon: Square },
  { kind: "circle", Icon: Circle },
  { kind: "text", Icon: Type },
];

const TOOL =
  "inline-flex h-8 min-w-8 items-center justify-center rounded-lg px-1.5 text-[var(--ink-quiet)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-brand-500 disabled:opacity-40";

function fitView(board: Whiteboard, w: number, h: number): BoardView {
  const b = boardBounds(board.items);
  const zoom = Math.min(1.2, Math.max(0.2, Math.min(w / b.w, h / b.h)));
  return { zoom, x: (w - b.w * zoom) / 2 - b.x * zoom, y: (h - b.h * zoom) / 2 - b.y * zoom };
}

export default function WhiteboardView({ content, onSave }: { content: string; onSave?: (content: string) => void }) {
  const { locale } = useLanguage();
  const copy = whiteboardCopy(locale);
  const original = useMemo(() => parseWhiteboard(content), [content]);
  const [draft, setDraft] = useState<Whiteboard | null>(null);
  const board = draft ?? original;
  const [view, setView] = useState<BoardView>({ x: 0, y: 0, zoom: 1 });
  const [selected, setSelected] = useState<string | null>(null);
  const [writing, setWriting] = useState<string | null>(null);
  const [linking, setLinking] = useState(false);
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string | null; px: number; py: number; x: number; y: number } | null>(null);

  const fit = (b: Whiteboard) => {
    const box = area.current?.getBoundingClientRect();
    if (box) setView(fitView(b, box.width, box.height));
  };
  useEffect(() => {
    // La misura dell'area esiste solo dopo il montaggio.
    const box = area.current?.getBoundingClientRect();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (box && original) setView(fitView(original, box.width, box.height));
  }, [original]);

  // React registra `wheel` come passivo: per fermare lo scorrimento della pagina serve il listener nativo.
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const box = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) setView((v) => zoomAt(v, v.zoom * Math.exp(-e.deltaY / 300), e.clientX - box.left, e.clientY - box.top));
      else setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  if (!board) return <pre className="whitespace-pre-wrap p-4 font-mono text-xs text-[var(--ink-muted)]">{content}</pre>;

  const byId = new Map(board.items.map((i) => [i.id, i]));
  const current = selected ? byId.get(selected) : undefined;
  const patch = (id: string, change: Partial<WhiteboardItem>) =>
    setDraft({ ...board, items: board.items.map((i) => (i.id === id ? { ...i, ...change } : i)) });

  const add = (kind: BoardItemKind) => {
    const box = area.current?.getBoundingClientRect();
    const size = BOARD_SIZE[kind];
    const id = `item-${crypto.randomUUID().slice(0, 8)}`;
    // Uno spostamento a ogni aggiunta: due foglietti nuovi non si coprono.
    const step = (board.items.length % 6) * 24;
    const item: WhiteboardItem = {
      id,
      kind,
      text: "",
      color: kind === "note" ? "yellow" : "blue",
      x: Math.round(((box?.width ?? 600) / 2 - view.x) / view.zoom - size.w / 2 + step),
      y: Math.round(((box?.height ?? 400) / 2 - view.y) / view.zoom - size.h / 2 + step),
      ...size,
    };
    setDraft({ ...board, items: [...board.items, item] });
    setSelected(id);
    setWriting(id);
  };

  const remove = (id: string) => {
    setDraft({ items: board.items.filter((i) => i.id !== id), links: board.links.filter((l) => l.from !== id && l.to !== id) });
    setSelected(null);
  };

  const pick = (id: string) => {
    if (linking && selected && selected !== id) {
      const same = (l: { from: string; to: string }) => l.from === selected && l.to === id;
      setDraft({ ...board, links: board.links.some(same) ? board.links.filter((l) => !same(l)) : [...board.links, { from: selected, to: id }] });
      setLinking(false);
      return;
    }
    setSelected(id);
  };

  const onItemKey = (e: React.KeyboardEvent, item: WhiteboardItem) => {
    if (writing) return;
    const move = { ArrowLeft: [-10, 0], ArrowRight: [10, 0], ArrowUp: [0, -10], ArrowDown: [0, 10] }[e.key];
    if (move) patch(item.id, { x: item.x + move[0], y: item.y + move[1] });
    else if (e.key === "Delete" || e.key === "Backspace") remove(item.id);
    else if (e.key === "Enter") setWriting(item.id);
    else if (e.key === " ") pick(item.id);
    else return;
    e.preventDefault();
  };

  return (
    <div className="flex h-full min-h-80 flex-col gap-2">
      <div role="toolbar" aria-label={copy.name} className="flex flex-wrap items-center gap-0.5 rounded-xl border border-line-hair surface-raised p-1">
        {ADD.map(({ kind, Icon }) => (
          <button key={kind} type="button" className={TOOL} disabled={board.items.length >= MAX_BOARD_ITEMS} onClick={() => add(kind)} aria-label={copy[kind]} title={copy[kind]}>
            <Icon size={16} aria-hidden />
          </button>
        ))}
        <span className="mx-1 h-5 w-px bg-[var(--line)]" aria-hidden />
        <button
          type="button"
          className={`${TOOL} ${linking ? "surface-tint-soft text-brand-400" : ""}`}
          disabled={!current}
          aria-pressed={linking}
          onClick={() => setLinking((v) => !v)}
          aria-label={copy.connect}
          title={copy.connect}
        >
          <Spline size={16} aria-hidden />
        </button>
        <button type="button" className={TOOL} disabled={!current} onClick={() => current && remove(current.id)} aria-label={copy.remove} title={copy.remove}>
          <Trash2 size={16} aria-hidden />
        </button>
        {current && current.kind !== "text" && (
          <span role="group" aria-label={copy.color} className="ms-1 flex items-center gap-1">
            {(Object.keys(BOARD_COLORS) as BoardColor[]).map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`${copy.color}: ${color}`}
                aria-pressed={current.color === color}
                onClick={() => patch(current.id, { color })}
                className={`h-5 w-5 rounded-full border border-black/15 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-500 ${current.color === color ? "ring-2 ring-brand-500" : ""}`}
                style={{ background: BOARD_COLORS[color].fill }}
              />
            ))}
          </span>
        )}
        <button type="button" className={`${TOOL} ms-auto`} onClick={() => fit(board)} aria-label={copy.fit} title={copy.fit}>
          <Maximize2 size={15} aria-hidden />
        </button>
        {onSave && (
          <button
            type="button"
            disabled={!draft}
            onClick={() => draft && onSave(serializeWhiteboard(draft))}
            className="ms-1 h-8 rounded-full bg-brand-600 px-3.5 text-xs font-bold text-white hover:bg-brand-500 disabled:opacity-40"
          >
            {copy.save}
          </button>
        )}
      </div>

      <div
        ref={area}
        className="relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden rounded-xl border border-line-hair surface-sunken active:cursor-grabbing"
        style={{
          backgroundImage: "radial-gradient(var(--line) 1px, transparent 1px)",
          backgroundSize: `${24 * view.zoom}px ${24 * view.zoom}px`,
          backgroundPosition: `${view.x}px ${view.y}px`,
        }}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("textarea")) return;
          const id = (e.target as HTMLElement).closest<HTMLElement>("[data-item]")?.dataset.item ?? null;
          if (id) pick(id);
          else {
            setSelected(null);
            setLinking(false);
          }
          const item = id ? byId.get(id) : null;
          drag.current = { id, px: e.clientX, py: e.clientY, x: item ? item.x : view.x, y: item ? item.y : view.y };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.px;
          const dy = e.clientY - d.py;
          if (!d.id) setView((v) => ({ ...v, x: d.x + dx, y: d.y + dy }));
          // Qualche pixel di tolleranza: un clic non deve spostare né creare una bozza.
          else if (Math.hypot(dx, dy) > 3) patch(d.id, { x: Math.round(d.x + dx / view.zoom), y: Math.round(d.y + dy / view.zoom) });
        }}
        onPointerUp={() => (drag.current = null)}
        onPointerCancel={() => (drag.current = null)}
        onDoubleClick={(e) => {
          const box = e.currentTarget.getBoundingClientRect();
          // Con la cattura del puntatore il bersaglio è l'area: si cerca l'elemento sotto il cursore.
          const x = (e.clientX - box.left - view.x) / view.zoom;
          const y = (e.clientY - box.top - view.y) / view.zoom;
          const hit = board.items.findLast((i) => x >= i.x && x <= i.x + i.w && y >= i.y && y <= i.y + i.h);
          if (hit) setWriting(hit.id);
        }}
      >
        <div className="absolute start-0 top-0 origin-top-left" dir="ltr" style={{ left: 0, transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}>
          {/* max-w-none: il contenitore è largo zero e il reset globale annullerebbe le frecce. */}
          <svg className="pointer-events-none absolute max-w-none overflow-visible text-[var(--ink-muted)]" width="1" height="1" aria-hidden>
            <defs>
              <marker id="board-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
                <path d="M0 0L10 5L0 10z" fill="currentColor" />
              </marker>
            </defs>
            {board.links.map((link) => {
              const line = linkLine(byId.get(link.from)!, byId.get(link.to)!);
              return (
                <g key={`${link.from}-${link.to}`}>
                  <line {...line} stroke="currentColor" strokeWidth={2} markerEnd="url(#board-arrow)" />
                  {link.label && (
                    <text x={(line.x1 + line.x2) / 2} y={(line.y1 + line.y2) / 2 - 6} textAnchor="middle" fontSize={12} fill="currentColor">
                      {link.label}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          {board.items.map((item) => {
            const { fill, ink } = BOARD_COLORS[item.color];
            const plain = item.kind === "text";
            return (
              <div
                key={item.id}
                data-item={item.id}
                role="button"
                tabIndex={0}
                aria-label={`${copy[item.kind]}: ${item.text}`}
                aria-pressed={selected === item.id}
                onFocus={() => !linking && setSelected(item.id)}
                onKeyDown={(e) => onItemKey(e, item)}
                className={`absolute flex cursor-move select-none items-center justify-center p-2.5 text-center outline-none ${
                  item.kind === "circle" ? "rounded-full px-5" : item.kind === "box" ? "rounded-xl" : "rounded-[3px]"
                } ${item.kind === "note" ? "shadow-[0_6px_12px_-6px_rgb(0_0_0/0.45)]" : ""} ${
                  selected === item.id ? "ring-2 ring-brand-500 ring-offset-2 ring-offset-[var(--background)]" : ""
                }`}
                style={{ left: item.x, top: item.y, width: item.w, height: item.h, background: plain ? undefined : fill, color: plain ? "var(--ink)" : ink }}
              >
                {writing === item.id ? (
                  <textarea
                    autoFocus
                    defaultValue={item.text}
                    maxLength={600}
                    aria-label={copy[item.kind]}
                    onFocus={(e) => e.target.select()}
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      if (e.key === "Escape") e.currentTarget.blur();
                    }}
                    onBlur={(e) => {
                      if (e.target.value !== item.text) patch(item.id, { text: e.target.value });
                      setWriting(null);
                    }}
                    className={`h-full w-full resize-none bg-transparent text-center outline-none ${plain ? "text-xl font-bold" : "text-sm"}`}
                  />
                ) : (
                  <span className={`max-h-full overflow-hidden whitespace-pre-wrap break-words ${plain ? "text-xl font-bold leading-tight" : "text-sm leading-snug"}`}>
                    {item.text}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <p className="pointer-events-none absolute inset-x-0 bottom-2 text-center text-xs text-[var(--ink-muted)]" role={linking ? "status" : undefined}>
          {linking ? copy.connectHint : copy.help}
        </p>
      </div>
    </div>
  );
}
