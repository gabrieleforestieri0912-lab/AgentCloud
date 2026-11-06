/* eslint-disable @next/next/no-img-element */

/**
 * Schermata di caricamento: sfondo fisso sfumato e l'icona AgentCloud
 * centrata con una pulsazione lenta. Niente barra di caricamento: la
 * pulsazione comunica già il "lavoro in corso" senza il countdown fuori
 * posto di una progress bar che non misura nulla di vero.
 */
export default function Loading() {
  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-neutral-950/95 backdrop-blur-md">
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
