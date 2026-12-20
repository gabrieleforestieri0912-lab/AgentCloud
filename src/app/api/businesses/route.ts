import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { writePreference } from "@/lib/user-preferences";
import {
  ACTIVE_BUSINESS_PREF,
  DEFAULT_BUSINESS_ID,
  cleanBusinessName,
  cleanWebsite,
  isBusinessId,
  newBusinessId,
} from "@/lib/businesses";
import { activeBusinessId, listBusinesses, userCanAddBusiness } from "@/lib/businesses-server";

/**
 * Attività dell'utente (vedi lib/businesses.ts).
 *
 * GET   → `{ businesses, activeId, canAdd }`
 * POST  `{ name, website? }` → crea un'attività e la rende attiva. La prima è
 *       inclusa in ogni piano; dalla seconda serve Pro o Max (402 `pro_required`).
 * PATCH `{ activeId }` → cambia l'attività attiva.
 */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const businesses = await listBusinesses(user.id);
  const [activeId, canAdd] = await Promise.all([
    activeBusinessId(user.id, businesses),
    userCanAddBusiness(user, businesses.length),
  ]);
  return NextResponse.json({ businesses, activeId, canAdd });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { name?: unknown; website?: unknown };
  const name = cleanBusinessName(body.name);
  if (!name) return NextResponse.json({ error: "invalid_name" }, { status: 400 });
  const website = cleanWebsite(body.website);

  const businesses = await listBusinesses(user.id);
  if (businesses.length >= 20) return NextResponse.json({ error: "too_many" }, { status: 400 });
  if (!(await userCanAddBusiness(user, businesses.length))) {
    return NextResponse.json({ error: "pro_required" }, { status: 402 });
  }

  const db = createAdminClient();
  if (!db) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  // La prima attività riusa la riga "default" (la Memoria aziendale che
  // l'utente può aver già iniziato): si aggiornano solo nome e sito.
  const id = businesses.length === 0 ? DEFAULT_BUSINESS_ID : newBusinessId();
  const { data: existing } = await db
    .from("business_brains")
    .select("extra")
    .eq("tenant_id", user.id)
    .eq("project_id", id)
    .maybeSingle();
  const extra = { ...((existing?.extra as Record<string, unknown> | null) ?? {}), website };
  const { error } = existing
    ? await db
        .from("business_brains")
        .update({ brand_name: name, extra, updated_at: new Date().toISOString() })
        .eq("tenant_id", user.id)
        .eq("project_id", id)
    : await db.from("business_brains").insert({ tenant_id: user.id, project_id: id, brand_name: name, extra });
  if (error) return NextResponse.json({ error: "db_error" }, { status: 500 });

  await writePreference(user.id, ACTIVE_BUSINESS_PREF, id);
  return NextResponse.json({ business: { id, name, website }, activeId: id });
}

export async function PATCH(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { activeId?: unknown };
  if (!isBusinessId(body.activeId)) return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  const businesses = await listBusinesses(user.id);
  if (!businesses.some((b) => b.id === body.activeId)) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }
  const ok = await writePreference(user.id, ACTIVE_BUSINESS_PREF, body.activeId);
  if (!ok) return NextResponse.json({ error: "save_failed" }, { status: 500 });
  return NextResponse.json({ activeId: body.activeId });
}
