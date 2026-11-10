/**
 * Griglia di puntini che sfuma ai bordi.
 *
 * Il motivo è disegnato in `background-image` (nessun elemento, nessun
 * impatto sul layout) e la sfumatura è una maschera radiale: la griglia
 * si dissolve verso i bordi invece di finire di colpo.
 *
 * Il colore viene dalla classe Tailwind passata in `toneClassName`
 * (es. `text-brand-500/20`): qui dentro non c'è nessun colore scritto.
 */
export default function DotGrid({
  className = "",
  toneClassName = "text-brand-500/20",
  /** Lato della cella in px. */
  size = 22,
}: {
  className?: string;
  toneClassName?: string;
  size?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className={`decor-dots pointer-events-none absolute inset-0 ${toneClassName} ${className}`}
      style={{ "--decor-dot-size": `${size}px` } as React.CSSProperties}
    />
  );
}
