import type Stripe from "stripe";
import type { createAdminClient } from "@/lib/supabase/admin";
import { planByTier, planTokens, type LaunchVertical, type PlanTier } from "./plan-change";

type Db = NonNullable<ReturnType<typeof createAdminClient>>;

/**
 * Prodotto Stripe fisso per ogni piano (`agentcloud_plan_<tier>`): il cambio
 * di piano su un abbonamento esistente vuole un prodotto vero, non
 * `product_data`. Creato al primo uso, poi riusato.
 */
export async function ensurePlanProduct(stripe: Stripe, tier: PlanTier): Promise<string> {
  const id = `agentcloud_plan_${tier}`;
  try {
    const existing = await stripe.products.retrieve(id);
    if (existing.active) return existing.id;
    await stripe.products.update(id, { active: true });
    return id;
  } catch {
    const plan = planByTier(tier);
    const created = await stripe.products.create({
      id,
      name: `AgentCloud — ${plan.name}`,
      description: plan.features.join(" · "),
    });
    return created.id;
  }
}

/**
 * Allinea al nuovo piano le righe `user_agents` (e `subscriptions`) di un
 * abbonamento: attiva gli agenti inclusi, disattiva quelli che il piano non
 * include più, aggiorna piano e budget di token del pool. Periodo, pool e
 * voce a consumo dell'abbonamento restano quelli di prima.
 */
export async function applyPlanToUser(
  db: Db,
  input: {
    userId: string;
    subscriptionId: string;
    vertical: LaunchVertical;
    tier: PlanTier;
    agentIds: string[];
  },
): Promise<void> {
  const { data } = await db
    .from("user_agents")
    .select("agent_slug, status, stripe_customer_id, current_period_end, activated_at, config")
    .eq("user_id", input.userId)
    .eq("stripe_subscription_id", input.subscriptionId);
  const rows = (data ?? []) as Array<{
    agent_slug: string;
    status: string;
    stripe_customer_id: string | null;
    current_period_end: string | null;
    activated_at: string | null;
    config: Record<string, unknown> | null;
  }>;
  const base = rows.find((r) => r.status === "active") ?? rows[0];
  const baseConfig = base?.config ?? {};
  const config: Record<string, unknown> = {
    ...baseConfig,
    planId: `${input.vertical}-${input.tier}`,
    vertical: input.vertical,
    activatedVia: "plan",
    tokenLimit: planTokens(input.tier),
    poolId: baseConfig.poolId ?? input.subscriptionId,
  };
  const now = new Date().toISOString();

  for (const agentSlug of input.agentIds) {
    const previous = rows.find((r) => r.agent_slug === agentSlug);
    await db.from("user_agents").upsert(
      {
        user_id: input.userId,
        agent_slug: agentSlug,
        stripe_subscription_id: input.subscriptionId,
        stripe_customer_id: base?.stripe_customer_id ?? null,
        status: "active",
        config,
        activated_at: previous?.status === "active" ? previous.activated_at : now,
        cancelled_at: null,
        current_period_end: base?.current_period_end ?? null,
      },
      { onConflict: "user_id, agent_slug" },
    );
    await db.from("subscriptions").upsert(
      {
        user_id: input.userId,
        agent_id: agentSlug,
        stripe_subscription_id: input.subscriptionId,
        stripe_customer_id: base?.stripe_customer_id ?? null,
        status: "active",
      },
      { onConflict: "stripe_subscription_id, agent_id" },
    );
  }

  const removed = rows
    .filter((r) => r.status === "active" && !input.agentIds.includes(r.agent_slug))
    .map((r) => r.agent_slug);
  if (removed.length > 0) {
    await db
      .from("user_agents")
      .update({ status: "canceled", cancelled_at: now })
      .eq("user_id", input.userId)
      .eq("stripe_subscription_id", input.subscriptionId)
      .in("agent_slug", removed);
    await db
      .from("subscriptions")
      .update({ status: "canceled" })
      .eq("stripe_subscription_id", input.subscriptionId)
      .in("agent_id", removed);
  }
}
