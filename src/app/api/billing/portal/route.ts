import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getSiteUrl } from "@/lib/site-url";
import { getSessionUser } from "@/lib/supabase/server";
import { resolveLiveCustomerId } from "@/lib/billing/stripe-customer";

function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key, {});
}

/**
 * GET /api/billing/portal
 *
 * Apre lo Stripe Customer Billing Portal per l'utente loggato così può gestire
 * da solo il proprio abbonamento: metodo di pagamento, fatture, disdetta.
 *
 * Il cliente Stripe viene verificato e, se l'id salvato non esiste più
 * nell'account Stripe, recuperato dall'abbonamento o dall'email.
 *
 * Se il portale non si apre l'utente torna alla pagina Abbonamenti, dove può
 * comunque disdire a fine periodo senza passare dal portale.
 */
export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user?.id) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const fallback = new URL("/dashboard/subscriptions?billing=portal_unavailable", req.url);
  const stripe = getStripe();
  const db = createAdminClient();
  if (!stripe || !db) {
    console.error("Billing portal: Stripe or database not configured");
    return NextResponse.redirect(fallback);
  }

  try {
    const customerId = await resolveLiveCustomerId(stripe, db, user.id, user.email ?? null);
    if (!customerId) {
      console.warn(`Billing portal: no Stripe customer for user ${user.id}`);
      return NextResponse.redirect(fallback);
    }
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${getSiteUrl()}/dashboard/subscriptions`,
    });
    return NextResponse.redirect(session.url);
  } catch (error) {
    console.error("Failed to open billing portal:", error instanceof Error ? error.message : error);
    return NextResponse.redirect(fallback);
  }
}
