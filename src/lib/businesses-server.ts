import type { User } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { resolveIsAdmin } from "@/lib/admin-access";
import { currentPlan, type UserAgentRow } from "@/lib/billing/plan-change";
import { readPreferences } from "@/lib/user-preferences";
import {
  ACTIVE_BUSINESS_PREF,
  DEFAULT_BUSINESS_ID,
  canAddBusiness,
  isBusinessId,
  resolveActiveBusiness,
  type Business,
} from "./businesses";

/**
 * Attività dell'utente lato server (vedi businesses.ts). La riga "default"
 * conta come attività solo se ha un nome: chi non ha mai compilato il
 * profilo vede "Aggiungi la tua attività".
 */
export async function listBusinesses(userId: string): Promise<Business[]> {
  const db = createAdminClient();
  if (!db) return [];
  const { data } = await db
    .from("business_brains")
    .select("project_id, brand_name, extra, created_at")
    .eq("tenant_id", userId)
    .or(`project_id.eq.${DEFAULT_BUSINESS_ID},project_id.like.biz-%`)
    .order("created_at", { ascending: true });
  const rows = (data ?? []) as { project_id: string; brand_name: string | null; extra: Record<string, unknown> | null }[];
  return rows
    .filter((r) => isBusinessId(r.project_id) && (r.brand_name ?? "").trim())
    .sort((a, b) => (a.project_id === DEFAULT_BUSINESS_ID ? -1 : b.project_id === DEFAULT_BUSINESS_ID ? 1 : 0))
    .map((r) => ({
      id: r.project_id,
      name: (r.brand_name ?? "").trim(),
      website: typeof r.extra?.website === "string" ? r.extra.website : null,
    }));
}

export async function activeBusinessId(userId: string, businesses?: Business[]): Promise<string | null> {
  const list = businesses ?? (await listBusinesses(userId));
  const prefs = await readPreferences(userId);
  return resolveActiveBusiness(list, prefs[ACTIVE_BUSINESS_PREF]);
}

/** Può aggiungere un'attività: la prima sì, dalla seconda solo Pro/Max o admin. */
export async function userCanAddBusiness(user: User, count: number): Promise<boolean> {
  if (count === 0) return true;
  if (await resolveIsAdmin(user)) return true;
  const db = createAdminClient();
  if (!db) return false;
  const { data } = await db
    .from("user_agents")
    .select("agent_slug, status, stripe_subscription_id, config")
    .eq("user_id", user.id);
  const plan = currentPlan((data ?? []) as UserAgentRow[]);
  return canAddBusiness({ count, tier: plan?.tier ?? null, isAdmin: false });
}
