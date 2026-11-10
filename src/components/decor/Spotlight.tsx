"use client";

import type { PointerEvent as ReactPointerEvent } from "react";

/**
 * Spotlight radiale che segue il cursore dentro una card.
 *
 * Il colore e la visibilità sono in CSS (`.decor-spot`): compare solo con
 * `hover` su puntatore fine, quindi su mobile non esiste. Il movimento non
 * passa da React: `trackSpotlight` scrive due custom property sull'elemento,
 * il gradiente le legge. Nessun re-render a ogni pixel.
 *
 * Uso:
 *   <div className="decor-spot-group relative" onPointerMove={trackSpotlight}>
 *     <Spotlight />
 *     …contenuto…
 *   </div>
 */
export const SPOTLIGHT_GROUP = "decor-spot-group";

export function trackSpotlight(event: ReactPointerEvent<HTMLElement>) {
  const el = event.currentTarget;
  const rect = el.getBoundingClientRect();
  el.style.setProperty("--decor-spot-x", `${event.clientX - rect.left}px`);
  el.style.setProperty("--decor-spot-y", `${event.clientY - rect.top}px`);
}

export default function Spotlight({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`decor-spot pointer-events-none absolute inset-0 rounded-[inherit] ${className}`}
    />
  );
}
