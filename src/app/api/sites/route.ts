import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  FREE_SITE_LIMIT,
  MAX_SITE_BYTES,
  byteLength,
  hasPasswordField,
  isValidSlug,
  siteUrl,
  sitesDomain,
} from "@/lib/sites";

/**
 * Siti pubblicati dalla pagina Crea (vedi src/lib/sites.ts).
 *
 * GET    → { domain, limit, sites: [{ slug, title, url, updated_at }] }
 * POST   { slug, title, html } → pubblica o aggiorna un proprio sito → { slug, url }
 * DELETE ?slug= → ritira un proprio sito
 */

const noStore = { "Cache-Control": "no-store" };
const fail = (error: string, status: number) => NextResponse.json({ error }, { status, headers: noStore });

export async function GET() {
  const user = await getSessionUser();
  if (!user?.id) return fail("unauthorized", 401);
  const domain = sitesDomain();
  const db = createAdminClient();
  if (!domain || !db) return NextResponse.json({ domain: null, limit: FREE_SITE_LIMIT, sites: [] }, { headers: noStore });
  const { data, error } = await db
    .from("published_sites")
    .select("slug, title, updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });
  if (error) return fail("store_failed", 500);
  const sites = (data ?? []).map((s) => ({ ...s, url: siteUrl(s.slug, domain) }));
  return NextResponse.json({ domain, limit: FREE_SITE_LIMIT, sites }, { headers: noStore });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user?.id) return fail("unauthorized", 401);
  const domain = sitesDomain();
  const db = createAdminClient();
  if (!domain || !db) return fail("not_configured", 503);

  let body: { slug?: unknown; title?: unknown; html?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return fail("invalid_json", 400);
  }
  const { slug, html } = body;
  const title = typeof body.title === "string" ? body.title.slice(0, 200) : "";
  if (!isValidSlug(slug)) return fail("invalid_slug", 400);
  if (typeof html !== "string" || !html.trim()) return fail("invalid_html", 400);
  if (byteLength(html) > MAX_SITE_BYTES) return fail("too_large", 413);
  if (hasPasswordField(html)) return fail("password_field", 422);

  const { data: existing, error: readError } = await db
    .from("published_sites")
    .select("user_id")
    .eq("slug", slug)
    .maybeSingle();
  if (readError) return fail("store_failed", 500);
  if (existing && existing.user_id !== user.id) return fail("taken", 409);

  if (existing) {
    const { error } = await db
      .from("published_sites")
      .update({ html, title, updated_at: new Date().toISOString() })
      .eq("slug", slug)
      .eq("user_id", user.id);
    if (error) return fail("store_failed", 500);
  } else {
    const { count, error: countError } = await db
      .from("published_sites")
      .select("slug", { count: "exact", head: true })
      .eq("user_id", user.id);
    if (countError) return fail("store_failed", 500);
    if ((count ?? 0) >= FREE_SITE_LIMIT) return fail("limit", 403);
    const { error } = await db.from("published_sites").insert({ slug, user_id: user.id, title, html });
    // Due utenti sullo stesso nome nello stesso istante: vince il primo.
    if (error) return fail(error.code === "23505" ? "taken" : "store_failed", error.code === "23505" ? 409 : 500);
  }
  return NextResponse.json({ slug, url: siteUrl(slug, domain) }, { headers: noStore });
}

export async function DELETE(req: Request) {
  const user = await getSessionUser();
  if (!user?.id) return fail("unauthorized", 401);
  const db = createAdminClient();
  if (!db) return fail("not_configured", 503);
  const slug = new URL(req.url).searchParams.get("slug");
  if (!isValidSlug(slug)) return fail("invalid_slug", 400);
  const { error } = await db.from("published_sites").delete().eq("slug", slug).eq("user_id", user.id);
  if (error) return fail("store_failed", 500);
  return NextResponse.json({ ok: true }, { headers: noStore });
}
