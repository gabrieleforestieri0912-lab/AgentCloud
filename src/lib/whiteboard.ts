/**
 * Lavagna (artefatto `board`): un JSON con elementi e frecce, scritto
 * dall'agente e modificato a mano dall'utente nel pannello.
 * Puro: niente DOM né React, testato in whiteboard.test.ts.
 */

export const BOARD_KINDS = ["note", "box", "circle", "text"] as const;
export type BoardItemKind = (typeof BOARD_KINDS)[number];

/** Foglietti: sfondo e inchiostro restano gli stessi in chiaro e scuro, come la carta. */
export const BOARD_COLORS = {
  yellow: { fill: "#ffe08a", ink: "#4a3500" },
  blue: { fill: "#a9d7ff", ink: "#0b3558" },
  green: { fill: "#b4e6b0", ink: "#14431a" },
  pink: { fill: "#ffc0d6", ink: "#5c1231" },
  violet: { fill: "#d5c6ff", ink: "#33206b" },
  gray: { fill: "#e3e6ec", ink: "#262b36" },
} as const;
export type BoardColor = keyof typeof BOARD_COLORS;

export type WhiteboardItem = {
  id: string;
  kind: BoardItemKind;
  text: string;
  color: BoardColor;
  x: number;
  y: number;
  w: number;
  h: number;
};
export type WhiteboardLink = { from: string; to: string; label?: string };
export type Whiteboard = { items: WhiteboardItem[]; links: WhiteboardLink[] };

export const MAX_BOARD_ITEMS = 200;
const MAX_TEXT = 600;
const PER_ROW = 4;

export const BOARD_SIZE: Record<BoardItemKind, { w: number; h: number }> = {
  note: { w: 190, h: 130 },
  box: { w: 200, h: 90 },
  circle: { w: 140, h: 140 },
  text: { w: 260, h: 48 },
};

const within = (value: unknown, min: number, max: number): number | null =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : null;

/**
 * Legge una lavagna scritta dal modello o dall'utente. `null` se non è una
 * lavagna; elementi senza posizione vanno in griglia, frecce orfane spariscono.
 */
export function parseWhiteboard(content: string): Whiteboard | null {
  let raw: unknown;
  try {
    raw = JSON.parse(content);
  } catch {
    return null;
  }
  const source = raw as { items?: unknown; links?: unknown } | null;
  if (!source || !Array.isArray(source.items)) return null;

  const items: WhiteboardItem[] = [];
  const ids = new Set<string>();
  for (const entry of source.items.slice(0, MAX_BOARD_ITEMS)) {
    if (!entry || typeof entry !== "object") continue;
    const e = entry as Record<string, unknown>;
    const kind = BOARD_KINDS.find((k) => k === e.kind) ?? "note";
    const id = typeof e.id === "string" && e.id && !ids.has(e.id) ? e.id : `item-${items.length + 1}-${ids.size}`;
    ids.add(id);
    const index = items.length;
    items.push({
      id,
      kind,
      text: String(e.text ?? "").slice(0, MAX_TEXT),
      color: typeof e.color === "string" && Object.hasOwn(BOARD_COLORS, e.color) ? (e.color as BoardColor) : kind === "note" ? "yellow" : "blue",
      x: within(e.x, -20_000, 20_000) ?? (index % PER_ROW) * 240,
      y: within(e.y, -20_000, 20_000) ?? Math.floor(index / PER_ROW) * 180,
      w: within(e.w, 60, 900) ?? BOARD_SIZE[kind].w,
      h: within(e.h, 32, 900) ?? BOARD_SIZE[kind].h,
    });
  }

  const links: WhiteboardLink[] = [];
  for (const entry of Array.isArray(source.links) ? source.links : []) {
    const l = entry as { from?: unknown; to?: unknown; label?: unknown } | null;
    if (!l || typeof l.from !== "string" || typeof l.to !== "string") continue;
    if (l.from === l.to || !ids.has(l.from) || !ids.has(l.to)) continue;
    links.push({ from: l.from, to: l.to, ...(typeof l.label === "string" && l.label ? { label: l.label.slice(0, 80) } : {}) });
  }
  return { items, links };
}

export function serializeWhiteboard(board: Whiteboard): string {
  return JSON.stringify(board, null, 1);
}

