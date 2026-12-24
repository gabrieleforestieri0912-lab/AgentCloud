import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { checkFreeUsage } from "@/lib/billing/free-usage";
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

/** Prova gratuita in corso (tempo e crediti): vale come il piano Pro. */
async function inTrial(userId: string): Promise<boolean> {
  if (!userId || userId === "anonymous") return false;
  const usage = await checkFreeUsage(userId);
  return usage.trial !== null && !usage.onFreePlan;
}

/**
 * L'utente ha un abbonamento attivo o la prova in corso? Gli abbonamenti sono
 * le righe di `user_agents`; la prova non ne ha, si calcola dalla registrazione.
 */
export async function hasActiveSubscription(userId: string): Promise<boolean> {
  return (await activeRows(userId)).length > 0 || inTrial(userId);
}

/** Piano Pro o Max attivo (nel codice: growth e scale) o prova in corso. Basic e agenti singoli no. */
export async function hasProPlan(userId: string): Promise<boolean> {
  const rows = await activeRows(userId);
  if (rows.length === 0) return inTrial(userId);
  return rows.some((row) => ["growth", "scale"].includes(tierFromPlanId(row.config?.planId) ?? ""));
}
