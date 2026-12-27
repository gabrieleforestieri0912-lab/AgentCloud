import { NextRequest, NextResponse } from "next/server";
import { issueResumariKey, redeemConnectCode, revokeResumariKey } from "@/lib/connect-resumari";
import { isApiKey } from "@/lib/supabase/pat";

/** POST { code, code_verifier } → { key, email }. Chiamata dal server di Resumari, senza sessione. */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { code?: unknown; code_verifier?: unknown } | null;
  const userId =
    typeof body?.code === "string" && typeof body.code_verifier === "string"
      ? redeemConnectCode(body.code, body.code_verifier)
      : null;
  if (!userId) return NextResponse.json({ error: "invalid_grant" }, { status: 400 });

  const issued = await issueResumariKey(userId);
  if (!issued) return NextResponse.json({ error: "store_failed" }, { status: 500 });
  return NextResponse.json(issued, { headers: { "Cache-Control": "no-store" } });
}

/** DELETE con `Bearer ack_…`: Resumari revoca la propria chiave quando l'utente scollega. */
export async function DELETE(req: NextRequest) {
  const key = (req.headers.get("authorization") ?? "").replace(/^Bearer /, "").trim();
  if (!isApiKey(key)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    return (await revokeResumariKey(key))
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ error: "unauthorized" }, { status: 401 });
  } catch {
    return NextResponse.json({ error: "store_failed" }, { status: 500 });
  }
}
