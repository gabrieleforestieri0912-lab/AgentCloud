import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { rateLimit, RATE_LIMIT_WINDOWS } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request-ip";

/**
 * POST /api/consent-log
 *
 * Registra una decisione di consenso cookie (best effort): la prova del
 * consenso serve a noi, non all'utente, quindi un errore qui non deve
 * mai rompere il banner — la scelta resta comunque nel cookie `ac_consent`.
 *
 * Body: { action, version, categories }
 * La route è in PUBLIC_PATHS: gli ospiti anonimi devono poter registrare
 * il rifiuto senza avere una sessione.
 */
const logSchema = z.object({
  action: z.enum(["accept_all", "reject_all", "custom", "revoke"]),
  version: z.string().min(1).max(16),
  categories: z.object({
    necessary: z.literal(true),
    preferences: z.boolean(),
    analytics: z.boolean(),
    marketing: z.boolean(),
  }),
});

export async function POST(request: Request) {
  const rl = await rateLimit("consent-log", getClientIp(request), {
    limit: 20,
    windowMs: RATE_LIMIT_WINDOWS.MINUTE_MS,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } },
    );
  }

  const parsed = logSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  const admin = createAdminClient();
  if (!admin) {
    // Ambiente senza service key (sviluppo): nessun log, nessun errore.
    return NextResponse.json({ ok: true });
  }

  // L'utente è opzionale: il consenso dell'ospite va registrato lo stesso.
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await admin.from("consent_logs").insert({
    user_id: user?.id ?? null,
    version: parsed.data.version,
    action: parsed.data.action,
    categories: parsed.data.categories,
  });
  if (error) {
    console.error("[consent-log] insert failed:", error.message);
  }

  return NextResponse.json({ ok: true });
}
