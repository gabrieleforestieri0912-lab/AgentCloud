import { describe, expect, it } from "vitest";

import { matchPanelShortcut, shortcutLabel } from "./shortcuts";

const key = (code: string, mods: { ctrl?: boolean; meta?: boolean; shift?: boolean; alt?: boolean } = {}) => ({
  code,
  ctrlKey: Boolean(mods.ctrl),
  metaKey: Boolean(mods.meta),
  shiftKey: Boolean(mods.shift),
  altKey: Boolean(mods.alt),
});

describe("matchPanelShortcut", () => {
  it("riconosce le scorciatoie dei pannelli", () => {
    expect(matchPanelShortcut(key("KeyD", { ctrl: true, shift: true }), false)).toBe("changes");
    expect(matchPanelShortcut(key("KeyB", { ctrl: true, shift: true }), false)).toBe("browser");
    expect(matchPanelShortcut(key("KeyF", { ctrl: true, shift: true }), false)).toBe("files");
    expect(matchPanelShortcut(key("Backslash", { ctrl: true }), false)).toBe("terminal");
    expect(matchPanelShortcut(key("Semicolon", { ctrl: true }), false)).toBe("sideChat");
  });

  it("usa ⌘ su macOS e Ctrl altrove", () => {
    expect(matchPanelShortcut(key("KeyD", { meta: true, shift: true }), true)).toBe("changes");
    expect(matchPanelShortcut(key("KeyD", { ctrl: true, shift: true }), true)).toBeNull();
  });

  it("ignora combinazioni con Alt o senza Shift", () => {
    expect(matchPanelShortcut(key("KeyD", { ctrl: true, shift: true, alt: true }), false)).toBeNull();
    expect(matchPanelShortcut(key("KeyD", { ctrl: true }), false)).toBeNull();
    expect(matchPanelShortcut(key("Backslash", { ctrl: true, shift: true }), false)).toBeNull();
  });
});

describe("shortcutLabel", () => {
  it("mostra i tasti come li vede l'utente", () => {
    expect(shortcutLabel("terminal", false)).toBe("Ctrl+\\");
    expect(shortcutLabel("changes", true)).toBe("⌘⇧D");
    expect(shortcutLabel("changes", false)).toBe("Ctrl+Shift+D");
    expect(shortcutLabel("sideChat", false, "ò")).toBe("Ctrl+ò");
    expect(shortcutLabel("sideChat", false)).toBe("Ctrl+;");
  });
});
