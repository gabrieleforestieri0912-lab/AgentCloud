import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { isActiveSubscriptionRow } from "./access";

/**
 * L'utente ha un abbonamento attivo? Legge `user_agents` (una riga per
 * abbonamento). La prova gratuita non ha righe, quindi non conta.
 */
export async function hasActiveSubscription(userId: string): Promise<boolean> {
  if (!userId || userId === "anonymous") return false;
  const db = createAdminClient() ?? (await createClient());
  if (!db) return false;
  const { data } = await db.from("user_agents").select("status, current_period_end").eq("user_id", userId);
  const rows = (data ?? []) as Array<{ status: string; current_period_end: string | null }>;
  return rows.some((row) => isActiveSubscriptionRow(row));
}
