import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { paymentsEnabled } from "@/lib/billing/payments-status";
import {
  currentPlan,
  isPlanTier,
  planByTier,
  planChange,
  planTokens,
  type UserAgentRow,
} from "@/lib/billing/plan-change";
import { applyPlanToUser, ensurePlanProduct } from "@/lib/billing/plan-apply";

/**
 * POST /api/billing/change-plan — body `{ plan: "starter"|"growth"|"scale", agents?: "a,b,c" }`
 *
 * Cambia il piano dell'abbonamento che l'utente ha già (vedi
 * lib/billing/plan-change.ts), invece di aprire un secondo checkout:
 *   - Basic → Pro/Max: si paga subito la differenza del periodo in corso;
 *   - verso un piano più basso: la differenza diventa credito sulla prossima fattura;
 *   - nel Basic, cambio dei 3 agenti: nessun addebito.
 * Poi allinea subito agenti e budget, senza aspettare il webhook.
 */
export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  // Solo richieste da questo sito.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  if (!paymentsEnabled()) return NextResponse.json({ error: "payments_paused" }, { status: 503 });

  const body = (await req.json().catch(() => ({}))) as { plan?: unknown; agents?: unknown };
  if (!isPlanTier(body.plan)) return NextResponse.json({ error: "invalid_plan" }, { status: 400 });
  const agents = typeof body.agents === "string" ? body.agents : null;

  const db = createAdminClient();
  const key = process.env.STRIPE_SECRET_KEY;
  if (!db || !key) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  const { data } = await db
    .from("user_agents")
    .select("agent_slug, status, stripe_subscription_id, config")
    .eq("user_id", user.id);
  const rows = (data ?? []) as UserAgentRow[];
  const current = currentPlan(rows);
  if (!current) return NextResponse.json({ error: "no_plan" }, { status: 409 });

  const change = planChange(current, body.plan, agents);
  if (!change.ok) return NextResponse.json({ error: change.error }, { status: 400 });

  const metadata = {
    plan_id: `${current.vertical}-${change.tier}`,
    vertical: current.vertical,
    tokens: String(planTokens(change.tier)),
    agent_ids: change.tier === "starter" ? change.agentIds.join(",") : "",
    user_id: user.id,
    source: "agentcloud",
  };

  try {
    const stripe = new Stripe(key, {});
    if (change.kind === "agents") {
      await stripe.subscriptions.update(current.subscriptionId, { metadata });
    } else {
      const sub = await stripe.subscriptions.retrieve(current.subscriptionId);
      const meterItemId = rows.find((r) => r.stripe_subscription_id === current.subscriptionId)?.config
        ?.stripeSubscriptionItemId;
      // La voce del piano: non quella a consumo dell'overage.
      const item = sub.items.data.find(
        (i) => i.id !== meterItemId && i.price.recurring?.usage_type !== "metered",
      );
      if (!item) return NextResponse.json({ error: "subscription_item_missing" }, { status: 409 });
      const interval = item.price.recurring?.interval === "year" ? "year" : "month";
      const plan = planByTier(change.tier);
      const unitAmount = Math.round((interval === "year" ? plan.priceYearly : plan.priceMonthly) * 100);
      await stripe.subscriptions.update(current.subscriptionId, {
        items: [
          {
            id: item.id,
            price_data: {
              currency: "eur",
              product: await ensurePlanProduct(stripe, change.tier),
              unit_amount: unitAmount,
              recurring: { interval },
            },
          },
        ],
        // Upgrade: si paga subito la differenza, e se il pagamento non passa
        // il cambio non avviene. Downgrade: credito sulla prossima fattura.
        proration_behavior: change.kind === "upgrade" ? "always_invoice" : "create_prorations",
        payment_behavior: change.kind === "upgrade" ? "error_if_incomplete" : "allow_incomplete",
        metadata,
      });
    }
  } catch (error) {
    console.error("Plan change failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "stripe_error" }, { status: 502 });
  }

  await applyPlanToUser(db, {
    userId: user.id,
    subscriptionId: current.subscriptionId,
    vertical: current.vertical,
    tier: change.tier,
    agentIds: change.agentIds,
  });
  return NextResponse.json({ status: "changed", kind: change.kind, plan: change.tier });
}
