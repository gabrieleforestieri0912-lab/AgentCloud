import { getSessionUser } from "@/lib/supabase/server";
import { accountIdentityFromUser } from "@/lib/account-identity";
import { avatarSourceUrl } from "@/lib/avatar";

/**
 * GET /api/account/avatar?s=64
 *
 * Foto profilo dell'utente autenticato servita dal nostro dominio. Caricata
 * direttamente da lh3.googleusercontent.com dalla pagina, Google risponde
 * spesso 429 alle richieste incorporate in altri siti e l'avatar restava un
 * cerchio colorato vuoto. Qui la scarichiamo una volta lato server e il
 * browser la tiene in cache per un giorno.
 */
export async function GET(request: Request) {
  const user = await getSessionUser();
  const raw = accountIdentityFromUser(user)?.avatarUrl;
  const size = Number(new URL(request.url).searchParams.get("s")) || 64;
  const source = avatarSourceUrl(raw, Math.min(Math.max(size, 16), 256));
  if (!source) return new Response(null, { status: 404 });

  try {
    const res = await fetch(source, { signal: AbortSignal.timeout(5000) });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !type.startsWith("image/")) return new Response(null, { status: 404 });
    const body = await res.arrayBuffer();
    if (body.byteLength > 1_000_000) return new Response(null, { status: 404 });
    return new Response(body, {
      headers: {
        "Content-Type": type,
        "Cache-Control": "private, max-age=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
