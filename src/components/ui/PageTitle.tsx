import type { ReactNode } from "react";

/**
 * Titolo di pagina dei siti di marketing.
 *
 * Un posto solo per la taglia del titolo: prima ogni pagina scriveva la
 * propria (`text-4xl ... sm:text-5xl`) e per lo stesso ruolo si contavano
 * 27 varianti diverse. `text-display` viene dalla scala tipografica in
 * `globals.css` (@theme); il colore arriva dai token semantici.
 *
 * Uso:
 * ```tsx
 * <PageTitle title={dict.page.title}> <span className="text-brand-400">…</span> </PageTitle>
 * ```
 */
export default function PageTitle({
  title,
  children,
  className = "",
}: {
  /** Testo del titolo. */
  title: ReactNode;
  /** Parte colorata del titolo: va dentro l'h1. */
  children?: ReactNode;
  /** Classi extra sul contenitore (allineamento, larghezza). */
  className?: string;
}) {
  return (
    <h1
      className={`text-display font-bold tracking-tight text-[var(--ink)] ${className}`}
    >
      {title}
      {children}
    </h1>
  );
}
