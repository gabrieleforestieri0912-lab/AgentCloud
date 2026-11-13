/**
 * Circuito dei passi di "Come funziona": un nodo e un tratto di linea per ogni
 * passo, non una rotaia unica.
 *
 * Perché per passo: i passi hanno altezze diverse (la descrizione c'è solo da
 * `lg`), quindi una rotaia con i nodi a percentuali fisse finirebbe fuori
 * allineamento. Ogni `<li>` monta il proprio `StepConnector`: il nodo sta
 * sempre all'altezza del numero del passo e il tratto scende fino al nodo
 * successivo, qualunque sia l'altezza.
 *
 * `nodeCenter` è la distanza in px dall'inizio del passo al centro della prima
 * riga di testo: la decide chi monta il componente, perché dipende dal corpo
 * del titolo (qui `sm:text-xl`, quindi 18px). Non è un'altezza animata: il
 * nodo è assoluto, il layout del passo non si muove.
 *
 * Solo da `lg`: sotto, il margine del contenitore lo taglierebbe.
 */
export function StepConnector({
  lit,
  isLast = false,
  nodeCenter = 18,
  className = "",
}: {
  /** Il passo è già stato raggiunto. */
  lit: boolean;
  /** Ultimo passo: nessun tratto verso il basso. */
  isLast?: boolean;
  /** Centro del nodo, in px dall'inizio del passo. */
  nodeCenter?: number;
  /** Spostamento orizzontale (es. `-left-4`). */
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute inset-y-0 hidden w-0 lg:block ${className}`}
    >
      <span
        className={`absolute start-0 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-300 motion-reduce:transition-none ${
          lit
            ? "border-brand-400 bg-brand-500"
            : "border-white/20 bg-neutral-950"
        }`}
        style={{ top: nodeCenter }}
      />
      {!isLast && (
        <span
          className={`absolute start-0 bottom-[-32px] border-s border-dashed transition-colors duration-300 motion-reduce:transition-none ${
            lit ? "border-brand-400/60" : "border-white/10"
          }`}
          style={{ top: nodeCenter + 7 }}
        />
      )}
    </span>
  );
}
