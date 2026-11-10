import type { CSSProperties } from "react";

/**
 * Griglia di puntini molto tenue, sfumata ai bordi con una maschera radiale.
 *
 * Il colore dei puntini è `--decor-dot` (token del tema): in chiaro diventa
 * inchiostro al 13%, in scuro bianco all'11%. Il passo si regola con `gap`.
 */
export default function DotGrid({
  className = "",
  gap = 22,
  style,
}: {
  className?: string;
  /** Passo della griglia in px. */
  gap?: number;
  style?: CSSProperties;
}) {
  return (
    <div
      aria-hidden="true"
      className={`decor-dots decor-mask-fade pointer-events-none absolute inset-0 ${className}`}
      style={
        {
          ...style,
          "--decor-dots-size": `${gap}px`,
        } as CSSProperties
      }
    />
  );
}
