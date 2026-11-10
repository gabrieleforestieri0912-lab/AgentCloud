/**
 * Linee a circuito che convergono verso un punto focale (in fondo al
 * riquadro): il motivo della rete del logo, in versione filiforme.
 *
 * Geometria: viewBox 1000×400, convergenza a (500, 392). Il componente si
 * allunga in orizzontale (`preserveAspectRatio="none"`) perché deve seguire
 * la larghezza del box a ogni breakpoint; i nodi sono così piccoli che la
 * deformazione non si vede. Nessuna animazione: un movimento in più
 * distoglierebbe dall'input.
 *
 * Colori solo da token (`--decor-link`, `--decor-node`, `--decor-node-lit`).
 */
const PATHS = [
  "M -20 30 H 160 L 250 120 H 390 L 470 250 L 500 392",
  "M -20 130 H 110 L 200 220 H 300 L 440 320 L 480 392",
  "M -20 250 H 140 L 235 340 H 380 L 470 392",
  "M 1020 30 H 840 L 750 120 H 610 L 530 250 L 500 392",
  "M 1020 130 H 890 L 800 220 H 700 L 560 320 L 520 392",
  "M 1020 250 H 860 L 765 340 H 620 L 530 392",
];

const NODES: Array<[number, number]> = [
  [160, 30],
  [250, 120],
  [390, 120],
  [470, 250],
  [110, 130],
  [200, 220],
  [300, 220],
  [440, 320],
  [840, 30],
  [750, 120],
  [610, 120],
  [530, 250],
  [890, 130],
  [800, 220],
  [700, 220],
  [560, 320],
];

const NODES_WIDE: Array<[number, number]> = [
  [140, 250],
  [235, 340],
  [380, 340],
  [860, 250],
  [765, 340],
  [620, 340],
];

export default function CircuitLines({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1000 400"
      preserveAspectRatio="none"
      fill="none"
      className={`pointer-events-none absolute ${className}`}
    >
      <g
        stroke="var(--decor-link)"
        strokeWidth="1"
        strokeLinecap="round"
        strokeDasharray="2 8"
      >
        {PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>

      <g fill="var(--decor-node)">
        {NODES.map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.1" />
        ))}
        <g className="hidden lg:block">
          {NODES_WIDE.map(([cx, cy]) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2.1" />
          ))}
        </g>
      </g>

      {/* Nodo di convergenza: l'unico acceso. */}
      <circle
        cx="500"
        cy="392"
        r="3.2"
        fill="var(--decor-node-lit)"
        opacity="0.9"
      />
    </svg>
  );
}
