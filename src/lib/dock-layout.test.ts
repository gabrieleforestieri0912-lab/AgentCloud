import { describe, expect, it } from "vitest";
import { DOCK_BASE, dockLayout } from "./dock-layout";

const slots = Array.from({ length: 12 }, (_, i) => ({ left: 10 + i * 54, width: 48 }));

describe("dockLayout", () => {
  it("a riposo non sposta nulla", () => {
    const l = dockLayout(slots, 300, 0);
    expect(l.growLeft + l.growRight).toBe(0);
    expect(l.icons.every((i) => i.scale === 1 && i.shift === 0)).toBe(true);
  });

  it("le icone ingrandite non si sovrappongono e restano nella barra", () => {
    for (let x = 0; x <= 670; x += 7) {
      const l = dockLayout(slots, x, 1);
      const edges = l.icons.map((icon, i) => {
        const center = slots[i].left + 24 + icon.shift;
        const half = (DOCK_BASE * icon.scale) / 2;
        return [center - half, center + half];
      });
      for (let i = 1; i < edges.length; i++) expect(edges[i][0]).toBeGreaterThanOrEqual(edges[i - 1][1]);
      expect(edges[0][0]).toBeGreaterThanOrEqual(-l.growLeft);
      expect(edges.at(-1)![1]).toBeLessThanOrEqual(658 + 10 + l.growRight);
    }
  });

  it("si muove senza scatti: 1px di mouse sposta poco ogni icona", () => {
    for (let x = 0; x < 670; x++) {
      const a = dockLayout(slots, x, 1);
      const b = dockLayout(slots, x + 1, 1);
      a.icons.forEach((icon, i) => expect(Math.abs(icon.shift - b.icons[i].shift)).toBeLessThan(1.5));
    }
  });
});
