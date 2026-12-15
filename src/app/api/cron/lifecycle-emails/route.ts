import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyCronOrAdminToken } from "@/lib/admin-token";
import { sendLifecycleEmails } from "@/lib/lifecycle-emails";

export const runtime = "nodejs";

/**
 * GET /api/cron/lifecycle-emails — cron giornaliero (vercel.json): benvenuti
 * mancati e promemoria "collega lo store" dopo 3 giorni. Autenticato con
 * `Authorization: Bearer $CRON_SECRET` (o `$ADMIN_API_TOKEN` a mano).
 */
export async function GET(request: Request) {
  if (!verifyCronOrAdminToken(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const db = createAdminClient();
  if (!db) return NextResponse.json({ error: "database not configured" }, { status: 500 });
  return NextResponse.json(await sendLifecycleEmails(db));
}
