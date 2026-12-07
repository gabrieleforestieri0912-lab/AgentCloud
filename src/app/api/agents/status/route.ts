import { NextResponse } from "next/server";
import { getSessionUser, createClient } from "@/lib/supabase/server";

/**
 * GET /api/agents/status?agent=<slug>
 *
 * Stato operativo di un agente per la chat: le sue automazioni (per
 * "Esegui ora" e la prossima esecuzione) e l'ultima esecuzione automatica,
 * cioè l'ultimo run legato a un'automazione (dal calendario o da
 * "Esegui ora"). Le run della chat non contano: le vede già l'utente.
 *
 * Client utente: la RLS di agent_schedules e agent_runs vincola al tenant.
 */
const SLUG = /^[a-z0-9][a-z0-9-]{0,63}$/;

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const slug = new URL(req.url).searchParams.get("agent") ?? "";
  if (!SLUG.test(slug)) return NextResponse.json({ error: "invalid_agent" }, { status: 400 });
  const client = await createClient();
  if (!client) return NextResponse.json({ error: "db_unavailable" }, { status: 500 });

  const [schedules, runs] = await Promise.all([
    client
      .from("agent_schedules")
      .select("id, name, status, next_run_at")
      .eq("tenant_id", user.id)
      .eq("agent_slug", slug)
      .order("next_run_at", { ascending: true, nullsFirst: false })
      .limit(20),
    client
      .from("agent_runs")
      .select("id, status, started_at, finished_at, errore, trigger")
      .eq("user_id", user.id)
      .eq("agent_slug", slug)
      .not("schedule_id", "is", null)
      .order("started_at", { ascending: false })
      .limit(1),
  ]);
  if (schedules.error) return NextResponse.json({ error: "db_unavailable" }, { status: 500 });

  return NextResponse.json(
    {
      schedules: schedules.data ?? [],
      lastRun: runs.data?.[0] ?? null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
