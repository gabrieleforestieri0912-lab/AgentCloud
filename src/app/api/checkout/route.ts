import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getAgentBySlug, isAvailable } from "@/lib/agents";
import { couponDiscountCents, couponIsApplicable, COUPON_CODE } from "@/lib/coupon";
import { releaseCoupon, tryConsumeCoupon } from "@/lib/coupon-server";
import { getSessionUser } from "@/lib/supabase/server";
import { resolveIsAdmin } from "@/lib/admin-access";
import { getSiteUrl } from "@/lib/site-url";
import { apiErrorMessage } from "@/lib/i18n/api-errors";
import { PAYMENTS_PAUSED_ERROR, paymentsEnabled } from "@/lib/billing/payments-status";
import { checkoutConsent } from "@/lib/billing/checkout-consent";
import { getLocale } from "@/lib/i18n/locale";

function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

/**
 * POST /api/checkout
 *
 * Body: { agentId: string, couponCode?: string }
 *
 * Crea una Stripe Checkout Session (modalità subscription) con un prezzo
 * dinamico ricavato dal priceCents dell'agente — nessun prodotto Stripe
 * pre-creato. La sessione porta i metadati così il webhook di billing può
 * attivare l'abbonamento in automatico.
 *
 * Coupon: se `couponCode` è presente e valido, lo sconto 50% è applicato
 * server-side come prezzo già scontato (`unit_amount` ridotto) e l'uso viene
 * consumato qui — su Stripe non compare alcun campo coupon. Senza coupon
 * (o se esaurito/non valido) la sessione usa il prezzo pieno.
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const agentId = body.agentId as string | undefined;
    const couponCode = typeof body.couponCode === "string" ? body.couponCode.trim().toUpperCase() : null;

    if (!agentId) {
      return NextResponse.json(
        { error: await apiErrorMessage("missingAgentOrMessages") },
        { status: 400 },
      );
    }

    const agent = getAgentBySlug(agentId);
    if (!agent) {
      return NextResponse.json(
        { error: await apiErrorMessage("agentNotFound") },
        { status: 404 },
      );
    }

    // ADMIN: accesso a tutti gli agenti, nessun checkout — rimanda alla chat.
    // La UI nasconde già il bottone; questa è la guardia server.
    const checkoutUser = await getSessionUser();
    if (await resolveIsAdmin(checkoutUser)) {
      return NextResponse.json({
        url: `/chat?agent=${agentId}`,
        admin_bypass: true,
      });
    }

    // BETA BYPASS: beta_tester/internal_qa skip checkout entirely
    // Remove/disable via ENABLE_WAITLIST_BETA_BYPASS=false before Stripe goes live.
    if (process.env.ENABLE_WAITLIST_BETA_BYPASS === "true") {
      const user = checkoutUser;
      if (user) {
        const { createAdminClient } = await import("@/lib/supabase/admin");
        const admin = createAdminClient();
        if (admin) {
          const { data: profile } = await admin
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .maybeSingle();
          if (profile?.role === "beta_tester" || profile?.role === "internal_qa") {
            // Beta users go straight to chat, no checkout needed
            return NextResponse.json({
              url: `${process.env.NEXT_PUBLIC_SITE_URL || ""}/chat?agent=${agentId}`,
              beta_bypass: true,
            });
          }
        }
      }
    }

    // Acquisti in pausa: nessun checkout, la UI porta al form contatti.
    if (!paymentsEnabled()) {
      return NextResponse.json({ error: PAYMENTS_PAUSED_ERROR }, { status: 503 });
    }

    // Un agente "coming soon" non si vende: chi paga deve poterlo usare
    // subito. Gli admin non arrivano qui (bypass sopra).
    if (!isAvailable(agentId)) {
      return NextResponse.json(
        { error: await apiErrorMessage("notSubscribed") },
        { status: 400 },
      );
    }

    const stripe = getStripe();
    if (!stripe) {
      return NextResponse.json(
        { error: "Stripe is not configured" },
        { status: 500 },
      );
    }

    // Risolve l'utente loggato per collegare l'abbonamento.
    const user = await getSessionUser();
    const userId = user?.id ?? null;
    const email = user?.email ?? null;

    const baseUrl = getSiteUrl();

    // Coupon (validazione + consumo server-side, un uso per checkout).
    // Prezzo già scontato in sessione: niente campo coupon su Stripe.
    let unitAmount = agent.priceCents;
    let couponApplied: string | null = null;
    if (couponCode) {
      if (couponCode !== COUPON_CODE || !couponIsApplicable(agent.priceCents)) {
        return NextResponse.json({ error: "coupon_invalid" }, { status: 400 });
      }
      const consumed = await tryConsumeCoupon(couponCode);
      if (!consumed.ok) {
        return NextResponse.json(
          { error: consumed.error === "INVALID_CODE" ? "coupon_invalid" : "coupon_exhausted" },
          { status: consumed.error === "INVALID_CODE" ? 400 : 409 },
        );
      }
      unitAmount = agent.priceCents - couponDiscountCents(agent.priceCents);
      couponApplied = COUPON_CODE;
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      // Managed Payments (attivo di default sull'account Stripe) rifiuta il
      // parametro payment_method_types e impone il tax_code sui prodotti:
      // disabilitato per-sessione per mantenere la selezione esplicita
      // card/klarna/amazon_pay e i prezzi dinamici senza tax code.
      managed_payments: { enabled: false },
      // Abilita Klarna e Amazon Pay oltre alla carta (richiesto per Stripe Checkout subscription)
      payment_method_types: ["card", "klarna", "amazon_pay"],
      ...checkoutConsent(baseUrl, await getLocale()),
      // Prezzo dinamico — nessun prodotto pre-creato su Stripe.
      line_items: [
        {
          price_data: {
            currency: "eur",
            unit_amount: unitAmount,
            recurring: { interval: "month" },
            product_data: {
              name: `AgentCloud — ${agent.shortName}`,
              description: agent.description,
            },
          },
          quantity: 1,
        },
      ],
      subscription_data: {
        metadata: {
          agent_id: agentId,
          user_id: userId ?? "",
          source: "agentcloud",
          ...(couponApplied ? { coupon: couponApplied } : {}),
        },
      },
      metadata: {
        agent_id: agentId,
        user_id: userId ?? "",
        source: "agentcloud",
        ...(couponApplied ? { coupon: couponApplied } : {}),
      },
      // Passa lo user id così il webhook può risolvere l'account.
      ...(userId ? { client_reference_id: userId } : {}),
      ...(email ? { customer_email: email } : {}),
      success_url: `${baseUrl}/dashboard?checkout=success`,
      cancel_url: `${baseUrl}/agents/${agentId}`,
    }).catch(async (error: unknown) => {
      // Checkout non creato: l'uso del coupon consumato sopra va restituito.
      if (couponApplied) await releaseCoupon(couponApplied);
      throw error;
    });

    if (!session.url) {
      if (couponApplied) await releaseCoupon(couponApplied);
      return NextResponse.json(
        { error: "Failed to create checkout session" },
        { status: 500 },
      );
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: await apiErrorMessage("failedToGeneratePaymentLink") },
      { status: 500 },
    );
  }
}
