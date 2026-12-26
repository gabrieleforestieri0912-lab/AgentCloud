"use client";

/** Piano dell'agente (strumento `update_plan`): i passi si spuntano mentre lavora. */

import type { PlanItem } from "@/lib/agents/plan-tool";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { t } from "@/lib/i18n/interpolate";
import { StatusDot } from "../agent/AgentActivity";

export default function PlanCard({
  items,
  live,
  copy,
}: {
  items: PlanItem[];
  /** L'agente sta lavorando: solo allora il passo in corso gira. */
  live: boolean;
  copy: ChatToolsCopy["plan"];
}) {
  const done = items.filter((item) => item.status === "completed").length;
  return (
    <section aria-label={copy.title} className="my-2 rounded-xl border border-line surface-tint-hair px-3.5 py-3">
      <header className="flex items-center justify-between gap-3">
        <h3 className="text-xs font-bold text-[var(--ink)]">{copy.title}</h3>
        <span role="status" className="text-[11px] font-medium tabular-nums text-[var(--ink-faint)]">
          {t(copy.progress, { done: String(done), total: String(items.length) })}
        </span>
      </header>
      <ol className="mt-2 space-y-1.5">
        {items.map((item, i) => {
          const active = item.status === "in_progress";
          return (
            <li
              key={i}
              aria-current={active ? "step" : undefined}
              className={`flex items-start gap-2 text-[13px] leading-5 ${
                active ? "font-semibold text-[var(--ink)]" : "text-[var(--ink-muted)]"
              }`}
            >
              <span className="mt-[3px]">
                <StatusDot status={item.status === "completed" ? "completed" : active ? (live ? "running" : "paused") : "pending"} />
              </span>
              <span className="min-w-0">
                {item.text}
                {item.status === "completed" && <span className="sr-only"> ({copy.done})</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
