/**
 * Diff riga per riga (LCS) per la vista side-by-side degli output e per il
 * diff nella card di approvazione. Puro.
 */

export type DiffRow =
  | { type: "same"; left: string; right: string; leftNo: number; rightNo: number }
  | { type: "change"; left: string | null; right: string | null; leftNo: number | null; rightNo: number | null };

/** Oltre questa dimensione (righe × righe) il diff mostra tutto come cambiato. */
const MAX_CELLS = 4_000_000;

export function lineDiff(before: string, after: string): DiffRow[] {
  const a = before === "" ? [] : before.split("\n");
  const b = after === "" ? [] : after.split("\n");
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }
  const midA = a.slice(start, endA);
  const midB = b.slice(start, endB);

  // Coppie di righe uguali nel mezzo (LCS), o nessuna se è troppo grande.
  const pairs: Array<[number, number]> = [];
  if (midA.length * midB.length <= MAX_CELLS) {
    const n = midA.length;
    const m = midB.length;
    const table: Uint32Array[] = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        table[i][j] = midA[i] === midB[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1]);
      }
    }
    let i = 0;
    let j = 0;
    while (i < n && j < m) {
      if (midA[i] === midB[j]) {
        pairs.push([i, j]);
        i++;
        j++;
      } else if (table[i + 1][j] >= table[i][j + 1]) i++;
      else j++;
    }
  }

  const rows: DiffRow[] = [];
  for (let k = 0; k < start; k++) rows.push({ type: "same", left: a[k], right: b[k], leftNo: k + 1, rightNo: k + 1 });
  let i = 0;
  let j = 0;
  const flush = (untilA: number, untilB: number) => {
    // Righe tolte e aggiunte affiancate, così una riga modificata sta su una riga sola.
    while (i < untilA || j < untilB) {
      rows.push({
        type: "change",
        left: i < untilA ? midA[i] : null,
        right: j < untilB ? midB[j] : null,
        leftNo: i < untilA ? start + i + 1 : null,
        rightNo: j < untilB ? start + j + 1 : null,
      });
      if (i < untilA) i++;
      if (j < untilB) j++;
    }
  };
  for (const [pi, pj] of pairs) {
    flush(pi, pj);
    rows.push({ type: "same", left: midA[pi], right: midB[pj], leftNo: start + pi + 1, rightNo: start + pj + 1 });
    i = pi + 1;
    j = pj + 1;
  }
  flush(midA.length, midB.length);
  for (let k = 0; k < a.length - endA; k++) {
    rows.push({ type: "same", left: a[endA + k], right: b[endB + k], leftNo: endA + k + 1, rightNo: endB + k + 1 });
  }
  return rows;
}

/** Quante righe aggiunte e tolte. */
export function diffStats(rows: DiffRow[]): { added: number; removed: number } {
  let added = 0;
  let removed = 0;
  for (const r of rows) {
    if (r.type !== "change") continue;
    if (r.left !== null) removed++;
    if (r.right !== null) added++;
  }
  return { added, removed };
}
