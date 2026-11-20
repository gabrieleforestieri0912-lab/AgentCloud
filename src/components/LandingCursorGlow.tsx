"use client";

/**
 * Glow + scia del cursore — solo nella landing.
 *
 * Un layer `fixed` sopra le sezioni ma sotto header e modal (z 35): un
 * alone azzurro segue il puntatore e dietro di esso corre una scia di
 * punti che lo rincorrono con un leggero ritardo, formando una coda che
 * sfuma allontanandosi.
 *
 * Il movimento non passa da React: un listener `pointermove` aggiorna il
 * target e un singolo `requestAnimationFrame` scrive le transform dei
 * punti e le due custom property dell'alone. Il loop si ferma da solo
 * quando la scia ha raggiunto il cursore (nessun frame inutilizzato).
 *
 * Esiste solo con puntatore fine (`hover: hover` e `pointer: fine`): su
 * touch non viene nemmeno montato il listener.
 */
import { useEffect, useRef } from "react";

/**
 * Punti della scia: raggio e alfa decrescono allontanandosi dal cursore,
 * così la coda sfuma invece di spegnersi di colpo. I numeri stanno volutamente
 * bassi: con raggi più generosi la coda diventava un'blob che il puntatore
 * trascinava dietro, invece di una scia sottile.
 */
const TRAIL_POINTS = Array.from({ length: 12 }, (_, i) => {
  const t = i / 11;
  return {
    size: Math.round(96 * (1 - t) + 8),
    alpha: Number((0.12 * (1 - t) ** 1.5).toFixed(3)),
  };
});

// Ritardo della coda: ogni punto insegue il precedente. Più è alto, più la
// scia è stretta; più è basso, più è lunga e sfilacciata.
const TRAIL_EASE = 0.36;
// Sotto questa distanza un punto si considera arrivato: il loop si ferma.
const SETTLED = 0.4;

export default function LandingCursorGlow() {
  const rootRef = useRef<HTMLDivElement>(null);
  const trailRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    const points = TRAIL_POINTS.map(() => ({ x: -800, y: -800 }));
    let targetX = -800;
    let targetY = -800;
    let placed = false;
    let frame = 0;

    const loop = () => {
      frame = 0;
      root.style.setProperty("--glow-x", `${targetX}px`);
      root.style.setProperty("--glow-y", `${targetY}px`);

      // Ogni punto insegue il precedente, il primo insegue il cursore:
      // la coda si stiracchia dietro nelle curve.
      let prevX = targetX;
      let prevY = targetY;
      let moving = false;

      for (let i = 0; i < points.length; i += 1) {
        const p = points[i];
        p.x += (prevX - p.x) * TRAIL_EASE;
        p.y += (prevY - p.y) * TRAIL_EASE;
        const el = trailRefs.current[i];
        if (el) {
          const half = TRAIL_POINTS[i].size / 2;
          el.style.transform = `translate3d(${p.x - half}px, ${p.y - half}px, 0)`;
        }
        if (
          Math.abs(prevX - p.x) > SETTLED ||
          Math.abs(prevY - p.y) > SETTLED
        ) {
          moving = true;
        }
        prevX = p.x;
        prevY = p.y;
      }

      // La scia è arrivata: ci si ferma. Il prossimo movimento riparte.
      if (moving) frame = requestAnimationFrame(loop);
    };

    const onMove = (event: PointerEvent) => {
      targetX = event.clientX;
      targetY = event.clientY;
      if (!placed) {
        // Primo movimento: la scia nasce già sul cursore, non arriva da
        // un angolo dello schermo.
        placed = true;
        for (const p of points) {
          p.x = targetX;
          p.y = targetY;
        }
      }
      root.classList.add("is-visible");
      if (!frame) frame = requestAnimationFrame(loop);
    };
    // Il puntatore esce dalla finestra: glow e scia si spengono, non
    // restano piantati sull'ultimo punto.
    const onLeave = () => root.classList.remove("is-visible");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="landing-cursor-glow">
      {/* Alone principale: segue il cursore senza ritardo. */}
      <span className="landing-cursor-glow__core" />
      {/* Scia: punti in ritardo, più piccoli e più trasparenti via via. */}
      {TRAIL_POINTS.map((point, i) => (
        <span
          key={i}
          ref={(el) => {
            trailRefs.current[i] = el;
          }}
          className="landing-cursor-glow__trail"
          style={{
            width: point.size,
            height: point.size,
            background: `radial-gradient(circle, rgba(3, 139, 254, ${point.alpha}), transparent 70%)`,
          }}
        />
      ))}
    </div>
  );
}
