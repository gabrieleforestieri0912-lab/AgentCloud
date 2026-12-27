"use client";

/**
 * Riquadri della dashboard da spostare, nascondere e allargare.
 *
 * La pagina (server) prepara i nodi; qui si decide solo ordine, visibilità e
 * larghezza. La preferenza sul server è l'unica fonte: la scelta fatta su un
 * dispositivo vale su tutti.
 */

import { useRouter } from "next/navigation";
import { useRef, useState, type DragEvent, type ReactNode } from "react";
import { ChevronDown, ChevronUp, EyeOff, GripVertical, Maximize2, Minimize2, Plus, SlidersHorizontal } from "@/components/icons";
import {
  defaultDashboardLayout,
  moveWidget,
  serializeDashboardLayout,
  type DashboardWidget,
  type DashboardWidgetId,
} from "@/lib/dashboard-sections";

/** Riquadri indicati dal tour di benvenuto. */
const ONBOARD_TARGET: Partial<Record<DashboardWidgetId, string>> = {
  saved: "dashboard-stats",
  skills: "dashboard-skills",
  agents: "dashboard-agents",
};

export type DashboardCustomizeLabels = {
  open: string;
  title: string;
  hint: string;
  done: string;
  cancel: string;
  restore: string;
  moveUp: string;
  moveDown: string;
  hide: string;
  show: string;
  wide: string;
  narrow: string;
  hidden: string;
  saveError: string;
  widgets: Record<DashboardWidgetId, string>;
};

const toolButton =
  "touch-target rounded-lg p-1.5 text-[var(--ink-muted)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-brand-500 disabled:opacity-30";
const barButton = "o3d-button o3d-button--white o3d-button--sm inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-bold";

