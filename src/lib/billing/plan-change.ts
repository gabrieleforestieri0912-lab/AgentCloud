/**
 * Cambio di piano su un abbonamento esistente (puro, niente DB né Stripe).
 *
 * Un piano comprato dalla pagina prezzi è UN abbonamento Stripe, salvato come
 * una riga `user_agents` per ogni agente incluso, con `config.activatedVia =
 * "plan"` e `config.planId = "<verticale>-<tier>"`. Passare da Basic a Pro (o
 * cambiare i 3 agenti del Basic) deve modificare quell'abbonamento, non
 * crearne un secondo: qui si riconosce il piano attuale e si decide il cambio.
 */

import { isActiveSubscriptionRow } from "@/lib/sandbox/access";
import { PLANS, type Plan } from "@/lib/plans";
import { SHOPIFY_LAUNCH_CONFIG, SERVICES_LAUNCH_CONFIG } from "@/lib/agents/feature-flags";
import { parseBasicAgents } from "./basic-agents";

/** 1 credito = 1.000 token, come le esecuzioni in background. */
export const TOKENS_PER_CREDIT = 1_000;

export type PlanTier = "starter" | "growth" | "scale";
export type LaunchVertical = "shopify" | "services";

export type UserAgentRow = {
  agent_slug: string;
  status: string;
  stripe_subscription_id: string | null;
  config: Record<string, unknown> | null;
};

export type CurrentPlan = {
  subscriptionId: string;
  tier: PlanTier;
  vertical: LaunchVertical;
  agents: string[];
};

const TIER_ORDER: PlanTier[] = ["starter", "growth", "scale"];

export function isPlanTier(value: unknown): value is PlanTier {
  return typeof value === "string" && (TIER_ORDER as string[]).includes(value);
}

export function planByTier(tier: PlanTier): Plan {
  return PLANS.find((p) => p.id === tier)!;
}

/** Budget di token del piano: i crediti mensili in token. */
export function planTokens(tier: PlanTier): number {
  return planByTier(tier).credits * TOKENS_PER_CREDIT;
}

export function launchVertical(env = process.env.AGENTCLOUD_VERTICAL): LaunchVertical {
  return env?.toLowerCase() === "services" ? "services" : "shopify";
}

/** Tier da un plan_id salvato ("shopify-growth" → "growth"). */
export function tierFromPlanId(planId: unknown): PlanTier | null {
  if (typeof planId !== "string") return null;
  const tier = planId.split("-").pop();
  return isPlanTier(tier) ? tier : null;
}

/** Il piano attivo dell'utente, o null se non ne ha (solo agenti singoli o nulla). */
export function currentPlan(rows: UserAgentRow[]): CurrentPlan | null {
  const planRows = rows.filter((r) => {
    const cfg = r.config ?? {};
    return (
      r.status === "active" &&
      r.stripe_subscription_id?.startsWith("sub_") &&
      cfg.activatedVia === "plan" &&
      tierFromPlanId(cfg.planId) !== null
    );
  });
  if (planRows.length === 0) return null;
  const first = planRows[0];
  const cfg = first.config ?? {};
  const subscriptionId = first.stripe_subscription_id!;
  return {
    subscriptionId,
    tier: tierFromPlanId(cfg.planId)!,
    vertical: cfg.vertical === "services" ? "services" : "shopify",
    agents: planRows.filter((r) => r.stripe_subscription_id === subscriptionId).map((r) => r.agent_slug),
  };
}

/**
 * Come mostrare un abbonamento. "unrenewed": scaduto da noi ma mai disdetto,
 * quindi Stripe potrebbe averlo rinnovato senza che l'avviso arrivasse; deve
 * restare disdicibile. "ended": concluso, va solo nello storico.
 */
export function subscriptionState(
  row: UserAgentRow & { current_period_end: string | null },
  now: Date = new Date(),
): "active" | "unrenewed" | "ended" {
  if (isActiveSubscriptionRow(row, now)) return "active";
  const open =
    row.status === "active" &&
    row.stripe_subscription_id?.startsWith("sub_") &&
    row.config?.cancelAtPeriodEnd !== true;
  return open ? "unrenewed" : "ended";
}

export type PlanChange =
  | { ok: true; kind: "upgrade" | "downgrade" | "agents"; tier: PlanTier; agentIds: string[] }
  | { ok: false; error: "same_plan" | "invalid_agents" };

/**
 * Cosa cambia passando al tier richiesto. Il Basic vuole sempre 3 agenti
 * scelti (quelli nuovi, o gli stessi di prima se scende da Pro/Max e non li
 * indica: in quel caso è un errore, deve sceglierli). Pro e Max: tutti.
 */
export function planChange(current: CurrentPlan, target: PlanTier, rawAgents: string | null | undefined): PlanChange {
  const all = (current.vertical === "services" ? SERVICES_LAUNCH_CONFIG : SHOPIFY_LAUNCH_CONFIG).enabledAgents;
  if (target === "starter") {
    const chosen = parseBasicAgents(rawAgents);
    if (!chosen) return { ok: false, error: "invalid_agents" };
    if (current.tier === "starter") {
      const same = chosen.length === current.agents.length && chosen.every((a) => current.agents.includes(a));
      return same ? { ok: false, error: "same_plan" } : { ok: true, kind: "agents", tier: target, agentIds: chosen };
    }
    return { ok: true, kind: "downgrade", tier: target, agentIds: chosen };
  }
  if (target === current.tier) return { ok: false, error: "same_plan" };
  const kind = TIER_ORDER.indexOf(target) > TIER_ORDER.indexOf(current.tier) ? "upgrade" : "downgrade";
  return { ok: true, kind, tier: target, agentIds: [...all] };
}
