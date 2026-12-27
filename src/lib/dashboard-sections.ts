/**
 * Riquadri personalizzabili della dashboard (puro, usato da server e client).
 *
 * L'utente sposta, nasconde e allarga ogni riquadro. La scelta è la
 * preferenza `agentcloud_dashboard_sections`: una stringa corta come
 * "saved:2,todo:1,-files:1", dove "-" vuol dire nascosto e il numero è la
 * larghezza (1 = mezza riga, 2 = riga intera). Così resta un primitivo e
 * passa dalla pipeline delle preferenze (al massimo 200 caratteri).
 */

/** Ordine e larghezza di partenza. */
const DEFAULT_WIDGETS = [
  ["saved", 2],
  ["todo", 1],
  ["next", 1],
  ["visitors", 2],
  ["credits", 1],
  ["activity", 1],
  ["agents", 2],
  ["byAgent", 1],
  ["files", 1],
  ["skills", 2],
  ["times", 2],
] as const;

export type DashboardWidgetId = (typeof DEFAULT_WIDGETS)[number][0];
export type DashboardWidget = { id: DashboardWidgetId; visible: boolean; span: 1 | 2 };

const DEFAULT_SPAN = Object.fromEntries(DEFAULT_WIDGETS) as Record<DashboardWidgetId, 1 | 2>;

/** I vecchi blocchi grossi, salvati prima che ogni riquadro fosse a sé. */
const LEGACY: Record<string, DashboardWidgetId[]> = {
  stats: ["saved", "todo", "next"],
  budget: ["credits"],
  charts: ["activity", "byAgent", "times"],
  agents: ["agents", "files"],
  skills: ["skills"],
};

export function defaultDashboardLayout(): DashboardWidget[] {
  return DEFAULT_WIDGETS.map(([id, span]) => ({ id, span, visible: true }));
}

/** Vecchio formato → nuovo. I visitatori stavano sempre in cima. */
function upgradeLegacy(tokens: string[]): string[] {
  const ids = tokens.map((token) => token.replace(/^-/, ""));
  if (!ids.some((id) => id === "stats" || id === "budget" || id === "charts")) return tokens;
  return [
    "visitors",
    ...tokens.flatMap((token) => {
      const minus = token.startsWith("-") ? "-" : "";
      return (LEGACY[token.slice(minus.length)] ?? []).map((id) => minus + id);
    }),
  ];
}

/** Legge la preferenza: scarta id ignoti e doppi, accoda come nascosti i riquadri mancanti. */
export function parseDashboardLayout(raw: unknown): DashboardWidget[] {
  if (typeof raw !== "string" || !raw.trim()) return defaultDashboardLayout();
  const seen = new Set<string>();
  const layout: DashboardWidget[] = [];
  for (const token of upgradeLegacy(raw.split(",").map((part) => part.trim()))) {
    const match = /^(-?)([a-zA-Z]+)(?::([12]))?$/.exec(token);
    const id = match?.[2] as DashboardWidgetId | undefined;
    if (!match || !id || !Object.hasOwn(DEFAULT_SPAN, id) || seen.has(id)) continue;
    seen.add(id);
    layout.push({ id, visible: !match[1], span: match[3] ? (Number(match[3]) as 1 | 2) : DEFAULT_SPAN[id] });
  }
  if (layout.length === 0) return defaultDashboardLayout();
  for (const [id, span] of DEFAULT_WIDGETS) if (!seen.has(id)) layout.push({ id, span, visible: false });
  return layout;
}

export function serializeDashboardLayout(layout: DashboardWidget[]): string {
  return layout.map((w) => `${w.visible ? "" : "-"}${w.id}:${w.span}`).join(",");
}

/** Mette `id` al posto di `target`; gli altri scorrono. */
export function moveWidget(layout: DashboardWidget[], id: DashboardWidgetId, target: DashboardWidgetId): DashboardWidget[] {
  const from = layout.findIndex((w) => w.id === id);
  const to = layout.findIndex((w) => w.id === target);
  if (from < 0 || to < 0 || from === to) return layout;
  const next = [...layout];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}
