import { NextRequest } from "next/server";

/**
 * Verifica CSRF per route che modificano stato: confronta l'header Origin
 * (o Referer) con il sito. Ritorna true se la richiesta è sicura.
 */
export function checkCsrf(req: NextRequest): boolean {
  const origin = req.headers.get("origin") || req.headers.get("referer");
  if (!origin) return false;
  const site = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
  try {
    const o = new URL(origin);
    const s = new URL(site);
    return o.host === s.host;
  } catch {
    return false;
  }
}
