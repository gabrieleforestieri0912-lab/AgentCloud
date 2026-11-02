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
  docLink?: {
    href: string;
    label: string;
  };
}

