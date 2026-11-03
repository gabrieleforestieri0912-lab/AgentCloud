/* eslint-disable @next/next/no-img-element */
import LandingBackgroundIcons from "@/components/LandingBackgroundIcons";

/**
 * Schermata di caricamento: sfondo fisso con integrazioni e agenti
 * fluttuanti (lo stesso della landing) e l'icona AgentCloud centrata con
 * una pulsazione lenta. Niente barra di caricamento: l'animazione delle
 * icone comunica già il "lavoro in corso" senza il countdown fuori posto
 * di una progress bar che non misura nulla di vero.
 */
export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-neutral-950/95 backdrop-blur-md">
      {/* Sfondo: icone fluttuanti su tutto il viewport, attenuate per lasciare
          il centro libero all'icona del brand */}
      <div className="absolute inset-0 opacity-50">
        <LandingBackgroundIcons showOnMobile fullSpread />
      </div>

      <div className="relative z-10 flex h-full items-center justify-center">
        <img
          src="/agentcloud-transparent.png"
          alt="AgentCloud"
          className="h-20 w-20 animate-pulse object-contain drop-shadow-[0_0_32px_rgba(3,139,254,0.5)]"
        />
      </div>
    </div>
  );
}
