import { getSessionUser } from "@/lib/supabase/server";
import { deleteInstruction, listInstructions, saveInstruction } from "@/lib/agents/instructions";

/**
 * GET/POST/DELETE /api/user/instructions
 *
 * Memoria delle istruzioni dell'utente, valide per tutti gli agenti (pagina
 * Personalizzazione). L'account è sempre quello della sessione.
 */
const headers = { "Cache-Control": "no-store" };

export async function GET() {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401, headers });
  const instructions = await listInstructions(user.id);
  if (!instructions) return Response.json({ error: "unavailable" }, { status: 500, headers });
  return Response.json({ instructions }, { headers });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401, headers });
  const body = ((await req.json().catch(() => null)) ?? {}) as { text?: unknown };
  const result = await saveInstruction(user.id, body.text);
  if (!result.ok) {
    return Response.json({ error: result.reason }, { status: result.reason === "unavailable" ? 500 : 400, headers });
  }
  return Response.json({ instruction: result.instruction }, { status: 201, headers });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401, headers });
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ error: "invalid" }, { status: 400, headers });
  if (!(await deleteInstruction(user.id, id))) return Response.json({ error: "unavailable" }, { status: 500, headers });
  return Response.json({ ok: true }, { headers });
}
