import { isBot } from "@/lib/site-visits";

/**
 * Richieste che non sono un clic di una persona: precaricamenti del browser o
 * di Next.js (prefetch / prerender) e bot. Un link di pagamento non deve mai
 * aprire una sessione Stripe per loro: si creerebbero checkout a ogni visita
 * della pagina prezzi senza che nessuno abbia scelto un piano.
 */
export function isSpeculativeRequest(headers: Headers): boolean {
  if (headers.get("next-router-prefetch")) return true;
  const purpose = `${headers.get("purpose") ?? ""} ${headers.get("sec-purpose") ?? ""} ${headers.get("x-purpose") ?? ""}`;
  if (/prefetch|prerender/i.test(purpose)) return true;
  return isBot(headers.get("user-agent"));
}
