"use client";

import { useDecorVisibility } from "./useDecorVisibility";

/**
 * Chip fluttuanti ai lati dell'hero: piccoli suggerimenti ("Shopify",
 * "Gmail", …) che salgono e scendono piano.
 *
 * Le etichette arrivano dal dizionario (`dict.hero.chips`), già tradotte
 * in tutte le lingue: nessun testo nuovo da scrivere o tradurre.
 *
 * Il moto è solo `transform` (niente layout) e sparisce sotto
 * `prefers-reduced-motion`. Su schermi piccoli i chip spariscono del
 * tutto: accanto al box di input ruberebbero spazio alle spalle del
 * testo, che è la cosa che conta.
 */
export default function FloatingChips({
  labels,
  className = "",
  toneClassName = "text-neutral-400",
}: {
  /** Etichette dei chip (già localizzate). */
  labels: string[];
  className?: string;
  toneClassName?: string;
}) {
  const { ref, visible } = useDecorVisibility<HTMLDivElement>();

  // Posizioni: percentuale di distanza dal bordo, in ordine sparso per
  // non formare una griglia. Restano nella fascia verticale del titolo
  // e della casella, e abbastanza ai margini da non toccare il testo
  // (la colonna centrale è al massimo 56rem larga).
  const slots = [
    { left: "3%", top: "20%", delay: 0 },
    { right: "3%", top: "26%", delay: 1.4 },
    { left: "5%", top: "55%", delay: 2.8 },
    { right: "4%", top: "60%", delay: 0.7 },
    { left: "2%", top: "72%", delay: 3.6 },
    { right: "2%", top: "76%", delay: 2.1 },
  ];

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-decor-paused={visible ? undefined : ""}
      className={`pointer-events-none absolute inset-0 hidden md:block ${className}`}
    >
      {labels.slice(0, slots.length).map((label, i) => {
        const slot = slots[i];
        return (
          <div
            key={label}
            className="absolute"
            style={{
              left: slot.left,
              right: slot.right,
              top: slot.top,
              // L'animazione sta sul blocco interno: il contenitore
              // esterno tiene la posizione (niente conflitto tra la
              // traslazione e l'animazione).
            }}
          >
            <span
              className={`decor-float block whitespace-nowrap rounded-full border border-white/10 bg-neutral-900/70 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm ${toneClassName}`}
              style={{ animationDelay: `${slot.delay}s` }}
            >
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
