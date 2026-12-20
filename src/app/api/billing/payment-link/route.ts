import { NextResponse } from "next/server";
import { AGENT_RUNTIME } from "@/lib/agents/registry";
import { DEFAULT_TOKEN_LIMIT } from "@/lib/billing/pricing";
import { apiErrorMessage } from "@/lib/i18n/api-errors";
import { PLANS } from "@/lib/plans";
import Stripe from "stripe";
import { getSessionUser } from "@/lib/supabase/server";
import { getSiteUrl } from "@/lib/site-url";
import { PAYMENTS_PAUSED_PATH, paymentsEnabled } from "@/lib/billing/payments-status";
import { checkoutConsent } from "@/lib/billing/checkout-consent";
import { DEFAULT_BASIC_AGENTS, parseBasicAgents } from "@/lib/billing/basic-agents";
import { TOKENS_PER_CREDIT, currentPlan, type UserAgentRow } from "@/lib/billing/plan-change";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSpeculativeRequest } from "@/lib/billing/checkout-guard";
import { getLocale } from "@/lib/i18n/locale";

function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

/**
 * GET /api/billing/payment-link?agentId=xxx&userId=xxx&email=xxx
 * OPPURE
 * GET /api/billing/payment-link?planId=xxx&vertical=xxx&userId=xxx&email=xxx&interval=month|year
 *
 * Per i piani: crea dinamicamente una Stripe Checkout Session (nessun Payment Link
 * pre-creato necessario). Per gli agenti: comportamento legacy via env var.
 */
