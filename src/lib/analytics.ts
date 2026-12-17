/**
 * Eventi di prodotto verso Plausible (niente cookie, quindi niente consenso).
 * Lo script si carica in produzione (dominio da NEXT_PUBLIC_PLAUSIBLE_DOMAIN,
 * altrimenti agentcloud.agency) e mai in sviluppo: lì `track` non fa nulla. I nomi degli eventi vanno creati come "Goals" su Plausible.
 */
import type { NextResponse } from "next/server";

export const EVENTS = {
  startFreeClick: "Start free click",
  signup: "Signup",
  storeConnected: "Store connected",
  firstAgentMessage: "First agent message",
  upgrade: "Upgrade",
} as const;

type Plausible = (event: string, options?: { props?: Record<string, string> }) => void;

export function track(event: string, props?: Record<string, string>): void {
  if (typeof window === "undefined") return;
  (window as unknown as { plausible?: Plausible }).plausible?.(event, props ? { props } : undefined);
}

// shortcut: "primo messaggio" è per browser (localStorage), non per account; basta per l'imbuto.
export function trackOnce(event: string): void {
  const key = `agentcloud_evt_${event}`;
  try {
    if (localStorage.getItem(key)) return;
    localStorage.setItem(key, "1");
  } catch {
    return;
  }
  track(event);
}

/** Cookie letto dal browser alla pagina successiva: per eventi che nascono sul server (redirect). */
export const EVENT_COOKIE = "ac_evt";

export function setEventCookie(response: NextResponse, event: string): void {
  response.cookies.set(EVENT_COOKIE, encodeURIComponent(event), { maxAge: 300, path: "/", sameSite: "lax" });
}

/** Evento implicito nella query di ritorno da un flusso esterno (OAuth, pagamento), o null. */
export function eventFromQuery(q: URLSearchParams): { event: string; props?: Record<string, string> } | null {
  const integration = q.get("integration");
  if (integration && q.get("status") === "connected" && (integration === "shopify" || integration === "woocommerce")) {
    return { event: EVENTS.storeConnected, props: { platform: integration } };
  }
  if (q.get("shopify") === "connected") return { event: EVENTS.storeConnected, props: { platform: "shopify" } };
  if (q.get("checkout") === "success") return { event: EVENTS.upgrade, props: { provider: "stripe" } };
  if (q.get("paypal") === "success") return { event: EVENTS.upgrade, props: { provider: "paypal" } };
  return null;
}
