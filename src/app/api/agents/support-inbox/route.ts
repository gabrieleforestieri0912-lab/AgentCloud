import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { autoReplyEnabled, readInboxWatch, setInboxWatch } from "@/lib/agents/background/inbox-watch";
import { getValidGoogleAccessToken } from "@/lib/google/token";

/**
 * GET/PUT /api/agents/support-inbox
 *
 * Controllo automatico della casella del Support Agent (ogni 5 minuti):
 * - GET → { enabled, lastCheckedAt, gmailConnected, autoReply }
 *   (`autoReply` si cambia con PATCH /api/agents/autonomy su gmail_send)
 * - PUT { enabled } → accende o spegne. Senza Gmail collegato non si accende.
 */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const [state, token, autoReply] = await Promise.all([
    readInboxWatch(user.id),
    getValidGoogleAccessToken(user.id).catch(() => null),
    autoReplyEnabled(user.id),
  ]);
  return NextResponse.json({ ...state, gmailConnected: Boolean(token), autoReply }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as { enabled?: unknown } | null;
  if (typeof body?.enabled !== "boolean") return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  if (body.enabled) {
    const token = await getValidGoogleAccessToken(user.id).catch(() => null);
    if (!token) return NextResponse.json({ error: "gmail_not_connected" }, { status: 409 });
  }
  const ok = await setInboxWatch(user.id, body.enabled);
  if (!ok) return NextResponse.json({ error: "db_unavailable" }, { status: 503 });
  return NextResponse.json(await readInboxWatch(user.id));
}
