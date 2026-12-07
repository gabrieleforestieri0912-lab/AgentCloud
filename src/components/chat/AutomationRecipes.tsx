"use client";

/**
 * Ricette di automazione sotto la chat vuota.
 *
 * Al posto dei suggerimenti "una tantum" mostra lavori ricorrenti per
 * settore, impaginati come righe d'agenda: a sinistra quando gira, a destra
 * cosa fa. Il click apre "Nuova automazione" già compilata (agente,
 * frequenza, orario, istruzioni): resta solo da confermare.
 */

import { useMemo, useState } from "react";
import { CalendarPlus } from "lucide-react";
import { AGENTS, localizeAgent } from "@/lib/agents";
import { weekdayNames } from "@/lib/agents/schedule-draft";
import type { Locale } from "@/lib/i18n/constants";
import {
  RECIPE_SECTORS,
  localizedRecipes,
  recipeSectorLabels,
  recipesHeading,
  suggestedSector,
  type LocalizedRecipe,
  type RecipeSector,
} from "@/lib/automation-recipes";

type Props = {
  locale: Locale;
  ownedAgentSlugs: readonly string[];
  onPick: (recipe: LocalizedRecipe, agentName: string) => void;
};

function shortDay(name: string): string {
  return name.slice(0, 3);
}

export default function AutomationRecipes({ locale, ownedAgentSlugs, onPick }: Props) {
  const [sector, setSector] = useState<RecipeSector>(() => suggestedSector(ownedAgentSlugs));
  const labels = recipeSectorLabels(locale);
  const recipes = useMemo(() => localizedRecipes(locale, sector), [locale, sector]);
  const days = useMemo(() => weekdayNames(locale), [locale]);

  const slot = (r: LocalizedRecipe): string => {
    if (r.preset === "weekly") return shortDay(days[r.weekday ?? 1]);
    if (r.preset === "weekdays") return `${shortDay(days[1])}–${shortDay(days[5])}`;
    return "";
  };

  const agentName = (slug: string): string => {
    const agent = AGENTS.find((a) => a.slug === slug);
    return agent ? localizeAgent(agent, locale).shortName : slug;
  };

  return (
    <section aria-labelledby="recipes-heading" className="w-full max-w-2xl">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 px-1">
        <h3 id="recipes-heading" className="text-sm font-semibold text-[var(--ink-muted)]">
          {recipesHeading(locale)}
        </h3>
        <div role="tablist" aria-label={recipesHeading(locale)} className="flex gap-1">
          {RECIPE_SECTORS.map((id) => {
            const active = id === sector;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSector(id)}
                className={`rounded-full px-2.5 py-1 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                  active
                    ? "surface-tint-muted text-[var(--ink)]"
                    : "text-[var(--ink-faint)] hover:text-[var(--ink)]"
                }`}
              >
                {labels[id]}
              </button>
            );
          })}
        </div>
      </div>
      <ul role="tabpanel" className="overflow-hidden rounded-2xl border border-line surface-glass-60 backdrop-blur-xl">
        {recipes.map((r) => {
          const owned = ownedAgentSlugs.includes(r.agentSlug);
          const name = agentName(r.agentSlug);
          const day = slot(r);
          return (
            <li key={r.id} className="border-b border-line-hair last:border-b-0">
              <button
                type="button"
                onClick={() => onPick(r, name)}
                className="group flex w-full items-center gap-4 px-4 py-3 text-start transition-colors hover:surface-hover-sunken focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
              >
                <span className="w-14 shrink-0 text-end leading-tight tabular-nums">
                  <span className="block text-sm font-bold text-[var(--ink)]">{r.time}</span>
                  {day && <span className="block text-[11px] font-semibold text-[var(--ink-faint)]">{day}</span>}
                </span>
                <span aria-hidden className="h-8 shrink-0 border-s border-line-hair" />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[var(--ink)]">
                    {r.label}
                  </span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-[var(--ink-faint)]">
                    <span
                      aria-hidden
                      className={`h-1.5 w-1.5 rounded-full ${owned ? "bg-emerald-400" : "bg-neutral-500/60"}`}
                    />
                    {name}
                  </span>
                </span>
                <CalendarPlus
                  size={16}
                  aria-hidden
                  className="shrink-0 text-[var(--ink-faint)] transition-colors group-hover:text-brand-300"
                />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
