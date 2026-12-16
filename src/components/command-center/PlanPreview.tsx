"use client";

import type { Locale } from "@/lib/i18n/constants";
import type { Plan } from "@/lib/command-center/plan";
import { AgentAvatar, INTEGRATION_LABEL, IntegrationIcon, agentInfo } from "./ui";

/** Il team che prende in carico il brief: si aggiorna mentre si scrive (hero e nuovo progetto). */
export default function PlanPreview({ plan, locale, empty }: { plan: Plan; locale: Locale; empty: string }) {
  if (plan.agents.length === 0) return <p className="text-sm text-zinc-500">{empty}</p>;
  return (
    <div>
      <ul className="flex flex-wrap gap-1.5">
        {plan.agents.map((slug, i) => (
          <li
            key={slug}
            className="cc-chip inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white py-1 pl-1 pr-2.5 text-xs font-medium text-zinc-800 shadow-[0_1px_2px_rgba(0,0,0,0.04)]"
            style={{ animationDelay: `${i * 40}ms` }}
          >
            <AgentAvatar slug={slug} size={20} />
            {agentInfo(slug, locale)?.name ?? slug}
          </li>
        ))}
      </ul>
      {plan.integrations.length > 0 && (
        <ul className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
          {plan.integrations.map((i) => (
            <li key={i} className="inline-flex items-center gap-1.5">
              <IntegrationIcon id={i} size={13} />
              {INTEGRATION_LABEL[i]}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
