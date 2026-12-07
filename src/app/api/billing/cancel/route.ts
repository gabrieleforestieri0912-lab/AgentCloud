import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSessionUser } from "@/lib/supabase/server";
import { isStripeMissing } from "@/lib/billing/stripe-customer";

/**
 * POST /api/billing/cancel
 *
 * Disdetta (o ripristino) di un abbonamento a fine periodo, senza passare dal
 * portale Stripe. Form HTML: `agent_slug` e `action` = "cancel" | "resume".
 * L'agente resta attivo fino alla fine del periodo già pagato; Stripe non
 * emette il rinnovo successivo.
 *
 * Se l'abbonamento salvato non esiste nell'account Stripe corrente, non c'è
 * alcun rinnovo che possa essere addebitato: la disdetta viene registrata
 * solo da noi.
 */
function back(req: Request, status: string) {
  return NextResponse.redirect(new URL(`/dashboard/subscriptions?billing=${status}`, req.url), 303);
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user?.id) {
    return NextResponse.redirect(new URL("/login", req.url), 303);
  }

  // Solo form inviati da questo sito.
  const origin = req.headers.get("origin");
  if (origin && new URL(origin).host !== new URL(req.url).host) {
    return new NextResponse("Forbidden", { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  const agentSlug = String(form?.get("agent_slug") ?? "").trim();
  const action = form?.get("action") === "resume" ? "resume" : "cancel";
  if (!agentSlug) return back(req, "cancel_error");

  const db = createAdminClient();
  const key = process.env.STRIPE_SECRET_KEY;
  if (!db || !key) return back(req, "cancel_error");

  const { data: row } = await db
    .from("user_agents")
    .select("id, stripe_subscription_id, config")
    .eq("user_id", user.id)
    .eq("agent_slug", agentSlug)
    .eq("status", "active")
    .maybeSingle();
  const subscriptionId = (row as { stripe_subscription_id?: string | null } | null)?.stripe_subscription_id ?? null;
  if (!row || !subscriptionId?.startsWith("sub_")) return back(req, "cancel_unsupported");

  const cancelAtPeriodEnd = action === "cancel";
  try {
    const stripe = new Stripe(key, {});
    await stripe.subscriptions.update(subscriptionId, { cancel_at_period_end: cancelAtPeriodEnd });
  } catch (error) {
    if (!isStripeMissing(error)) {
      console.error("Subscription cancel failed:", error instanceof Error ? error.message : error);
      return back(req, "cancel_error");
    }
    console.warn(`Subscription ${subscriptionId} not found on Stripe: recorded locally`);
  }

  // Il webhook aggiornerà lo stesso campo; scriverlo subito fa vedere la
  // scelta all'utente senza aspettare Stripe. Tutte le righe dello stesso
  // abbonamento (più agenti in un checkout) cambiano insieme.
  const { data: siblings } = await db
    .from("user_agents")
    .select("id, config")
    .eq("user_id", user.id)
    .eq("stripe_subscription_id", subscriptionId);
  for (const s of (siblings ?? []) as { id: string; config: Record<string, unknown> | null }[]) {
    await db
      .from("user_agents")
      .update({ config: { ...(s.config ?? {}), cancelAtPeriodEnd } })
      .eq("id", s.id);
  }

  return back(req, cancelAtPeriodEnd ? "cancelled" : "resumed");
}
