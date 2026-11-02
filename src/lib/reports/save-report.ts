/**
 * Save a daily/weekly business report to the database.
 * Used by business-manager agent to store report history.
 */

import { createAdminClient } from "@/lib/supabase/admin";

export type ReportSaveInput = {
  userId: string;
  agentSlug: string;
  storeId?: string | null;
  reportType: "daily" | "weekly";
  periodStart: string; // ISO date
  periodEnd: string; // ISO date
  content: string;
  metadata?: Record<string, unknown>;
};

export async function saveReport(input: ReportSaveInput): Promise<{ ok: boolean; id?: string; error?: string }> {
  const client = createAdminClient();
  if (!client) {
    return { ok: false, error: "db_unavailable" };
  }

  try {
    const { data, error } = await client
      .from("reports")
      .insert({
        user_id: input.userId,
        agent_slug: input.agentSlug,
        store_id: input.storeId || null,
        report_type: input.reportType,
        period_start: input.periodStart,
        period_end: input.periodEnd,
        content: input.content,
        metadata: input.metadata || {},
      })
      .select("id")
      .single();

    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true, id: data.id };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

/**
 * Get recent reports for a user/agent.
 */
export async function getRecentReports(
  userId: string,
  agentSlug?: string,
  limit: number = 10,
): Promise<Array<{ id: string; report_type: string; period_start: string; period_end: string; created_at: string }>> {
  const client = createAdminClient();
  if (!client) return [];

  try {
    const query = client
      .from("reports")
      .select("id, report_type, period_start, period_end, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (agentSlug) {
      query.eq("agent_slug", agentSlug);
    }

    const { data, error } = await query;
    if (error || !data) return [];

    return data;
  } catch {
    return [];
  }
}
