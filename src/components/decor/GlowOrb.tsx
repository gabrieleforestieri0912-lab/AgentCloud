/**
 * Alone radiale luminoso: la luce che sta dietro al titolo della hero.
 *
 * Il gradiente è nel CSS (`.decor-orb` / `.decor-orb-cyan`): nessun
 * `filter: blur`, così non si paga un layer filtrato a ogni frame. La
 * posizione e la dimensione le decide chi lo monta (`className`).
 */
export default function GlowOrb({
  className = "",
  tone = "brand",
}: {
  className?: string;
  /** `brand` = azzurro del logo, `cyan` = il secondario del gradiente. */
  tone?: "brand" | "cyan";
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full ${
        tone === "cyan" ? "decor-orb-cyan" : "decor-orb"
      } ${className}`}
    />
  );
}
