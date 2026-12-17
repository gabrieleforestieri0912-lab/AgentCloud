import { describe, expect, it } from "vitest";
import { arrange, focusOn, kindFor, nextPosition, zoomAt, type BoardItem } from "./board";

const item = (id: string, w: number, h = 100, x = 0, y = 0): BoardItem => ({
  id, kind: "text", title: id, content: "", filename: `${id}.txt`, x, y, w, h,
});

describe("kindFor", () => {
  it("prefers the artifact type, then the extension", () => {
    expect(kindFor("a.txt", "html")).toBe("html");
    expect(kindFor("logo.SVG")).toBe("svg");
    expect(kindFor("x.md")).toBe("markdown");
    expect(kindFor("photo.jpeg")).toBe("image");
    expect(kindFor("app.py")).toBe("code");
    expect(kindFor("flow", "mermaid")).toBe("code");
    expect(kindFor("notes")).toBe("text");
  });
});

describe("placement", () => {
  it("puts a new item right of the rightmost one, aligned to the top", () => {
    expect(nextPosition([])).toEqual({ x: 0, y: 0 });
    expect(nextPosition([item("a", 100, 100, 0, 50), item("b", 200, 100, 300, 10)])).toEqual({ x: 564, y: 10 });
  });

  it("arranges in rows and wraps when a row gets too wide", () => {
    const out = arrange([item("a", 1000, 200), item("b", 1000, 300), item("c", 1000, 100)]);
    expect(out.map((i) => [i.x, i.y])).toEqual([[0, 0], [1064, 0], [0, 364]]);
  });
});

describe("view", () => {
  it("zooms around the cursor without moving the point under it", () => {
    const v = zoomAt({ x: 0, y: 0, zoom: 1 }, 2, 100, 50);
    expect(v).toEqual({ x: -100, y: -50, zoom: 2 });
    // Il punto della tela sotto il cursore resta lo stesso: (100-0)/1 == (100-(-100))/2.
    expect((100 - v.x) / v.zoom).toBe(100);
  });

  it("clamps zoom and centers an item", () => {
    expect(zoomAt({ x: 0, y: 0, zoom: 1 }, 99, 0, 0).zoom).toBe(3);
    expect(focusOn(item("a", 200, 100, 100, 100), 1000, 800, 2)).toEqual({ zoom: 1, x: 300, y: 250 });
  });
});
