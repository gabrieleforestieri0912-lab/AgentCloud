/**
 * Logo e marchio "AGENTCLOUD" della schermata iniziale, con funzioni PURE.
 *
 * Ogni lettera è un disegno a pixel 5×6; due righe di pixel diventano una
 * riga di terminale con i mezzi blocchi (▀ ▄ █), così il marchio è alto 3
 * righe, con pixel quasi quadrati e senza ombre che si sporcano sui bordi.
 * Il colore lo decide chi disegna (gradiente brand colonna per colonna).
 */
import { theme, mixHex } from "./theme.js";

export type BannerDesign = {
  /** Righe di testo già composte (spazi = trasparente). */
  rows: string[];
  /** Larghezza in colonne. */
  width: number;
};

const GLYPHS: Record<string, string[]> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#"],
  G: [".####", "#....", "#.###", "#...#", "#...#", ".###."],
  E: ["#####", "#....", "####.", "#....", "#....", "#####"],
  N: ["#...#", "##..#", "#.#.#", "#..##", "#...#", "#...#"],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#.."],
  C: [".####", "#....", "#....", "#....", "#....", ".####"],
  L: ["#....", "#....", "#....", "#....", "#....", "#####"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", ".###."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "####."],
};

/** Il logo: nuvola con la "A" dentro e i tre fili del circuito che scendono. */
const CLOUD = [
  ".........#########.........",
  ".......####.....####.......",
  "......##...........##......",
  "......##...........##......",
  "...#####....###....#####...",
  ".####......##.##......####.",
  "##........##...##........##",
  "##.......##.....##.......##",
  "##......##..###..##......##",
  "##.....##..#...#..#####..##",
  ".##...##...#...#...##...##.",
  "..#####.....###.....#####..",
  "...........#.#.#...........",
  "..........#..#..#..........",
  ".........#...#...#.........",
  ".########....#....########.",
  ".##..........#..........##.",
  "............###............",
];

const HALF: Record<string, string> = { "00": " ", "10": "▀", "01": "▄", "11": "█" };

/** Marchio composto: null se manca un glifo. Spazio di 1 colonna tra lettere. */
export function bannerDesign(word = "AGENTCLOUD"): BannerDesign | null {
  const pixels: string[] = Array.from({ length: 6 }, () => "");
  for (const [i, ch] of [...word].entries()) {
    const glyph = GLYPHS[ch];
    if (!glyph) return null;
    for (let y = 0; y < 6; y++) pixels[y] += (i > 0 ? "." : "") + glyph[y];
  }
  return halfBlocks(pixels);
}

/** La nuvola del logo, alta 9 righe. */
export function cloudDesign(): BannerDesign {
  return halfBlocks(CLOUD);
}

/**
 * Sotto le 28 righe la nuvola non entra: con intestazione, nome, input e
 * barra di stato lo schermo sforerebbe e resta solo il nome.
 */
export function cloudFits(rows: number): boolean {
  return rows >= 28;
}

/** Due righe di pixel in una riga di terminale. */
function halfBlocks(pixels: string[]): BannerDesign {
  const rows: string[] = [];
  for (let y = 0; y < pixels.length; y += 2) {
    let line = "";
    for (let x = 0; x < pixels[y].length; x++) {
      line += HALF[`${pixels[y][x] === "#" ? 1 : 0}${pixels[y + 1][x] === "#" ? 1 : 0}`];
    }
    rows.push(line);
  }
  return { rows, width: pixels[0].length };
}

/** Sotto le 64 colonne il marchio a pixel non entra: si usa il testo. */
export function bannerVariant(columns: number): "pixel" | "plain" {
  return columns >= 64 ? "pixel" : "plain";
}

const GRADIENT_STEPS = 8;

/**
 * Colore alla colonna x su un marchio largo `width`: gradiente brand
 * primario→accento quantizzato a passi (meno span, gradiente uniforme).
 */
export function fillHexAt(x: number, width: number, steps = GRADIENT_STEPS): string {
  const t = width <= 1 ? 0 : Math.min(1, x / (width - 1));
  const q = Math.round(t * (steps - 1)) / (steps - 1);
  return mixHex(theme.primary, theme.accent, q);
}
