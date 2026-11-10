"use client";

import { useCallback, useRef } from "react";

/**
 * Spotlight che segue il cursore su una card.
 *
 * Il punto luce è un gradiente radiale posizionato con due variabili
 * CSS (`--mx`, `--my`) aggiornate direttamente sul nodo DOM: niente
 * stato React, quindi niente render a ogni movimento del mouse. Il
 * gradiente è definito qui sotto (nessun colore scritto: arriva da
 * `currentColor`).
 *
 * Solo hover da mouse: l'evento è `mousemove`, che sui touch non
 * esiste, e sotto `prefers-reduced-motion` il riflesso resta fermo.
 */
export default function CardSpotlight({
  className = "",
  toneClassName = "text-brand-500/15",
}: {
  className?: string;
  toneClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  const onMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    el.style.setProperty("--my", `${e.clientY - rect.top}px`);
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      onMouseMove={onMouseMove}
      className={`pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100 ${toneClassName} ${className}`}
      style={{
        background:
          "radial-gradient(240px circle at var(--mx, 50%) var(--my, 50%), currentColor, transparent 70%)",
      }}
    />
  );
}
