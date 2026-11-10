/**
 * Circuito verticale che collega i passi di "Come funziona".
 *
 * La rotaia è una linea tratteggiata; il tratto acceso cresce con lo scroll
 * tramite `scaleY` (solo transform, niente altezze animate). I nodi sono
 * `StepNode`, uno per passo: si accendono quando il passo diventa attivo.
 *
 * Il componente è assoluto: chi lo monta decide dove sta (`left-*`,
 * `inset-y-*`). Su mobile resta identico: la rotaia non è un elemento
 * interattivo e non ruba spazio.
 */
export default function StepCircuit({
  count,
  active,
  className = "",
}: {
  count: number;
  /** Indice del passo attivo (0-based). */
  active: number;
  className?: string;
}) {
  const progress = Math.min(1, Math.max(0, (active + 1) / count));

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-2 w-0 ${className}`}
    >
      <span className="absolute inset-0 border-l border-dashed border-white/10" />
      <span
        className="absolute inset-0 origin-top border-l border-dashed border-brand-400/70 transition-transform duration-500 ease-out motion-reduce:transition-none"
        style={{ transform: `scaleY(${progress})` }}
      />
    </div>
  );
}

/** Nodo del circuito, da posizionare sul passo a cui appartiene. */
export function StepNode({
  lit,
  className = "",
}: {
  lit: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-300 motion-reduce:transition-none ${
        lit
          ? "border-brand-400 bg-brand-500"
          : "border-white/20 bg-neutral-950"
      } ${className}`}
    />
  );
}
