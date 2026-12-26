import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { readAgentNames } from "@/lib/agents/agent-settings-store";

/** GET /api/agents/names → nomi dati dall'utente in sessione ai suoi agenti. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json({ names: await readAgentNames(user.id) }, { headers: { "Cache-Control": "no-store" } });
}
