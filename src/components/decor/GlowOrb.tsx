/**
 * Alone radiale di luce dietro un elemento.
 *
 * È un gradiente radiale dal colore corrente al trasparente: costa meno
 * di un `blur()` su una superficie grande (niente filtro, niente layer
 * rasterizzato a sé) e non tocca il layout.
 *
 * Il colore viene dalla classe Tailwind in `toneClassName`
 * (es. `text-brand-500/25`): qui dentro non c'è nessun colore scritto.
 */
export default function GlowOrb({
  className = "",
  toneClassName = "text-brand-500/25",
  /** Percentuale della larghezza del contenitore. */
  width = "60%",
  /** Percentuale dell'altezza del contenitore. */
  height = "60%",
  /** Posizione orizzontale (percentuale del contenitore). */
  left = "50%",
  /** Posizione verticale (percentuale del contenitore). */
  top = "50%",
  /** Sposta il centro del gradiente rispetto al box. */
  offsetX = 0,
  offsetY = 0,
}: {
  className?: string;
  toneClassName?: string;
  width?: string;
  height?: string;
  left?: string;
  top?: string;
  offsetX?: number;
  offsetY?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`decor-glow pointer-events-none absolute rounded-full ${toneClassName} ${className}`}
      style={{
        width,
        height,
        left,
        top,
        transform: `translate(-50%, -50%) translate(${offsetX}px, ${offsetY}px)`,
      }}
    />
  );
}
