/**
 * Geometria dell'ingrandimento del dock. Parte dalle posizioni a riposo, così
 * il risultato dipende solo dal puntatore e non dal fotogramma precedente.
 */
export const DOCK_BASE = 48;
const PEAK = 78;
/** Distanza dal puntatore (px) entro cui le icone vicine crescono. */
const REACH = 150;

export type DockSlot = { left: number; width: number };

export function dockLayout(slots: DockSlot[], pointer: number, amount: number) {
  let total = 0;
  /** Quanto si è allargata la fila a sinistra del puntatore: quel punto resta fermo. */
  let anchor = 0;
  const icons = slots.map(({ left, width }) => {
    const distance = Math.min(Math.abs(pointer - (left + width / 2)) / REACH, 1);
    const scale = 1 + (PEAK / DOCK_BASE - 1) * amount * ((1 + Math.cos(Math.PI * distance)) / 2);
    // Le etichette larghe hanno già posto per l'icona ingrandita.
    const extra = Math.max(0, DOCK_BASE * scale - width);
    const before = total;
    total += extra;
    anchor += extra * Math.min(Math.max((pointer - left) / width, 0), 1);
    return { scale, before, shift: before + extra / 2 };
  });
  return {
    icons: icons.map((i) => ({ scale: i.scale, before: i.before - anchor, shift: i.shift - anchor })),
    growLeft: anchor,
    growRight: total - anchor,
  };
}
