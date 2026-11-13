import type { CSSProperties } from "react";
import BrandLogo from "@/components/BrandLogo";

/**
 * Anelli concentrici attorno a un logo centrale, con i marchi dei tool che
 * viaggiano sulle orbite.
 *
 * Rotazione: solo `transform` (keyframes in globals.css). I loghi dentro
 * l'orbita ricevono la rotazione inversa della stessa durata, così restano
 * dritti mentre l'anello gira. Con `animate={false}` (mobile, reduced motion
 * già gestito in CSS) le orbite sono ferme.
 *
 * I colori vengono dai token `--decor-link` / `--decor-node`; i marchi sono
 * gli SVG ufficiali già presenti in `/public/brand-logos`.
 */
type OrbitSpec = {
  /** Raggio in % del lato del contenitore. */
  r: number;
  /** Durata di una rotazione completa, in secondi. */
  duration: number;
  reverse?: boolean;
  brands: string[];
};

const ORBITS: OrbitSpec[] = [
  {
    r: 46,
    duration: 58,
    brands: ["gmail", "slack", "googlecalendar", "airtable"],
  },
  {
    r: 33,
    duration: 44,
    reverse: true,
    brands: ["clickup", "googleanalytics", "whatsapp"],
  },
  {
    r: 21,
    duration: 32,
    brands: ["googledrive", "microsoftoutlook"],
  },
];

export default function OrbitRings({
  className = "",
  animate = true,
  logoSize = 34,
  center,
}: {
  className?: string;
  animate?: boolean;
  logoSize?: number;
  /** Elemento al centro (il logo AgentCloud). */
  center?: React.ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        fill="none"
      >
        <g
          stroke="var(--decor-link)"
          strokeWidth="0.35"
          strokeDasharray="1.1 2"
        >
          {ORBITS.map((o) => (
            <ellipse
              key={o.r}
              cx="50"
              cy="50"
              rx={o.r}
              ry={o.r}
            />
          ))}
        </g>
      </svg>

      {center && (
        <div className="absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          {center}
        </div>
      )}

      {ORBITS.map((orbit) => (
        <div
          key={orbit.r}
          className="absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ width: `${orbit.r * 2}%`, height: `${orbit.r * 2}%` }}
        >
          <div
            className={
              animate
                ? orbit.reverse
                  ? "decor-anim-spin-reverse h-full w-full"
                  : "decor-anim-spin h-full w-full"
                : "h-full w-full"
            }
            style={
              {
                "--decor-spin-duration": `${orbit.duration}s`,
              } as CSSProperties
            }
          >
            {orbit.brands.map((brand, index) => {
              const angle =
                (Math.PI * 2 * index) / orbit.brands.length -
                Math.PI / 2;
              const left = 50 + Math.cos(angle) * 50;
              const top = 50 + Math.sin(angle) * 50;
              return (
                <span
                  key={brand}
                  className="absolute grid place-items-center rounded-full border border-white/10 bg-neutral-950/70 backdrop-blur-sm"
                  style={{
                    insetInlineStart: `${left}%`,
                    top: `${top}%`,
                    width: logoSize,
                    height: logoSize,
                    transform: "translate(-50%, -50%)",
                  }}
                >
                  <span
                    className={
                      animate
                        ? orbit.reverse
                          ? "decor-anim-spin"
                          : "decor-anim-spin-reverse"
                        : ""
                    }
                    style={
                      {
                        "--decor-spin-duration": `${orbit.duration}s`,
                      } as CSSProperties
                    }
                  >
                    <BrandLogo slug={brand} size={Math.round(logoSize * 0.5)} />
                  </span>
                </span>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
