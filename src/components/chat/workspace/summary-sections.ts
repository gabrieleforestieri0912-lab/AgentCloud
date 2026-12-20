/**
 * Ordine e visibilità delle sezioni della barra Riepilogo, scelti
 * dall'utente e salvati nel browser.
 */

export type SummarySectionId = "context" | "environment" | "background" | "connectors" | "changes";

export const DEFAULT_SECTIONS: SummarySectionId[] = ["context", "environment", "background", "connectors", "changes"];

export type SummaryLayout = { order: SummarySectionId[]; hidden: SummarySectionId[] };

export const SUMMARY_LAYOUT_KEY = "agentcloud_chat_summary_layout";
export const SUMMARY_OPEN_KEY = "agentcloud_chat_summary_open";

const isSection = (v: unknown): v is SummarySectionId => typeof v === "string" && (DEFAULT_SECTIONS as string[]).includes(v);

export function resetLayout(): SummaryLayout {
  return { order: [...DEFAULT_SECTIONS], hidden: [] };
}

export function parseLayout(raw: string | null): SummaryLayout {
  if (!raw) return resetLayout();
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return resetLayout();
  }
  if (!data || typeof data !== "object") return resetLayout();
  const { order, hidden } = data as { order?: unknown; hidden?: unknown };
  const known = Array.isArray(order) ? [...new Set(order.filter(isSection))] : [];
  return {
    order: [...known, ...DEFAULT_SECTIONS.filter((id) => !known.includes(id))],
    hidden: Array.isArray(hidden) ? [...new Set(hidden.filter(isSection))] : [],
  };
}

export function moveSection(layout: SummaryLayout, id: SummarySectionId, to: number): SummaryLayout {
  const rest = layout.order.filter((x) => x !== id);
  const index = Math.max(0, Math.min(rest.length, to));
  return { ...layout, order: [...rest.slice(0, index), id, ...rest.slice(index)] };
}

export function toggleHidden(layout: SummaryLayout, id: SummarySectionId): SummaryLayout {
  const hidden = layout.hidden.includes(id) ? layout.hidden.filter((x) => x !== id) : [...layout.hidden, id];
  return { ...layout, hidden };
}
