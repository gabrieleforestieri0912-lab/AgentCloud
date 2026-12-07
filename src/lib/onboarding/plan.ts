/**
 * Piano di automazione del setup guidato — modulo PURO.
 *
 * Dalle risposte costruisce quello che l'ultima schermata mostra e manda in
 * chat: i testi dell'area adattati al tipo di attività, l'agente che se ne
 * occupa, l'obiettivo di ore e la prima richiesta. Separato dal componente
 * per poterlo testare senza React.
 */

import type { OnboardingCopy } from "@/lib/i18n/onboarding";
import { GOAL_CATEGORY, HOURS_TARGET, type GoalId, type OnboardingAnswers } from "./constants";

export type PlanAgent = { slug: string; name: string; category: string };

type GoalText = { title: string; row: string };

/** Titolo e descrizione dell'area, con l'esempio su misura se esiste. */
export function goalText(copy: OnboardingCopy, goal: GoalId, businessType?: string | null): GoalText {
  const byType = copy.screen4.byType as Record<string, Partial<Record<GoalId, GoalText>> | undefined>;
  return (businessType && byType[businessType]?.[goal]) || copy.screen4.cards[goal];
}

/** Cosa fa da solo l'agente dell'area. */
export function goalAction(copy: OnboardingCopy, goal: GoalId, businessType?: string | null): string {
  const ecommerce = copy.screen8.planActionsEcommerce as Partial<Record<GoalId, string>>;
  return (businessType === "ecommerce" && ecommerce[goal]) || copy.screen8.planActions[goal];
}

export type PlanRow = { goal: GoalId; title: string; action: string; agent: PlanAgent | null };

/**
 * Una riga per area scelta. L'agente è il primo consigliato della categoria
 * giusta; se nessun consigliato la copre, il primo agente disponibile di
 * quella categoria; se non ce n'è nessuno, null (la UI rimanda al marketplace).
 */
export function buildPlan(input: {
  copy: OnboardingCopy;
  answers: OnboardingAnswers;
  agents: readonly PlanAgent[];
  recommended: readonly string[];
}): PlanRow[] {
  const { copy, answers, agents, recommended } = input;
  const bySlug = new Map(agents.map((a) => [a.slug, a]));
  const used = new Set<string>();
  return (answers.goals ?? []).map((goal) => {
    const category = GOAL_CATEGORY[goal];
    const fromRecommended = recommended
      .map((slug) => bySlug.get(slug))
      .find((a): a is PlanAgent => Boolean(a && a.category === category && !used.has(a.slug)));
    const agent =
      fromRecommended ?? agents.find((a) => a.category === category && !used.has(a.slug)) ?? null;
    if (agent) used.add(agent.slug);
    const text = goalText(copy, goal, answers.businessType);
    return { goal, title: text.title, action: goalAction(copy, goal, answers.businessType), agent };
  });
}

/** Ore a settimana da riprendersi come primo obiettivo, se l'utente le ha dette. */
export function hoursTarget(answers: OnboardingAnswers): number | null {
  return answers.weeklyHours ? HOURS_TARGET[answers.weeklyHours] : null;
}

/**
 * Prima richiesta in chat. In ordine: il lavoro che ruba più tempo (le
 * parole dell'utente), chi sta avviando l'attività, l'area principale
 * (con la versione per negozi online dove serve).
 */
export function starterPrompt(copy: OnboardingCopy, answers: OnboardingAnswers): string {
  const pain = answers.painPoint?.trim();
  if (pain) return copy.screen8.starterPain(pain);
  if (answers.businessType === "starting") return copy.screen8.starterStarting;
  const goal = answers.goals?.[0];
  if (goal) {
    const ecommerce = copy.screen8.starterPromptsEcommerce as Partial<Record<GoalId, string>>;
    if (answers.businessType === "ecommerce" && ecommerce[goal]) return ecommerce[goal];
    return copy.screen8.starterPrompts[goal];
  }
  return copy.screen8.starterStarting;
}
