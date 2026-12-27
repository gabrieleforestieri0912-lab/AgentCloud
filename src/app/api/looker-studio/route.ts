/**
 * API Route: /api/looker-studio
 *
 * Espone i dati dashboard in formato compatibile con Google Looker Studio.
 *
 * GET /api/looker-studio?agent=seo-agent&format=csv
 * GET /api/looker-studio?agent=seo-agent&format=json
 *
 * Supporta:
 * - format=csv  → CSV per import in Google Sheets / Looker Studio
 * - format=json → JSON per Community Connector
 * - format=schema → Schema dei campi per Looker Studio
 *
 * Autenticazione: richiede sessione valida (middleware check).
 */

import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  formatForLookerStudio,
  generateLookerStudioCsv,
  aggregateRunsByDay,
  generateLookerStudioJson,
  getLookerStudioSchema,
  type UsageRun,
} from "@/lib/tools/looker-studio";
import { getAgentBySlug } from "@/lib/agents";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 1000;
/** Tetto di sicurezza: 20.000 run in 30 giorni per un solo agente. */
const MAX_PAGES = 20;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const agentSlug = searchParams.get("agent");
  const format = searchParams.get("format") || "json";

  // Schema endpoint (non richiede dati)
  if (format === "schema") {
    return NextResponse.json(getLookerStudioSchema());
  }

  if (!agentSlug) {
    return NextResponse.json(
      { error: "Parameter 'agent' is required" },
      { status: 400 },
    );
  }

  // Autenticazione
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Recupera dati usage dal database
  const db = createAdminClient();
  if (!db) {
    return NextResponse.json(
      { error: "Database not available" },
      { status: 503 },
    );
  }

  // I consumi si leggono dalle run reali (`agent_runs`), a pagine: prima la
  // route interrogava `agent_usage_daily`, che nel database non è mai esistita.
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const runs: UsageRun[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    let query = db
      .from("agent_runs")
      .select("started_at, input_tokens, output_tokens")
      .eq("user_id", user.id)
      .gte("started_at", since)
      .order("started_at", { ascending: true })
      .order("id", { ascending: true })
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);
    // "all": il report di tutto l'account, dal riquadro della dashboard.
    if (agentSlug !== "all") query = query.eq("agent_slug", agentSlug);
    const { data, error } = await query;
    if (error) {
      console.error("[looker-studio] usage query failed:", error.message);
      return NextResponse.json({ error: "Usage data not available" }, { status: 503 });
    }
    runs.push(...((data ?? []) as UsageRun[]));
    if (!data || data.length < PAGE_SIZE) break;
  }

  const agent = getAgentBySlug(agentSlug);
  const agentName = agentSlug === "all" ? "AgentCloud" : agent?.name || agentSlug;

  // Nessuna run nel periodo: il report esce vuoto. Mai numeri di esempio in
  // un'esportazione che l'utente legge come dati reali.
  const daily = aggregateRunsByDay(runs);

  const dataset = formatForLookerStudio(daily, agentName, agentSlug);

  // Risposta in base al formato richiesto
  if (format === "csv") {
    const csv = generateLookerStudioCsv(dataset);
    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="agentcloud-${agentSlug}-report.csv"`,
      },
    });
  }

  // Default: JSON
  return NextResponse.json({
    ...dataset,
    json: generateLookerStudioJson(dataset),
  });
}
