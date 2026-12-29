import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { cleanWebsite, isBusinessId } from "@/lib/businesses";
import { getSessionUser } from "@/lib/supabase/server";

/**
 * Business Brain del progetto, per l'utente autenticato.
 *
 * Il tenant è SEMPRE l'utente della sessione: `user`/`userId` passati dal
 * client vengono ignorati. Prima la route li usava con il client
 * service-role, quindi chiunque poteva leggere o sovrascrivere il brain di
 * un altro utente.
 */

const MAX_TEXT = 2000;
const MAX_ITEMS = 100;

function text(value: unknown): string | null {
  return typeof value === "string" ? value.slice(0, MAX_TEXT) : null;
}

function list(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v): v is string => typeof v === "string")
    .slice(0, MAX_ITEMS)
    .map((v) => v.slice(0, MAX_TEXT));
}

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("project") || "default";
  const db = createAdminClient();
  if (!db) return NextResponse.json({ error: "no db" }, { status: 500 });
  const { data, error } = await db
    .from("business_brains")
    .select("*")
    .eq("tenant_id", user.id)
    .eq("project_id", projectId)
    .maybeSingle();
  if (error) return NextResponse.json({ error: "db_error" }, { status: 500 });
  return NextResponse.json(data ?? null);
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const body: unknown = await req.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }
  const fields = body as Record<string, unknown>;
  const projectId = text(fields.projectId);
  if (!projectId) return NextResponse.json({ error: "missing params" }, { status: 400 });

  const db = createAdminClient();
  if (!db) return NextResponse.json({ error: "no db" }, { status: 500 });

  // Il sito sta in `extra`: si cambia solo se arriva, senza perdere il resto.
  let extra: Record<string, unknown> | undefined;
  if (typeof fields.website === "string" && isBusinessId(projectId)) {
    const { data: existing, error: readError } = await db
      .from("business_brains")
      .select("extra")
      .eq("tenant_id", user.id)
      .eq("project_id", projectId)
      .maybeSingle();
    if (readError) return NextResponse.json({ error: "db_error" }, { status: 500 });
    extra = { ...((existing?.extra as Record<string, unknown> | null) ?? {}), website: cleanWebsite(fields.website) };
  }

  const { data, error } = await db
    .from("business_brains")
    .upsert(
      {
        tenant_id: user.id,
        project_id: projectId,
        brand_name: text(fields.brandName),
        tone_of_voice: text(fields.toneOfVoice),
        offer: text(fields.offer),
        target_audience: text(fields.targetAudience),
        decisions: list(fields.decisions),
        assets: list(fields.assets),
        ...(extra ? { extra } : {}),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "tenant_id,project_id" },
    )
    .select()
    .single();
  if (error) return NextResponse.json({ error: "db_error" }, { status: 500 });
  return NextResponse.json(data);
}
