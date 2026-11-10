/**
 * Linee "a circuito" con piccoli nodi, che convergono verso un punto
 * centrale (dove sta la casella di input dell'hero).
 *
 * Il motivo è lo stesso del logo: tratti spezzati a 90° e nodi tondi
 * lungo il percorso. È SVG inline (niente immagine raster) e non ha
 * animazioni proprie: il moto (se serve) sta nel chiamante.
 *
 * Il colore viene dalla classe Tailwind in `toneClassName`: qui dentro
 * non c'è nessun colore scritto.
 */
export default function CircuitLines({
  className = "",
  toneClassName = "text-brand-500/25",
  /** Numero di percorsi (e di nodi) disegnati. */
  paths = 4,
}: {
  className?: string;
  toneClassName?: string;
  paths?: number;
}) {
  // Percorsi a gomito: partono dai bordi e convergono in basso al
  // centro, dove sta la casella di input.
  const routes = [
    "M40 60 L40 300 L250 300 L250 470 L520 470 L520 590 L720 648",
    "M1400 100 L1400 360 L1150 360 L1150 500 L920 500 L920 610 L720 648",
    "M0 560 L170 560 L170 630 L470 630 L470 662 L720 648",
    "M1440 520 L1270 520 L1270 620 L960 620 L960 656 L720 648",
  ].slice(0, Math.max(1, paths));

  // Nodi: sui gomiti più esterni (i tratti più lunghi, così la densità
  // non sale troppo).
  const nodes = [
    [40, 60],
    [40, 300],
    [250, 300],
    [250, 470],
    [1400, 100],
    [1400, 360],
    [1150, 360],
    [1150, 500],
    [0, 560],
    [170, 560],
    [1440, 520],
    [1270, 520],
  ];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${toneClassName} ${className}`}
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      >
        {routes.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <g fill="currentColor">
        {nodes.map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" opacity="0.7" />
        ))}
      </g>
      {/* Nodo di convergenza: è il punto attorno al quale ruota tutto. */}
      <circle cx="720" cy="648" r="4" fill="currentColor" opacity="0.9" />
    </svg>
  );
}
