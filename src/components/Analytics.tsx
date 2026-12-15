"use client";

/**
 * Plausible: pagine viste ed eventi dell'imbuto (vedi src/lib/analytics.ts).
 * Montato solo se NEXT_PUBLIC_PLAUSIBLE_DOMAIN è impostata.
 */
import { useEffect } from "react";
import Script from "next/script";
import { EVENT_COOKIE, EVENTS, eventFromQuery, track } from "@/lib/analytics";

export default function Analytics({ domain }: { domain: string }) {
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

  return (
    <>
      {/* Coda per gli eventi inviati prima che lo script sia caricato. */}
      <Script id="plausible-queue">
        {"window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)}"}
      </Script>
      <Script src="https://plausible.io/js/script.js" data-domain={domain} strategy="afterInteractive" />
    </>
  );
}
