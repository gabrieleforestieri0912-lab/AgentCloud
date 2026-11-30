import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get("project") || "default";
  const userId = searchParams.get("user");
  if (!userId) return NextResponse.json({ error: "missing user" }, { status: 400 });
  const db = createAdminClient();
  if (!db) return NextResponse.json({ error: "no db" }, { status: 500 });
  const { data } = await db.from("business_brains").select("*").eq("tenant_id", userId).eq("project_id", projectId).maybeSingle();
  return NextResponse.json(data ?? null);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { userId, projectId, ...fields } = body;
  if (!userId || !projectId) return NextResponse.json({ error: "missing params" }, { status: 400 });
  const db = createAdminClient();
  if (!db) return NextResponse.json({ error: "no db" }, { status: 500 });
  const { data, error } = await db.from("business_brains").upsert({
    tenant_id: userId,
    project_id: projectId,
    brand_name: fields.brandName ?? null,
    tone_of_voice: fields.toneOfVoice ?? null,
    offer: fields.offer ?? null,
    target_audience: fields.targetAudience ?? null,
    decisions: fields.decisions ?? [],
    assets: fields.assets ?? [],
    updated_at: new Date().toISOString(),
  }, { onConflict: "tenant_id,project_id" }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}