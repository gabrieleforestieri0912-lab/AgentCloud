/**
 * Costellazione di nodi collegati: la stessa idea del logo (nodi tondi
 * uniti da tratte) distesa su una banda larga.
 *
 * Serve alla banda CTA, dove il fondo scuro avrebbe bisogno di un
 * motivo che non sia un gradiente piatto. È SVG inline e STATICA: la
 * banda CTA non deve avere un secondo elemento animato (il tetto del
 * progetto è 1-2 animazioni per schermata).
 *
 * Il colore viene dalla classe Tailwind in `toneClassName`.
 */
export default function NodeConstellation({
  className = "",
  toneClassName = "text-secondary-500/30",
  /** Numero di nodi (collegamenti derivano). */
  count = 14,
}: {
  className?: string;
  toneClassName?: string;
  count?: number;
}) {
  // Nodi su due file: il motivo resta leggibile anche in banda stretta.
  const rows = [
    { y: 120, xs: [70, 250, 430, 610, 790, 970, 1150, 1330] },
    { y: 250, xs: [160, 340, 520, 700, 880, 1060, 1240] },
  ];

  const nodes: { x: number; y: number }[] = [];
  for (const row of rows) {
    for (const x of row.xs) {
      if (nodes.length >= count) break;
      nodes.push({ x, y: row.y });
    }
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 400"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${toneClassName} ${className}`}
    >
      <g stroke="currentColor" strokeWidth="1" opacity="0.4">
        {nodes.map((n, i) => {
          // Ogni nodo è collegato al successivo e, saltando uno, a
          // quello dopo: la rete resta irregolare come quella del logo.
          const next = nodes[i + 1];
          const far = nodes[i + 3];
          if (!next) return null;
          return (
            <g key={`${n.x}-${n.y}`}>
              <line x1={n.x} y1={n.y} x2={next.x} y2={next.y} />
              {far ? (
                <line
                  x1={n.x}
                  y1={n.y}
                  x2={far.x}
                  y2={far.y}
                  opacity="0.35"
                />
              ) : null}
            </g>
          );
        })}
      </g>
      <g fill="currentColor">
        {nodes.map((n) => (
          <circle key={`d-${n.x}-${n.y}`} cx={n.x} cy={n.y} r="2.5" opacity="0.75" />
        ))}
      </g>
    </svg>
  );
}
