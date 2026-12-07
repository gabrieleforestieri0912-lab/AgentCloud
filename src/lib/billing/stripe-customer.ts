/**
 * Risoluzione del cliente Stripe di un utente, con recupero.
 *
 * L'id salvato su `user_agents` può non esistere nell'account Stripe in uso
 * (checkout fatto in modalità test, cliente cancellato, cambio di account):
 * Stripe risponde "No such customer" e il portale non si apre. Qui si prova
 * l'id salvato, poi il cliente dell'abbonamento salvato, poi un cliente con
 * la stessa email; quello trovato viene riscritto sulle righe dell'utente.
 *
 * Modulo server-only.
 */

import type Stripe from "stripe";
import type { createAdminClient } from "@/lib/supabase/admin";

type AdminDb = NonNullable<ReturnType<typeof createAdminClient>>;

export type StripeBillingRow = {
  id: string;
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
};

/** Stripe ha risposto che la risorsa non esiste in questo account. */
export function isStripeMissing(error: unknown): boolean {
  const e = error as { code?: string; raw?: { code?: string }; statusCode?: number } | null;
  return e?.code === "resource_missing" || e?.raw?.code === "resource_missing" || e?.statusCode === 404;
}

export async function loadStripeRows(db: AdminDb, userId: string): Promise<StripeBillingRow[]> {
  const { data } = await db
    .from("user_agents")
    .select("id, stripe_customer_id, stripe_subscription_id")
    .eq("user_id", userId);
  return ((data ?? []) as StripeBillingRow[]).filter(
    (r) => r.stripe_customer_id || r.stripe_subscription_id?.startsWith("sub_"),
  );
}

async function customerExists(stripe: Stripe, id: string): Promise<boolean> {
  try {
    const c = await stripe.customers.retrieve(id);
    return !(c as { deleted?: boolean }).deleted;
  } catch (error) {
    if (isStripeMissing(error)) return false;
    throw error;
  }
}

/**
 * Restituisce un customer id valido nell'account Stripe corrente, oppure
 * null se l'utente non ha un cliente Stripe raggiungibile.
 */
export async function resolveLiveCustomerId(
  stripe: Stripe,
  db: AdminDb,
  userId: string,
  email: string | null,
): Promise<string | null> {
  const rows = await loadStripeRows(db, userId);
  const stored = [...new Set(rows.map((r) => r.stripe_customer_id).filter((v): v is string => Boolean(v)))];

  for (const id of stored) {
    if (await customerExists(stripe, id)) return id;
  }

  let recovered: string | null = null;
  for (const subId of new Set(rows.map((r) => r.stripe_subscription_id).filter((v): v is string => Boolean(v?.startsWith("sub_"))))) {
    try {
      const sub = await stripe.subscriptions.retrieve(subId);
      recovered = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
      break;
    } catch (error) {
      if (!isStripeMissing(error)) throw error;
    }
  }

  if (!recovered && email) {
    const found = await stripe.customers.list({ email, limit: 1 });
    recovered = found.data[0]?.id ?? null;
  }

  if (recovered && rows.length > 0) {
    await db
      .from("user_agents")
      .update({ stripe_customer_id: recovered })
      .eq("user_id", userId)
      .in("id", rows.map((r) => r.id));
    console.warn(`[billing] stored Stripe customer replaced for user ${userId}`);
  }
  return recovered;
}
