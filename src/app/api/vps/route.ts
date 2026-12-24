import { NextResponse, type NextRequest } from "next/server";
import { logAudit } from "@/lib/audit";
import { RATE_LIMIT_WINDOWS, rateLimit } from "@/lib/rate-limit";
import { getSessionUser } from "@/lib/supabase/server";
import { VpsError, parseVpsTarget, runOnVps } from "@/lib/vps/ssh";
import { deleteVps, saveVps } from "@/lib/vps/store";

export const maxDuration = 60;

/**
 * POST /api/vps { host, port, username, auth: "password" | "key", secret }
 * Prova il collegamento SSH e, solo se riesce, salva le credenziali cifrate.
 * Non le restituisce mai.
 */
export async function POST(req: NextRequest) {
  // JSON obbligatorio: da un altro sito il browser chiederebbe prima il permesso (CORS), che non c'è.
  if (!req.headers.get("content-type")?.startsWith("application/json")) {
    return NextResponse.json({ error: "invalid" }, { status: 415 });
  }
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  // Il server si collega a un indirizzo scelto dall'utente: niente scansioni né tentativi di password.
  const rl = await rateLimit("vps-connect", user.id, { limit: 10, windowMs: RATE_LIMIT_WINDOWS.HOUR_MS });
  if (!rl.allowed) return NextResponse.json({ error: "rate" }, { status: 429 });

  try {
    const target = parseVpsTarget(((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>);
    const { fingerprint } = await runOnVps(target, "true", { timeoutMs: 15_000 });
    await saveVps(user.id, { ...target, fingerprint });
    logAudit("vps_connected", { tenantId: user.id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof VpsError) return NextResponse.json({ error: error.code }, { status: 400 });
    console.error("[vps]", error);
    return NextResponse.json({ error: "generic" }, { status: 500 });
  }
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    await deleteVps(user.id);
    logAudit("vps_disconnected", { tenantId: user.id });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[vps]", error);
    return NextResponse.json({ error: "generic" }, { status: 500 });
  }
}
