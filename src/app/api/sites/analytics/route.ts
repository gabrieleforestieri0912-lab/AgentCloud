import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { siteUrl, sitesDomain } from "@/lib/sites";
import { aggregateVisits, PERIODS, type Period, type VisitRow } from "@/lib/site-visits";

/**
 * Analitiche dei siti pubblicati dall'utente (vedi src/lib/site-visits.ts).
 *
 * GET ?period=7|30[&slug=] → { sites: [{ slug, title, url }], data: VisitorsData }
 * `data` è null quando l'utente non ha siti pubblicati.
 */

const noStore = { "Cache-Control": "no-store" };
const DAY = 86_400_000;
/** shortcut: tetto di righe lette per richiesta; oltre, aggregare in SQL. */
const MAX_ROWS = 50_000;

export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: noStore });
  const params = new URL(req.url).searchParams;
  const asked = Number(params.get("period"));
  const period: Period = (PERIODS as readonly number[]).includes(asked) ? (asked as Period) : 7;
  const slug = params.get("slug");

  const db = createAdminClient();
  const domain = sitesDomain();
  if (!db || !domain) return NextResponse.json({ sites: [], data: null }, { headers: noStore });

  const { data: sites, error: sitesError } = await db
    .from("published_sites")
    .select("slug, title")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });
  if (sitesError) return NextResponse.json({ error: "store_failed" }, { status: 500, headers: noStore });
  const list = (sites ?? []).map((s) => ({ ...s, url: siteUrl(s.slug, domain) }));
  if (list.length === 0) return NextResponse.json({ sites: [], data: null }, { headers: noStore });

  const now = Date.now();
  // Due periodi: quello chiesto e quello prima, per la variazione.
  const since = new Date(now - (period * 2 + 1) * DAY).toISOString();
  let query = db
    .from("site_visits")
    .select("id, slug, at, path, source, country, city, lat, lon, device, visitor")
    .eq("user_id", user.id)
    .gte("at", since)
    .order("at", { ascending: false })
    .limit(MAX_ROWS);
  if (slug && list.some((s) => s.slug === slug)) query = query.eq("slug", slug);
  const { data: rows, error } = await query;
  if (error) return NextResponse.json({ error: "store_failed" }, { status: 500, headers: noStore });

  return NextResponse.json(
    { sites: list, data: aggregateVisits((rows ?? []) as VisitRow[], period, now) },
    { headers: noStore },
  );
}
