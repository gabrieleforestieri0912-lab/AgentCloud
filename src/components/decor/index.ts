/**
 * Componenti decorativi di sfondo.
 *
 * Regole comuni a tutti:
 *   - `aria-hidden="true"` e `pointer-events-none`: la decorazione non
 *     si vede, non si legge e non ruba il click;
 *   - il colore arriva sempre da una classe Tailwind (token del
 *     progetto), mai da un colore scritto qui dentro;
 *   - il layout non si muove: tutto è `absolute` dentro un contenitore
 *     `relative`, quindi nessun impatto su CLS.
 */
export { default as CardSpotlight } from "./CardSpotlight";
export { default as CircuitLines } from "./CircuitLines";
export { default as DotGrid } from "./DotGrid";
export { default as FloatingChips } from "./FloatingChips";
export { default as GlowOrb } from "./GlowOrb";
export { default as Grain } from "./Grain";
export { default as LogoOutline } from "./LogoOutline";
export { default as NodeConstellation } from "./NodeConstellation";
export { default as OrbitRings } from "./OrbitRings";
export { useDecorVisibility } from "./useDecorVisibility";
