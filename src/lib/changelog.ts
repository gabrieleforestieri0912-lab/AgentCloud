/**
 * Tipi e definizioni per il Changelog di AgentCloud.
 */

export type ChangelogTag = "New" | "Improved" | "Fixed" | "Security" | "Coming soon";

export interface ChangelogChangeItem {
  text: string;
  tag?: ChangelogTag;
}

export interface ChangelogEntry {
  id: string; // formato id/ancora: es. "2026-11-01"
  date: string; // "November 1, 2026"
  isoDate: string; // "2026-11-01"
  version?: string; // es. "v0.5.0"
  title: string;
  summary: string;
  tags: ChangelogTag[];
  changes: (string | ChangelogChangeItem)[];
  /** 2-4 short highlight strings shown in the release popup. */
  highlights?: string[];
  /** True only for major releases that should trigger a one-time popup. Defaults to false. */
  showPopup?: boolean;
  docLink?: {
    href: string;
    label: string;
  };
}

/**
 * Controllo leggero sulle voci pubbliche (regola D7 di
 * `docs/CHANGELOG_RULES.md`).
 *
 * Non blocca niente: in sviluppo emette un `console.warn` quando una voce
 * non rispetta le regole, così il problema si vede mentre si scrive. La
 * build resta libera di passare: la responsabilità è di chi scrive la voce,
 * non del gate.
 */

/** Massimo di punti ammessi in una voce. */
export const CHANGELOG_MAX_CHANGES = 7;

/**
 * Termini tecnici che non devono comparire in una voce pubblica: descrivono
 * l'implementazione, non il beneficio per l'utente.
 */
const FORBIDDEN_TERMS = [
  "component",
  "props",
  "refactor",
  "padding",
  "margin",
  "border radius",
  "dependency",
  "bump",
  "lint",
  "typescript",
  "hook",
  "state",
];

/** Nomi di file: `entries.ts`, `globals.css`, `package.json`… */
const FILE_NAME = /\b[\w-]+\.(tsx?|jsx?|css|json|md|sql|py|html)\b/i;

/** Il testo di una voce: titolo, riassunto e ogni punto. */
function textsOf(entry: ChangelogEntry): string[] {
  const changes = (entry.changes ?? []).map((c) =>
    typeof c === "string" ? c : c.text,
  );
  return [entry.title ?? "", entry.summary ?? "", ...changes];
}

/** I problemi di una voce: stringhe vuote se la voce è a posto. */
export function validateChangelogEntry(entry: ChangelogEntry): string[] {
  const issues: string[] = [];
  const count = (entry.changes ?? []).length;
  if (count > CHANGELOG_MAX_CHANGES) {
    issues.push(
      `${count} punti: massimo ${CHANGELOG_MAX_CHANGES}, accorpa quelli simili`,
    );
  }
  for (const text of textsOf(entry)) {
    const lower = text.toLowerCase();
    for (const term of FORBIDDEN_TERMS) {
      if (new RegExp(`\\b${term}\\b`, "i").test(lower)) {
        issues.push(`termine tecnico "${term}": "${text.slice(0, 60)}…"`);
      }
    }
    const file = FILE_NAME.exec(text);
    if (file) {
      issues.push(`nome di file "${file[0]}": "${text.slice(0, 60)}…"`);
    }
  }
  return issues;
}

/**
 * Avvisa in sviluppo sulle voci che non passano il controllo.
 * In produzione non fa nulla.
 */
export function warnChangelogIssues(entries: ChangelogEntry[]): void {
  if (process.env.NODE_ENV === "production") return;
  for (const entry of entries ?? []) {
    for (const issue of validateChangelogEntry(entry)) {
      console.warn(`[changelog] ${entry.id}: ${issue}`);
    }
  }
}

/**
 * Returns 2-4 short highlight strings for a changelog entry,
 * falling back to its change items if `highlights` is not explicitly set.
 */
export function getEntryHighlights(entry: ChangelogEntry): string[] {
  if (entry.highlights && entry.highlights.length > 0) {
    return entry.highlights.slice(0, 4);
  }
  return entry.changes
    .map((c) => (typeof c === "string" ? c : c.text))
    .slice(0, 4);
}

/**
 * Extracts a comparable YYYY-MM-DD prefix from an entry ID when possible.
 */
function extractIsoPrefix(id: string): string | null {
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(id);
  return match ? match[1] : null;
}

/**
 * Returns entries that are newer than `seenId`, assuming `entries` is ordered newest-first.
 */
export function getUnseenEntries(
  seenId: string | null,
  entries: ChangelogEntry[],
): ChangelogEntry[] {
  if (entries.length === 0) return [];
  if (!seenId) return [];

  const idx = entries.findIndex((e) => e.id === seenId);
  if (idx !== -1) {
    return entries.slice(0, idx);
  }

  // Fallback if seenId is not in the current list: compare YYYY-MM-DD prefix
  const seenDate = extractIsoPrefix(seenId);
  if (!seenDate) return [];
  return entries.filter((e) => e.isoDate > seenDate);
}

/**
 * Returns unseen entries that have `showPopup: true`, ordered newest-first.
 */
export function getUnseenPopupEntries(
  lastPopupSeenId: string | null,
  entries: ChangelogEntry[],
): ChangelogEntry[] {
  return getUnseenEntries(lastPopupSeenId, entries).filter(
    (entry) => entry.showPopup === true,
  );
}


