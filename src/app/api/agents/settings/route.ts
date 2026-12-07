import { NextResponse } from "next/server";
import { getSessionUser, createClient } from "@/lib/supabase/server";
import { getAgentRuntimeConfig } from "@/lib/agents/registry";
import { getAgentBySlug } from "@/lib/agents";

/** Strumenti dell'agente; un agente del catalogo senza runtime non ne ha. */
function agentTools(slug: string): string[] | null {
  const config = getAgentRuntimeConfig(slug);
  if (config) return config.tools;
  return getAgentBySlug(slug) ? [] : null;
}
import { actionGroupsForTools, sanitizeAgentSettings } from "@/lib/agents/agent-settings";
import { readAgentSettings, writeAgentSettings } from "@/lib/agents/agent-settings-store";

/**
 * GET/PUT /api/agents/settings
 *
 * Impostazioni di un agente per l'utente in sessione:
 * - GET ?agent=<slug> → budget e notifiche, livelli di autonomia salvati
 *   (default agente + per azione) e azioni con effetti dell'agente, già
 *   raggruppate per la pagina impostazioni;
 * - PUT { agentSlug, settings } → salva budget e notifiche.
 * Il livello di autonomia si cambia con PATCH /api/agents/autonomy.
 */

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const agentSlug = new URL(request.url).searchParams.get("agent")?.trim() ?? "";
  const tools = agentTools(agentSlug);
  if (!tools) return NextResponse.json({ error: "unknown_agent" }, { status: 404 });

  const client = await createClient();
  const [settings, autonomy] = await Promise.all([
    readAgentSettings(user.id, agentSlug),
    client
      ? client
          .from("agent_autonomy")
          .select("azione, livello, promozione_suggerita")
          .eq("tenant_id", user.id)
          .eq("agent_slug", agentSlug)
      : Promise.resolve({ data: [] as { azione: string | null; livello: string; promozione_suggerita: boolean }[] }),
  ]);
  const rows = (autonomy.data ?? []) as { azione: string | null; livello: string; promozione_suggerita: boolean }[];
  const actions: Record<string, string> = {};
  for (const row of rows) if (row.azione) actions[row.azione] = row.livello;

  return NextResponse.json(
    {
      settings,
      autonomy: {
        agentLevel: rows.find((r) => r.azione === null)?.livello ?? null,
        actions,
        promotionSuggested: rows.some((r) => r.promozione_suggerita),
      },
      actionGroups: actionGroupsForTools(tools),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: { agentSlug?: unknown; settings?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  const agentSlug = typeof body.agentSlug === "string" ? body.agentSlug.trim() : "";
  if (!agentTools(agentSlug)) {
    return NextResponse.json({ error: "unknown_agent" }, { status: 404 });
  }
  const settings = sanitizeAgentSettings(body.settings);
  const ok = await writeAgentSettings(user.id, agentSlug, settings);
  if (!ok) return NextResponse.json({ error: "db_unavailable" }, { status: 500 });
  return NextResponse.json({ ok: true, settings });
}
