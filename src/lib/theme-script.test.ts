import { afterEach, describe, expect, it, vi } from "vitest";
import { themeInitScript } from "./theme-script";

/** Tema scritto su <html> prima del primo disegno. */
function firstPaint(pathname: string, saved: string | null, systemLight = false) {
  const setAttribute = vi.fn();
  vi.stubGlobal("localStorage", { getItem: () => saved });
  vi.stubGlobal("window", { location: { pathname }, matchMedia: () => ({ matches: systemLight }) });
  vi.stubGlobal("document", {
    documentElement: { classList: { remove: () => {}, add: () => {} }, setAttribute },
    querySelector: () => null,
  });
  new Function(themeInitScript())();
  return setAttribute.mock.calls[0]?.[1];
}

afterEach(() => vi.unstubAllGlobals());

describe("tema al primo disegno", () => {
  it("la landing è sempre chiara, in ogni lingua e con ogni scelta salvata", () => {
    for (const path of ["/", "/it", "/de", "/es", "/fr", "/it/"]) {
      for (const saved of ["dark", "system", "light", null]) expect(firstPaint(path, saved)).toBe("light");
    }
  });

  it("le pagine di accesso sono sempre chiare", () => {
    for (const path of ["/login", "/signup", "/reset", "/reset-password"]) expect(firstPaint(path, "dark")).toBe("light");
  });

  it("le altre pagine seguono la scelta dell'utente", () => {
    for (const path of ["/chat", "/dashboard", "/it/plans"]) expect(firstPaint(path, "dark")).toBe("dark");
    expect(firstPaint("/chat", "system")).toBe("dark");
    expect(firstPaint("/chat", null)).toBe("light");
  });
});
