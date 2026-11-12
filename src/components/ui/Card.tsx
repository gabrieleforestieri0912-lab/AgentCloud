import type { ElementType, ReactNode } from "react";

/**
 * Superficie card: bordo tenue, fondo scuro, padding 6.
 *
 * Questa era la classe piu' diffusa del prodotto (54 volte letterale
 * `rounded-2xl border border-white/5 bg-neutral-900 p-6`): qui c'e' una
 * volta sola. Il tema chiaro la rimappa da solo (i `bg-neutral-900` del
 * tema chiaro sono gia' rimappati in `globals.css`).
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
      className={`rounded-2xl border border-white/5 bg-neutral-900 p-6 ${className}`}
    >
      {children}
    </Tag>
  );
}
