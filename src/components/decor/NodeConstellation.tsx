/**
 * Costellazione di nodi collegati: la rete del logo, in grande, per la banda
 * CTA. Statico (nessun movimento: la banda ha già il fascio di luce).
 *
 * Su mobile resta solo la fascia alta: meno nodi, stesso disegno.
 * Colori solo da token (`--decor-link`, `--decor-node`, `--decor-node-lit`).
 */
type Point = [number, number];

const BASE_NODES: Point[] = [
  [60, 70],
  [180, 40],
  [300, 120],
  [420, 60],
  [560, 30],
  [700, 80],
  [840, 40],
  [980, 110],
  [1120, 60],
  [1180, 200],
  [240, 180],
  [660, 190],
  [940, 190],
];

const BASE_EDGES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [8, 9],
  [0, 10],
  [1, 10],
  [2, 10],
  [2, 11],
  [5, 11],
  [6, 12],
  [7, 12],
  [7, 9],
];

const EXTRA_NODES: Point[] = [
  [40, 210],
  [150, 300],
  [280, 250],
  [390, 330],
  [520, 390],
  [640, 320],
  [760, 380],
  [880, 300],
  [1010, 350],
  [1140, 300],
];

const EXTRA_EDGES: Array<[number, number]> = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [4, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [8, 9],
];

/** Nodi accesi: tre, come i punti luce sparsi nella rete. */
const LIT: Point[] = [
  [300, 120],
  [660, 190],
  [880, 300],
];

export default function NodeConstellation({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 420"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      className={`pointer-events-none absolute ${className}`}
    >
      <g stroke="var(--decor-link)" strokeWidth="1">
        {BASE_EDGES.map(([a, b]) => (
          <line
            key={`b${a}-${b}`}
            x1={BASE_NODES[a][0]}
            y1={BASE_NODES[a][1]}
            x2={BASE_NODES[b][0]}
            y2={BASE_NODES[b][1]}
          />
        ))}
      </g>

      <g className="hidden md:block" stroke="var(--decor-link)" strokeWidth="1">
        {EXTRA_EDGES.map(([a, b]) => (
          <line
            key={`e${a}-${b}`}
            x1={EXTRA_NODES[a][0]}
            y1={EXTRA_NODES[a][1]}
            x2={EXTRA_NODES[b][0]}
            y2={EXTRA_NODES[b][1]}
          />
        ))}
        {EXTRA_NODES.map(([cx, cy]) => (
          <circle
            key={`en${cx}-${cy}`}
            cx={cx}
            cy={cy}
            r="2"
            fill="var(--decor-node)"
            stroke="none"
          />
        ))}
      </g>

      <g fill="var(--decor-node)">
        {BASE_NODES.map(([cx, cy]) => (
          <circle key={`bn${cx}-${cy}`} cx={cx} cy={cy} r="2" />
        ))}
      </g>

      <g fill="var(--decor-node-lit)">
        {LIT.map(([cx, cy]) => (
          <circle key={`lit${cx}-${cy}`} cx={cx} cy={cy} r="2.8" opacity="0.85" />
        ))}
      </g>
    </svg>
  );
}
