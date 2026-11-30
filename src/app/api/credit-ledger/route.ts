import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("user");
  const projectId = searchParams.get("project") || "default";
  if (!userId) return NextResponse.json({ error: "missing user" }, { status: 400 });
  const db = createAdminClient();
  if (!db) return NextResponse.json({ error: "no db" }, { status: 500 });
  const { data } = await db.from("credit_ledger").select("*").eq("tenant_id", userId).eq("project_id", projectId).order("created_at", { ascending: true });
  return NextResponse.json(data ?? []);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { userId, projectId, delta, reason, agentSlug } = body;
  if (!userId || !reason || typeof delta !== "number") return NextResponse.json({ error: "missing params" }, { status: 400 });
  const db = createAdminClient();
  if (!db) return NextResponse.json({ error: "no db" }, { status: 500 });
  // compute balance
  const { data: last } = await db.from("credit_ledger").select("balance_after").eq("tenant_id", userId).eq("project_id", projectId || "default").order("created_at", { ascending: false }).limit(1).maybeSingle();
  const balance = (last?.balance_after ?? 500) + delta;
  const { data, error } = await db.from("credit_ledger").insert({
    tenant_id: userId,
    project_id: projectId || "default",
    agent_slug: agentSlug ?? null,
    delta,
    reason,
    balance_after: balance,
  }).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}