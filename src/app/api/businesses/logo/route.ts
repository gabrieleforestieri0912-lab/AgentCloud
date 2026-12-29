import { getSessionUser } from "@/lib/supabase/server";
import { listBusinesses } from "@/lib/businesses-server";
import { fetchSiteLogo } from "@/lib/site-logo";

/**
 * GET /api/businesses/logo?id=… → logo del sito di una propria attività, 404 se
 * non c'è. Si passa l'id e non l'indirizzo: non deve diventare un proxy aperto.
 */
export async function GET(req: Request) {
  const user = await getSessionUser();
  if (!user) return new Response(null, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  const website = (await listBusinesses(user.id)).find((b) => b.id === id)?.website;
  const logo = website ? await fetchSiteLogo(website) : null;
  if (!logo) return new Response(null, { status: 404, headers: { "Cache-Control": "private, max-age=600" } });
  return new Response(logo.bytes, {
    headers: {
      "Content-Type": logo.type,
      "Cache-Control": "private, max-age=86400",
      "X-Content-Type-Options": "nosniff",
      // Un SVG di terzi aperto da solo non deve poter eseguire script sul nostro dominio.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