/** Rettangolo che contiene tutto, con un margine. */
export function boardBounds(items: WhiteboardItem[], margin = 40): { x: number; y: number; w: number; h: number } {
  if (!items.length) return { x: 0, y: 0, w: 800, h: 500 };
  const x = Math.min(...items.map((i) => i.x)) - margin;
  const y = Math.min(...items.map((i) => i.y)) - margin;
  return {
    x,
    y,
    w: Math.max(...items.map((i) => i.x + i.w)) + margin - x,
    h: Math.max(...items.map((i) => i.y + i.h)) + margin - y,
  };
}

/** Punto del bordo di `item` nella direzione di (tx, ty): lì si attacca la freccia. */
function edgePoint(item: WhiteboardItem, tx: number, ty: number): { x: number; y: number } {
  const cx = item.x + item.w / 2;
  const cy = item.y + item.h / 2;
  const dx = tx - cx;
  const dy = ty - cy;
  if (!dx && !dy) return { x: cx, y: cy };
  const k =
    item.kind === "circle"
      ? 1 / Math.hypot(dx / (item.w / 2), dy / (item.h / 2))
      : 1 / Math.max(Math.abs(dx) / (item.w / 2), Math.abs(dy) / (item.h / 2));
  return { x: cx + dx * k, y: cy + dy * k };
}

export function linkLine(from: WhiteboardItem, to: WhiteboardItem): { x1: number; y1: number; x2: number; y2: number } {
  const a = edgePoint(from, to.x + to.w / 2, to.y + to.h / 2);
  const b = edgePoint(to, from.x + from.w / 2, from.y + from.h / 2);
  return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
}

const escapeXml = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function wrapText(text: string, perLine: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(" ")) {
      if (line && line.length + word.length + 1 > perLine) {
        lines.push(line);
        line = word;
      } else line = line ? `${line} ${word}` : word;
    }
    lines.push(line);
  }
  return lines;
}

/** Immagine SVG della lavagna: è il file che si scarica. */
export function whiteboardToSvg(board: Whiteboard): string {
  const b = boardBounds(board.items);
  const byId = new Map(board.items.map((i) => [i.id, i]));
  const links = board.links
    .map((link) => {
      const line = linkLine(byId.get(link.from)!, byId.get(link.to)!);
      const label = link.label
        ? `<text x="${(line.x1 + line.x2) / 2}" y="${(line.y1 + line.y2) / 2 - 6}" text-anchor="middle" font-size="12" fill="#4a5160">${escapeXml(link.label)}</text>`
        : "";
      return `<line x1="${line.x1}" y1="${line.y1}" x2="${line.x2}" y2="${line.y2}" stroke="#6b7280" stroke-width="2" marker-end="url(#arrow)"/>${label}`;
    })
    .join("");
  const items = board.items
    .map((i) => {
      const { fill, ink } = BOARD_COLORS[i.color];
      const cx = i.x + i.w / 2;
      const cy = i.y + i.h / 2;
      const shape =
        i.kind === "text"
          ? ""
          : i.kind === "circle"
            ? `<ellipse cx="${cx}" cy="${cy}" rx="${i.w / 2}" ry="${i.h / 2}" fill="${fill}"/>`
            : `<rect x="${i.x}" y="${i.y}" width="${i.w}" height="${i.h}" rx="${i.kind === "note" ? 3 : 12}" fill="${fill}"/>`;
      const size = i.kind === "text" ? 20 : 14;
      const lines = wrapText(i.text, Math.max(4, Math.floor((i.w - 20) / (size * 0.55))));
      const top = cy - ((lines.length - 1) * size * 1.3) / 2 + size * 0.35;
      const spans = lines.map((l, n) => `<tspan x="${cx}" y="${top + n * size * 1.3}">${escapeXml(l)}</tspan>`).join("");
      return `${shape}<text text-anchor="middle" font-size="${size}"${i.kind === "text" ? ' font-weight="700"' : ""} fill="${i.kind === "text" ? "#1b1f29" : ink}">${spans}</text>`;
    })
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${b.x} ${b.y} ${b.w} ${b.h}" width="${b.w}" height="${b.h}" font-family="system-ui, sans-serif"><defs><marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#6b7280"/></marker></defs><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="#ffffff"/>${links}${items}</svg>`;
}
