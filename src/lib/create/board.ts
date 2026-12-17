/**
 * Tela della pagina Crea: elementi, vista (spostamento + zoom), posizioni.
 * Puro: niente DOM né React, testato in board.test.ts.
 */
export type BoardKind = "html" | "svg" | "markdown" | "code" | "text" | "image";

export type BoardItem = {
  id: string;
  kind: BoardKind;
  title: string;
  /** Testo del contenuto, o data URL per le immagini. */
  content: string;
  filename: string;
  /** Sottodominio del sito pubblicato (solo html): ripubblicare lo aggiorna. */
  publishedSlug?: string;
  x: number;
  y: number;
  w: number;
  h: number;
};

/** Spostamento in pixel dello schermo e scala della tela. */
export type BoardView = { x: number; y: number; zoom: number };

export const MIN_ZOOM = 0.2;
export const MAX_ZOOM = 3;
const GAP = 64;
/** Larghezza oltre la quale "Riordina" va a capo. */
const ROW_WIDTH = 2200;

const SIZE: Record<BoardKind, { w: number; h: number }> = {
  html: { w: 560, h: 390 },
  svg: { w: 420, h: 420 },
  markdown: { w: 440, h: 520 },
  code: { w: 480, h: 420 },
  text: { w: 420, h: 360 },
  image: { w: 420, h: 300 },
};

export function sizeFor(kind: BoardKind): { w: number; h: number } {
  return SIZE[kind];
}

/** Tipo dell'elemento da tipo artifact o estensione del file. */
export function kindFor(filename: string, type?: string): BoardKind {
  const t = (type ?? "").toLowerCase();
  if (t === "html" || t === "svg" || t === "markdown" || t === "code" || t === "text") return t;
  const ext = filename.toLowerCase().split(".").pop() ?? "";
  if (ext === "html" || ext === "htm") return "html";
  if (ext === "svg") return "svg";
  if (ext === "md" || ext === "markdown") return "markdown";
  if (["png", "jpg", "jpeg", "gif", "webp", "avif"].includes(ext)) return "image";
  if (["js", "ts", "tsx", "jsx", "py", "css", "json", "sql", "sh", "mermaid", "csv"].includes(ext) || t === "mermaid" || t === "csv") {
    return "code";
  }
  return "text";
}

/** Posto per un nuovo elemento: a destra dell'ultimo, allineato in alto. */
export function nextPosition(items: BoardItem[]): { x: number; y: number } {
  if (!items.length) return { x: 0, y: 0 };
  const right = Math.max(...items.map((i) => i.x + i.w));
  const top = Math.min(...items.map((i) => i.y));
  return { x: right + GAP, y: top };
}

/** "Riordina": righe da sinistra a destra nell'ordine di creazione, a capo oltre ROW_WIDTH. */
export function arrange(items: BoardItem[]): BoardItem[] {
  let x = 0;
  let y = 0;
  let rowHeight = 0;
  return items.map((item) => {
    if (x > 0 && x + item.w > ROW_WIDTH) {
      x = 0;
      y += rowHeight + GAP;
      rowHeight = 0;
    }
    const placed = { ...item, x, y };
    x += item.w + GAP;
    rowHeight = Math.max(rowHeight, item.h);
    return placed;
  });
}

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
}

/** Zoom tenendo fermo il punto dello schermo (px, py) sotto il cursore. */
export function zoomAt(view: BoardView, zoom: number, px: number, py: number): BoardView {
  const next = clampZoom(zoom);
  const k = next / view.zoom;
  return { zoom: next, x: px - (px - view.x) * k, y: py - (py - view.y) * k };
}

/** Vista che centra un elemento in un'area larga w×h, allo zoom attuale (max 1). */
export function focusOn(item: BoardItem, w: number, h: number, zoom: number): BoardView {
  const z = Math.min(1, zoom);
  return { zoom: z, x: w / 2 - (item.x + item.w / 2) * z, y: h / 2 - (item.y + item.h / 2) * z };
}
