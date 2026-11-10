"use client";

import BrandLogo from "@/components/BrandLogo";
import { useDecorVisibility } from "./useDecorVisibility";

/**
 * Anelli concentrici attorno a un punto centrale, con i loghi dei tool
 * sulle orbite e linee sottili che li collegano al centro.
 *
 * È la declinazione "a ruota" della rete del logo: stessi nodi, stesse
 * linee, disposizione radiale.
 *
 * I loghi vengono dagli SVG già presenti in `/public/brand-logos/`
 * (decisione #4): nessun file nuovo, nessun PNG.
 *
 * Mobile: le orbite restano ma smettono di ruotare (il moto perpetuo
 * su uno schermo piccolo distrae e costa battery).
 */
export default function OrbitRings({
  className = "",
  toneClassName = "text-brand-500/30",
  /** Slug dei tool da disporre sulle orbite. */
  slugs = ["gmail", "slack", "clickup", "airtable", "googlesheets"],
  /** Lato dell'orbita esterna in percentuale del contenitore. */
  size = "100%",
  /** Rotazione lenta. `false` la disattiva (mobile, reduced-motion). */
  spin = true,
}: {
  className?: string;
  toneClassName?: string;
  slugs?: string[];
  size?: string;
  spin?: boolean;
}) {
  const { ref, visible } = useDecorVisibility<HTMLDivElement>();
  const rings = [1, 0.66];

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-decor-paused={visible ? undefined : ""}
      className={`pointer-events-none absolute inset-0 flex items-center justify-center ${className}`}
    >
      <div
        className="relative aspect-square"
        style={{ width: size, maxWidth: "26rem" }}
      >
        {/* Anelli: due circonferenze concentriche attorno al centro. */}
        <svg
          viewBox="0 0 200 200"
          className={`absolute inset-0 h-full w-full ${toneClassName}`}
        >
          <g fill="none" stroke="currentColor" strokeWidth="0.6" opacity="0.7">
            {rings.map((r) => (
              <circle key={r} cx="100" cy="100" r={100 * r} />
            ))}
          </g>
          {/* Linee sottili dal centro verso le orbite: la "rete". */}
          <g stroke="currentColor" strokeWidth="0.4" opacity="0.4">
            {slugs.map((slug, i) => {
              const angle = (i / slugs.length) * Math.PI * 2 - Math.PI / 2;
              const r = i % 2 === 0 ? 66 : 100;
              const x = 100 + Math.cos(angle) * r;
              const y = 100 + Math.sin(angle) * r;
              return (
                <line
                  key={slug}
                  x1="100"
                  y1="100"
                  x2={x}
                  y2={y}
                  strokeDasharray="2 2"
                />
              );
            })}
          </g>
        </svg>

        {/* Loghi sull'orbita: il gruppo ruota piano, ogni logo resta
            dritto grazie alla contro-rotazione (stessa durata, stessa
            fase: le due animazioni si annullano). */}
        <div className={`absolute inset-0 ${spin ? "decor-orbit" : ""}`}>
          {slugs.map((slug, i) => {
            const angle = (i / slugs.length) * Math.PI * 2 - Math.PI / 2;
            // Due raggi (quello interno e quello esterno) alternati: gli
            // anelli non si sovrappongono e la disposizione resta
            // leggibile. Le percentuali sono del lato del contenitore.
            const radius = i % 2 === 0 ? 33 : 50;
            const x = 50 + Math.cos(angle) * radius;
            const y = 50 + Math.sin(angle) * radius;
            return (
              <div
                key={slug}
                className="absolute"
                style={{ left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)" }}
              >
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-xl bg-neutral-900/80 ring-1 ring-white/10 ${spin ? "decor-orbit-counter" : ""}`}
                >
                  <BrandLogo slug={slug} size={18} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
