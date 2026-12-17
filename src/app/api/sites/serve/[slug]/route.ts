import { createAdminClient } from "@/lib/supabase/admin";
import { PUBLIC_SUPPORT_EMAIL } from "@/lib/email-config";
import { isValidSlug, siteLabelFromHost, sitesDomain, withBadge } from "@/lib/sites";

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

  return new Response(withBadge(data.html, host!, PUBLIC_SUPPORT_EMAIL), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      // Breve: un aggiornamento o un ritiro si vedono entro mezzo minuto.
      "Cache-Control": "public, max-age=0, s-maxage=30",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    },
  });
}