export default function DashboardSections({
  heading,
  action,
  layout,
  labels,
  nodes,
}: {
  heading: ReactNode;
  /** Azione principale della pagina, accanto a "Personalizza". */
  action?: ReactNode;
  layout: DashboardWidget[];
  labels: DashboardCustomizeLabels;
  nodes: Partial<Record<DashboardWidgetId, ReactNode>>;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState<DashboardWidget[] | null>(null);
  /** Copia in lavorazione: tiene anche i riquadri oggi senza contenuto, così salvare non li perde. */
  const [draft, setDraft] = useState<DashboardWidget[] | null>(null);
  const [dragId, setDragId] = useState<DashboardWidgetId | null>(null);
  const [overId, setOverId] = useState<DashboardWidgetId | null>(null);
  const [announce, setAnnounce] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "error">("idle");
  const root = useRef<HTMLDivElement>(null);

  const editing = draft !== null;
  const withContent = (draft ?? saved ?? layout).filter((w) => nodes[w.id] !== undefined);
  const shown = withContent.filter((w) => w.visible);
  const hidden = withContent.filter((w) => !w.visible);

  const focus = (selector: string) => requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(selector)?.focus());
  const patch = (id: DashboardWidgetId, change: Partial<DashboardWidget>) =>
    setDraft((list) => list && list.map((w) => (w.id === id ? { ...w, ...change } : w)));

  function move(id: DashboardWidgetId, target: DashboardWidgetId | undefined) {
    if (!target) return;
    setDraft((list) => list && moveWidget(list, id, target));
    const position = shown.findIndex((w) => w.id === target) + 1;
    setAnnounce(`${labels.widgets[id]}: ${position}/${shown.length}`);
  }

  async function save() {
    if (!draft) return;
    setState("saving");
    try {
      const res = await fetch("/api/user/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: "agentcloud_dashboard_sections", value: serializeDashboardLayout(draft) }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setSaved(draft);
      setDraft(null);
      setState("idle");
      router.refresh();
      focus("[data-customize]");
    } catch {
      setState("error");
    }
  }

  function close() {
    setDraft(null);
    setState("idle");
    focus("[data-customize]");
  }

  function onDrop(event: DragEvent, target: DashboardWidgetId) {
    event.preventDefault();
    if (dragId) move(dragId, target);
    setDragId(null);
    setOverId(null);
  }

  return (
    <div ref={root}>
      <p className="sr-only" aria-live="polite">{announce}</p>
      <div className="mb-6 mt-6 flex flex-wrap items-center justify-between gap-4">
        {heading}
        {!editing && (
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" data-customize onClick={() => setDraft(saved ?? layout)} className={`${barButton} gap-2`}>
              <SlidersHorizontal size={15} aria-hidden />
              {labels.open}
            </button>
            {action}
          </div>
        )}
      </div>
      {editing && (
        <div
          role="region"
          aria-label={labels.title}
          className="sticky top-16 z-sticky mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl border border-line bg-[var(--card)] px-5 py-3 shadow-lg shadow-black/10"
        >
          <div className="min-w-0 flex-1 basis-64">
            <p className="text-sm font-bold text-[var(--ink)]">{labels.title}</p>
            <p className="text-sm text-[var(--ink-muted)]">{labels.hint}</p>
            {state === "error" && <p role="alert" className="mt-1 text-sm font-semibold text-red-400">{labels.saveError}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setDraft(defaultDashboardLayout())}
              className="rounded-full px-3 py-2 text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)] hover:underline"
            >
              {labels.restore}
            </button>
            <button type="button" onClick={close} className={barButton}>{labels.cancel}</button>
            <button
              type="button"
              autoFocus
              disabled={state === "saving"}
              onClick={() => void save()}
              className="o3d-button o3d-button--sm inline-flex items-center justify-center rounded-full bg-brand-500 px-4 py-2 text-sm font-bold text-fixed-white hover:bg-brand-400 disabled:opacity-60"
            >
              {labels.done}
            </button>
          </div>
        </div>
      )}

      {/* Un riquadro a mezza riga rimasto solo si allarga: nessun buco. */}
      <div className="flex flex-wrap gap-5">
        {shown.map((widget, index) => {
          const { id, span } = widget;
          const title = labels.widgets[id];
          const width = span === 2 ? "lg:basis-full" : "lg:basis-[calc(50%-0.625rem)]";
          if (!editing) {
            return (
              <div key={id} data-onboard={ONBOARD_TARGET[id]} className={`min-w-0 grow basis-full ${width}`}>
                {nodes[id]}
              </div>
            );
          }
          return (
            <div
              key={id}
              data-widget={id}
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData("text/plain", id);
                event.dataTransfer.effectAllowed = "move";
                setDragId(id);
              }}
              onDragOver={(event) => {
                if (!dragId) return;
                event.preventDefault();
                setOverId(id);
              }}
              onDrop={(event) => onDrop(event, id)}
              onDragEnd={() => {
                setDragId(null);
                setOverId(null);
              }}
              className={`flex min-w-0 grow basis-full cursor-grab flex-col rounded-2xl outline-2 outline-offset-2 ${width} ${
                overId === id && dragId !== id ? "outline-brand-500" : "outline-transparent"
              } ${dragId === id ? "opacity-40" : ""}`}
            >
              <div className="flex items-center gap-1 pb-2">
                <GripVertical size={16} className="shrink-0 text-[var(--ink-faint)] pointer-coarse:hidden" aria-hidden />
                <p className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--ink)]">{title}</p>
                <button
                  type="button"
                  data-act="up"
                  aria-label={`${labels.moveUp}: ${title}`}
                  title={labels.moveUp}
                  disabled={index === 0}
                  onClick={() => {
                    move(id, shown[index - 1]?.id);
                    focus(`[data-widget="${id}"] [data-act="${index === 1 ? "down" : "up"}"]`);
                  }}
                  className={toolButton}
                >
                  <ChevronUp size={16} />
                </button>
                <button
                  type="button"
                  data-act="down"
                  aria-label={`${labels.moveDown}: ${title}`}
                  title={labels.moveDown}
                  disabled={index === shown.length - 1}
                  onClick={() => {
                    move(id, shown[index + 1]?.id);
                    focus(`[data-widget="${id}"] [data-act="${index === shown.length - 2 ? "up" : "down"}"]`);
                  }}
                  className={toolButton}
                >
                  <ChevronDown size={16} />
                </button>
                <button
                  type="button"
                  aria-label={`${span === 2 ? labels.narrow : labels.wide}: ${title}`}
                  title={span === 2 ? labels.narrow : labels.wide}
                  onClick={() => patch(id, { span: span === 2 ? 1 : 2 })}
                  className={`${toolButton} max-lg:hidden`}
                >
                  {span === 2 ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                </button>
                <button
                  type="button"
                  aria-label={`${labels.hide}: ${title}`}
                  title={labels.hide}
                  onClick={() => {
                    patch(id, { visible: false });
                    focus(`[data-show="${id}"]`);
                  }}
                  className={toolButton}
                >
                  <EyeOff size={16} />
                </button>
              </div>
              <div inert className="min-h-0 flex-1 select-none">{nodes[id]}</div>
            </div>
          );
        })}
      </div>

      {editing && hidden.length > 0 && (
        <section aria-labelledby="hidden-widgets" className="mt-6 rounded-2xl border border-dashed border-line-strong p-5">
          <h2 id="hidden-widgets" className="text-sm font-bold text-[var(--ink)]">{labels.hidden}</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {hidden.map(({ id }) => (
              <li key={id}>
                <button
                  type="button"
                  data-show={id}
                  aria-label={`${labels.show}: ${labels.widgets[id]}`}
                  onClick={() => {
                    patch(id, { visible: true });
                    focus(`[data-widget="${id}"] [data-act="down"]`);
                  }}
                  className={`${barButton} gap-1.5`}
                >
                  <Plus size={14} aria-hidden />
                  {labels.widgets[id]}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
