import type { ElementType, ReactNode } from "react";

/**
 * Superficie card: bordo tenue, fondo scuro, padding 6.
 *
 * Questa era la classe piu' diffusa del prodotto (54 volte letterale
 * `rounded-2xl border border-line-hair surface-raised p-6`): qui c'e' una
 * volta sola. Usa i token semantici (`--surface-raised`, `--line`), quindi il
 * tema chiaro e' un cambio di valori e non una ridipintura.
 */
export default function Card({
  children,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  /** Classi extra (bordo, sfondo o padding diversi). */
  className?: string;
  /** Elemento da renderizzare. */
  as?: ElementType;
}) {
  return (
    <Tag
      className={`rounded-2xl border border-[var(--line)] bg-[var(--surface-raised)] p-6 ${className}`}
    >
      {children}
    </Tag>
  );
}