export async function GET(req: Request) {
  // Precaricamenti e bot: nessuna sessione Stripe, solo un clic vero la apre.
  if (isSpeculativeRequest(req.headers)) {
    return new NextResponse(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  }
  try {
    const url = new URL(req.url);
    const agentId = url.searchParams.get("agentId");
    const planId = url.searchParams.get("planId");
    const verticalRaw = (url.searchParams.get("vertical") || "store").toLowerCase();
    const vertical = verticalRaw === "resell" ? "resell" : "store";
    const intervalRaw = (url.searchParams.get("interval") || "month").toLowerCase();
    const interval = intervalRaw === "year" ? "year" : "month";
    const userId = url.searchParams.get("userId");
    const email = url.searchParams.get("email");

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: await apiErrorMessage("invalidEmail") },
        { status: 400 },
      );
    }

    // Acquisti in pausa: chi sceglie un piano arriva al form contatti.
    if (!paymentsEnabled()) {
      return NextResponse.redirect(new URL(PAYMENTS_PAUSED_PATH, req.url).toString());
    }

    // Prezzi basati su piano (nuovo sistema — dinamico, nessun Payment Link)
    if (planId) {
      const VALID_PLANS = ["starter", "growth", "scale"];
      const LEGACY_PLANS = ["starter-legacy", "growth-legacy", "legacy-starter", "legacy-pro"];
      if (LEGACY_PLANS.includes(planId.toLowerCase())) {
        const redirectUrl = new URL("/plans", req.url);
        redirectUrl.searchParams.set("notice", "plans-updated");
        return NextResponse.redirect(redirectUrl.toString());
      }
      if (!VALID_PLANS.includes(planId.toLowerCase())) {
        return NextResponse.json(
          { error: await apiErrorMessage("invalidPlan") },
          { status: 400 },
        );
      }

      const plan = PLANS.find((p) => p.id === planId.toLowerCase());
      if (!plan) {
        return NextResponse.json(
          { error: await apiErrorMessage("invalidPlan") },
          { status: 400 },
        );
      }

      const stripe = getStripe();
      if (!stripe) {
        return NextResponse.json({ error: "Stripe is not configured" }, { status: 500 });
      }

      const user = await getSessionUser();
      // Ha già un piano: il cambio si fa sull'abbonamento esistente (pagina
      // Abbonamenti), mai con un secondo checkout che addebiterebbe due piani.
      const db = user ? createAdminClient() : null;
      if (user && db) {
        const { data: rows } = await db
          .from("user_agents")
          .select("agent_slug, status, stripe_subscription_id, config")
          .eq("user_id", user.id);
        if (currentPlan((rows ?? []) as UserAgentRow[])) {
          return NextResponse.redirect(new URL("/dashboard/subscriptions?billing=has_plan", req.url));
        }
      }
      const resolvedUserId = userId || user?.id || null;
      const resolvedEmail = email || user?.email || null;

      const baseUrl = getSiteUrl();
      const intervalPrice = interval === "year" ? plan.priceYearly : plan.priceMonthly;
      const unitAmount = Math.round(intervalPrice * 100);
      const recurringInterval = interval === "year" ? "year" : "month";

      // Metadata letti dal webhook per attivare il piano: il webhook accetta
      // solo i verticali di lancio (shopify | services) e un `plan_id` nella
      // forma `${verticale}-${tier}`. `vertical` della query (store/resell)
      // descrive la pagina di provenienza, non il verticale di lancio.
      const launchVertical =
        process.env.AGENTCLOUD_VERTICAL?.toLowerCase() === "services" ? "services" : "shopify";
      // Basic: i 3 agenti scelti sulla pagina prezzi. Una scelta presente ma
      // non valida è un errore; un link senza scelta riceve i tre di default.
      let basicAgents: string[] | null = null;
      if (plan.id === "starter") {
        const rawAgents = url.searchParams.get("agents");
        basicAgents = rawAgents ? parseBasicAgents(rawAgents) : DEFAULT_BASIC_AGENTS;
        if (!basicAgents) {
          return NextResponse.json({ error: "invalid_agents" }, { status: 400 });
        }
      }
      const planMetadata = {
        ...(basicAgents ? { agent_ids: basicAgents.join(",") } : {}),
        plan_id: `${launchVertical}-${plan.id}`,
        vertical: launchVertical,
        // Budget venduto: i crediti del piano in token, con lo stesso
        // rapporto delle esecuzioni in background (1 credito = 1.000 token).
        tokens: String(plan.credits * TOKENS_PER_CREDIT),
        page_vertical: vertical,
        source: "agentcloud",
      };

      const session = await stripe.checkout.sessions.create({
        mode: "subscription",
        managed_payments: { enabled: false },
        payment_method_types: ["card", "klarna", "amazon_pay"],
        ...checkoutConsent(baseUrl, await getLocale()),
        line_items: [
          {
            price_data: {
              currency: "eur",
              unit_amount: unitAmount,
              recurring: { interval: recurringInterval },
              product_data: {
                name: `AgentCloud — ${plan.name}`,
                description: plan.features.join(" · "),
              },
            },
            quantity: 1,
          },
        ],
        subscription_data: { metadata: planMetadata },
        metadata: planMetadata,
        ...(resolvedUserId ? { client_reference_id: resolvedUserId } : {}),
        ...(resolvedEmail ? { customer_email: resolvedEmail } : {}),
        success_url: `${baseUrl}/dashboard?checkout=success`,
        cancel_url: `${baseUrl}/plans`,
      });

      if (!session.url) {
        return NextResponse.json({ error: "Failed to create checkout session" }, { status: 500 });
      }
      return NextResponse.redirect(session.url);
    }

    // Prezzi basati su agente (legacy, per compatibilità all'indietro)
    if (agentId) {
      const config = AGENT_RUNTIME[agentId];
      if (!config) {
        return NextResponse.json(
          { error: await apiErrorMessage("agentNotFound") },
          { status: 404 },
        );
      }

      const envKey = `STRIPE_PAYMENT_LINK_${agentId
        .replace(/[^a-z0-9]/gi, "_")
        .toUpperCase()}`;
      const paymentLink = process.env[envKey] || null;

      const metadata: Record<string, string> = {
        source: "agentcloud",
        agent_id: agentId,
        tokens: String(DEFAULT_TOKEN_LIMIT),
      };

      if (!paymentLink) {
        console.error(`Missing payment link env var`);
        return NextResponse.json(
          { error: await apiErrorMessage("paymentLinkNotConfigured") },
          { status: 500 },
        );
      }

      const paymentUrl = new URL(paymentLink);
      if (userId) {
        paymentUrl.searchParams.set("client_reference_id", userId);
        metadata.client_reference_id = userId;
      }
      if (email) {
        paymentUrl.searchParams.set("prefilled_email", email);
        metadata.email = email;
      }
      for (const [key, value] of Object.entries(metadata)) {
        paymentUrl.searchParams.set(`metadata[${key}]`, value);
      }
      return NextResponse.redirect(paymentUrl.toString());
    }

    return NextResponse.json(
      { error: await apiErrorMessage("missingAgentOrPlan") },
      { status: 400 },
    );
  } catch (error) {
    console.error("Payment link error:", error);
    return NextResponse.json(
      { error: await apiErrorMessage("failedToGeneratePaymentLink") },
      { status: 500 },
    );
  }
}