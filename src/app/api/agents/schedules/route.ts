import { NextResponse } from "next/server";
import { getSessionUser, createClient } from "@/lib/supabase/server";
import type { AgentScheduleRow } from "@/types/agents-db";
import { nextRuns } from "@/lib/agents/cron";
import { createSchedule } from "@/lib/agents/schedules";
import { loadScheduleSessions } from "@/lib/agents/schedule-sessions";

/**
 * GET/POST /api/agents/schedules (Fase 3)
 *
 * GET — gli schedule del tenant, con l'anteprima delle prossime 5 esecuzioni
 *       (calcolata lato server: la UI non reimplementa il cron) e le ultime
 *       sessioni (run) di ciascuno.
 * POST — creazione: validazione cron + timezone + frequenza minima (D8) e
 *        scheletro `next_run_at`; l'agente deve essere tra quelli attivi
 *        dell'utente (`user_agents`).
 *
 * Tutto con il client Utente (RLS attiva: le policy di `agent_schedules`
 * vincolano a auth.uid()::text = tenant_id).
 */

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const client = await createClient();
  if (!client) {
    return NextResponse.json({ error: "db_unavailable" }, { status: 500 });
  }

  const [{ data: schedules, error }, { data: owned }] = await Promise.all([
    client
      .from("agent_schedules")
      .select("*")
      .eq("tenant_id", user.id)
      .order("created_at", { ascending: false }),
    client
      .from("user_agents")
      .select("agent_slug, status")
      .eq("user_id", user.id)
      .eq("status", "active"),
  ]);
  if (error) {
    return NextResponse.json({ error: "db_unavailable" }, { status: 500 });
  }

  const rows = (schedules ?? []) as AgentScheduleRow[];
  const sessions = await loadScheduleSessions(client, user.id, rows.map((r) => r.id));
  const withPreview = rows.map((row) => {
    let upcoming: string[] = [];
    try {
      upcoming = nextRuns(row.cron, row.timezone, 5);
    } catch {
      upcoming = [];
    }
    return { ...row, upcoming, sessions: sessions[row.id] ?? [] };
  });

  return NextResponse.json(
    {
      schedules: withPreview,
      ownedAgents: (owned ?? []).map((a) => a.agent_slug),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const client = await createClient();
  if (!client) {
    return NextResponse.json({ error: "db_unavailable" }, { status: 500 });
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object") throw new Error("empty");
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const result = await createSchedule(client, user.id, body);
  if (!result.ok) {
    return NextResponse.json(
      { error: result.error, ...(result.message ? { message: result.message } : {}) },
      { status: result.status },
    );
  }
  return NextResponse.json({ schedule: result.schedule }, { status: 201 });
}
