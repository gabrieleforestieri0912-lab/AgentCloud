"use client";

/**
 * Eventi dell'imbuto verso Plausible (vedi src/lib/analytics.ts). Lo script e
 * la coda sono nell'<head> del layout; qui solo gli eventi.
 */
import { useEffect } from "react";
import { EVENT_COOKIE, EVENTS, eventFromQuery, track } from "@/lib/analytics";

export default function Analytics() {
  useEffect(() => {
    // Eventi nati sul server: cookie impostato nel redirect (es. registrazione confermata).
    const match = document.cookie.match(new RegExp(`(?:^|; )${EVENT_COOKIE}=([^;]+)`));
    if (match) {
      track(decodeURIComponent(match[1]));
      document.cookie = `${EVENT_COOKIE}=; Max-Age=0; path=/`;
    }
    const fromQuery = eventFromQuery(new URLSearchParams(window.location.search));
    if (fromQuery) track(fromQuery.event, fromQuery.props);

    // Ogni link a /signup è un "Inizia gratis", da qualsiasi pagina.
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.('a[href^="/signup"]');
      if (link) track(EVENTS.startFreeClick, { page: window.location.pathname });
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
