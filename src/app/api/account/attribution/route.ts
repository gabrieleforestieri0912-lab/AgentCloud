import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSignupSourceId, shouldAskSignupSource, type SignupSource } from "@/lib/attribution";
import { saveInAppSignupSource } from "@/lib/attribution-server";

/**
 * Provenienza dell'account (vedi lib/attribution.ts).
 *
 * GET  → `{ ask }`: va mostrata la domanda "Come ci hai conosciuto?".
 * POST → `{ source }` salva la risposta, oppure `{ skip: true }` registra che
 *        l'utente non vuole rispondere (non gliela si ripropone).
 *
 * Si scrive solo su account nuovi senza provenienza: una risposta già data
 * non si sovrascrive.
 */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ask: false });
  if (!shouldAskSignupSource(user)) return NextResponse.json({ ask: false });
  // Registrato con email dal browser interno di un social: la pagina di
  // registrazione ha lasciato l'indizio, niente domanda.
  const hint = (user.user_metadata as Record<string, unknown> | undefined)?.signup_in_app;
  const admin = createAdminClient();
  if (admin && isSignupSourceId(hint)) {
    await saveInAppSignupSource(admin, user.id, hint);
    return NextResponse.json({ ask: false });
  }
  return NextResponse.json({ ask: true });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => ({}))) as { source?: unknown; skip?: unknown };
  const skip = body.skip === true;
  if (!skip && !isSignupSourceId(body.source)) {
    return NextResponse.json({ error: "invalid_source" }, { status: 400 });
  }
  if (!shouldAskSignupSource(user)) return NextResponse.json({ status: "already" });

  const admin = createAdminClient();
  if (!admin) return NextResponse.json({ error: "unavailable" }, { status: 503 });

  const appMetadata = (user.app_metadata ?? {}) as Record<string, unknown>;
  const answer: SignupSource | null = isSignupSourceId(body.source)
    ? { source: body.source, method: "asked", at: new Date().toISOString() }
    : null;
  const update = skip || !answer ? { signup_source_skipped: true } : { signup_source: answer };
  const { error } = await admin.auth.admin.updateUserById(user.id, {
    app_metadata: { ...appMetadata, ...update },
  });
  if (error) return NextResponse.json({ error: "save_failed" }, { status: 500 });
  return NextResponse.json({ status: skip ? "skipped" : "saved" });
}
