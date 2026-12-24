import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { tierFromPlanId } from "@/lib/billing/plan-change";
import { isActiveSubscriptionRow } from "./access";

type SubscriptionRow = { status: string; current_period_end: string | null; config: { planId?: unknown } | null };

async function activeRows(userId: string): Promise<SubscriptionRow[]> {
  if (!userId || userId === "anonymous") return [];
  const db = createAdminClient() ?? (await createClient());
  if (!db) return [];
  const { data } = await db.from("user_agents").select("status, current_period_end, config").eq("user_id", userId);
  return ((data ?? []) as SubscriptionRow[]).filter((row) => isActiveSubscriptionRow(row));
}

/**
 * L'utente ha un abbonamento attivo? Legge `user_agents` (una riga per
 * abbonamento). La prova gratuita non ha righe, quindi non conta.
 */
export async function hasActiveSubscription(userId: string): Promise<boolean> {
  return (await activeRows(userId)).length > 0;
}

/** Piano Pro o Max attivo (nel codice: growth e scale). Basic, agenti singoli e prova no. */
export async function hasProPlan(userId: string): Promise<boolean> {
  return (await activeRows(userId)).some((row) => ["growth", "scale"].includes(tierFromPlanId(row.config?.planId) ?? ""));
}
