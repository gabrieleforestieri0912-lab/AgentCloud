/**
 * Grana: rumore statico al 2-3% sopra lo sfondo.
 *
 * Non è un'immagine raster: è un SVG `feTurbulence` in data URI dentro la
 * classe `.decor-grain` (globals.css). Serve a togliere l'effetto "piatto"
 * dei grandi gradienti. Va montata sopra il colore di fondo ma sotto il
 * contenuto (`z-0` contro il `z-10` dei testi).
 */
export default function Grain({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`decor-grain pointer-events-none absolute inset-0 ${className}`}
    />
  );
}
