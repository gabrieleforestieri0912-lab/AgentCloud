"use client";

/**
 * Glow azzurro che segue il cursore — solo nella landing.
 *
 * Un layer `fixed` sotto il contenuto (z 5, il contenuto è a 10): illumina
 * lo sfondo mentre il puntatore si muove, senza mai passare sopra i testi.
 * Il movimento non passa da React: un listener `pointermove` scrive due
 * custom property sull'elemento, il gradiente le legge. Nessun re-render
 * a ogni pixel.
 *
 * Esiste solo con puntatore fine (`hover: hover` e `pointer: fine`): su
 * touch non viene nemmeno montato il listener.
 */
import { useEffect, useRef } from "react";

export default function LandingCursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    let frame = 0;
    let x = 0;
    let y = 0;

    const paint = () => {
      frame = 0;
      el.style.setProperty("--glow-x", `${x}px`);
      el.style.setProperty("--glow-y", `${y}px`);
      el.classList.add("is-visible");
    };

    const onMove = (event: PointerEvent) => {
      x = event.clientX;
      y = event.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    // Il puntatore esce dalla finestra: il glow si spegne, non resta
    // piantato sull'ultimo punto.
    const onLeave = () => el.classList.remove("is-visible");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className="landing-cursor-glow" />;
}
