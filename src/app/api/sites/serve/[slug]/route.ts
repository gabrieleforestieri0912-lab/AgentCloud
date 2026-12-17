import { createAdminClient } from "@/lib/supabase/admin";
import { PUBLIC_SUPPORT_EMAIL } from "@/lib/email-config";
import { isValidSlug, siteLabelFromHost, sitesDomain, withBadge } from "@/lib/sites";
import {
  cleanPath,
  deviceOf,
  geoFromHeaders,
  isBot,
  isPagePath,
  sourceOf,
  visitorHash,
  withVisitBeacon,
} from "@/lib/site-visits";

/**
 * Serve un sito pubblicato. Ci arriva solo il proxy, riscrivendo
 * `<slug>.<SITES_DOMAIN>/…` (vedi src/proxy.ts). Il controllo dell'host è la
 * difesa principale: aperto da www.agentcloud.agency questo HTML girerebbe
 * con l'origine dell'app, quindi fuori dal dominio dei siti risponde 404.
 */
type RouteContext = { params: Promise<{ slug: string }> };

const notFound = () =>
  new Response(
    '<!doctype html><meta charset="utf-8"><title>Site not found</title><p style="font:16px system-ui;margin:20vh auto;text-align:center">This site does not exist or has been removed.</p>',
    { status: 404, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } },
  );

export async function GET(req: Request, context: RouteContext) {
  const { slug } = await context.params;
  const host = req.headers.get("host");
  if (!isValidSlug(slug) || siteLabelFromHost(host, sitesDomain()) !== slug) return notFound();

  const db = createAdminClient();
  if (!db) return notFound();
  const { data } = await db.from("published_sites").select("html").eq("slug", slug).maybeSingle();
  if (!data) return notFound();

  return new Response(withVisitBeacon(withBadge(data.html, host!, PUBLIC_SUPPORT_EMAIL)), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      // Breve: un aggiornamento o un ritiro si vedono entro mezzo minuto.
      "Cache-Control": "public, max-age=0, s-maxage=30",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    },
  });
}

/**
 * Segnale di visita mandato dalla pagina (vedi `withVisitBeacon`). Ci arriva
 * ogni POST sul dominio del sito: risponde sempre 204, anche quando scarta.
 */
export async function POST(req: Request, context: RouteContext) {
  const done = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
  const { slug } = await context.params;
  const host = req.headers.get("host");
  const ua = req.headers.get("user-agent");
  if (!isValidSlug(slug) || siteLabelFromHost(host, sitesDomain()) !== slug || isBot(ua)) return done();

  let body: { p?: unknown; r?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return done();
  }
  const path = cleanPath(typeof body.p === "string" ? body.p : "/");
  if (!isPagePath(path)) return done();

  const db = createAdminClient();
  if (!db) return done();
  const { data: site } = await db.from("published_sites").select("user_id").eq("slug", slug).maybeSingle();
  if (!site) return done();

  const now = new Date();
  const ip = (req.headers.get("x-forwarded-for") ?? req.headers.get("x-real-ip") ?? "").split(",")[0].trim();
  const salt = process.env.SITE_VISITS_SALT ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? "agentcloud";
  const { error } = await db.from("site_visits").insert({
    slug,
    user_id: site.user_id,
    at: now.toISOString(),
    path,
    source: sourceOf(typeof body.r === "string" ? body.r : null, host),
    ...geoFromHeaders(req.headers),
    device: deviceOf(ua!),
    visitor: await visitorHash(ip, ua!, slug, now, salt),
  });
  if (error) console.warn("[sites] visita non registrata:", error.message);
  return done();
}
