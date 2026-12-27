import { describe, expect, it } from "vitest";
import { isPreferenceValue } from "./preference-keys";
import { defaultDashboardLayout, moveWidget, parseDashboardLayout, serializeDashboardLayout } from "./dashboard-sections";

describe("layout della dashboard", () => {
  it("si salva e si rilegge uguale, anche tutto nascosto", () => {
    const layout = defaultDashboardLayout().map((w) => ({ ...w, visible: false }));
    const raw = serializeDashboardLayout(layout);
    expect(isPreferenceValue(raw)).toBe(true);
    expect(parseDashboardLayout(raw)).toEqual(layout);
  });

  it("valori vuoti o illeggibili danno il layout di partenza", () => {
    for (const raw of [undefined, "", "???", "toString", 3]) expect(parseDashboardLayout(raw)).toEqual(defaultDashboardLayout());
  });

  it("chi aveva personalizzato i vecchi blocchi ritrova ordine e scelte", () => {
    const layout = parseDashboardLayout("agents,-charts,stats,skills,budget");
    expect(layout.filter((w) => w.visible).map((w) => w.id)).toEqual([
      "visitors", "agents", "files", "saved", "todo", "next", "skills", "credits",
    ]);
    expect(layout.filter((w) => !w.visible).map((w) => w.id)).toEqual(["activity", "byAgent", "times"]);
  });

  it("sposta un riquadro senza perdere gli altri", () => {
    const layout = defaultDashboardLayout();
    const moved = moveWidget(layout, "saved", "next");
    expect(moved.slice(0, 3).map((w) => w.id)).toEqual(["todo", "next", "saved"]);
    expect(moveWidget(moved, "saved", "todo").slice(0, 3).map((w) => w.id)).toEqual(["saved", "todo", "next"]);
    expect(moved).toHaveLength(layout.length);
  });
});
