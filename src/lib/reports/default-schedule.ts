/**
 * Create a default Daily Business Report schedule for business-manager users.
 * Cron: 0 8 * * * (every day at 8:00 AM)
 * Timezone: Europe/Rome
 */

import { createAdminClient } from "@/lib/supabase/admin";
import { nextRuns } from "@/lib/agents/cron";

export async function createDefaultDailyReportSchedule(userId: string): Promise<{ ok: boolean; error?: string }> {
  const client = createAdminClient();
  if (!client) {
    return { ok: false, error: "db_unavailable" };
  }

  try {
    // Check if user has business-manager active
    const { data: owned, error: ownedError } = await client
      .from("user_agents")
      .select("agent_slug")
      .eq("user_id", userId)
      .eq("agent_slug", "business-manager")
      .eq("status", "active")
      .maybeSingle();

    if (ownedError || !owned) {
      return { ok: false, error: "business_manager_not_owned" };
    }

    // Check if schedule already exists
    const { data: existing } = await client
      .from("agent_schedules")
      .select("id")
      .eq("tenant_id", userId)
      .eq("agent_slug", "business-manager")
      .eq("name", "Daily Business Report")
      .maybeSingle();

    if (existing) {
      return { ok: true }; // Already exists
    }

    // Calculate next run
    const upcoming = nextRuns("0 8 * * *", "Europe/Rome", 1);

    // Create the schedule
    const { error } = await client
      .from("agent_schedules")
      .insert({
        tenant_id: userId,
        agent_slug: "business-manager",
        name: "Daily Business Report",
        instructions: `Genera un report giornaliero del negozio e-commerce per le ultime 24 ore.

Il report deve includere:
1. Vendite del periodo: fatturato, numero ordini, valore medio ordine
2. Prodotti più venduti e prodotti in calo
3. Prodotti con scorta bassa (usa shopify_search_products / woo_list_products)
4. Ordini problematici: pagamenti falliti, ordini bloccati, indirizzi sospetti (usa shopify_get_order_status / woo_get_order)
5. Anomalie principali rilevate
6. Suggerimenti operativi generati dai dati

Salva il report con write_file come "report-{store}-{data}.md" e, se Google Sheets è collegato, append una riga riepilogativa con sheets_append_row. Invia il report via email all'utente.`,
        cron: "0 8 * * *",
        timezone: "Europe/Rome",
        status: "active",
        next_run_at: upcoming[0],
        created_by: userId,
      });

    if (error) {
      return { ok: false, error: error.message };
    }

    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}
