import { describe, expect, it } from "vitest";
import { hasPasswordField, isValidSlug, siteLabelFromHost, siteUrl, slugify, withBadge } from "./sites";

describe("isValidSlug", () => {
  it("accetta nomi semplici e rifiuta il resto", () => {
    expect(isValidSlug("pizzeria-mario")).toBe(true);
    expect(isValidSlug("a1b")).toBe(true);
    for (const bad of ["ab", "-abc", "abc-", "a--b", "Abc", "ab_c", "www", "x".repeat(33), 42]) {
      expect(isValidSlug(bad)).toBe(false);
    }
  });
});

describe("slugify", () => {
  it("toglie accenti, spazi ed estensione", () => {
    expect(slugify("Landing Pizzeria Già Aperta.html")).toBe("landing-pizzeria-gia-aperta");
  });
  it("dà sempre un nome valido", () => {
    for (const title of ["", "!!", "www", "a", "Ω".repeat(40), "x".repeat(80)]) {
      expect(isValidSlug(slugify(title))).toBe(true);
    }
  });
});

describe("siteLabelFromHost", () => {
  const d = "agentcloud.site";
  it("riconosce solo il dominio dei siti", () => {
    expect(siteLabelFromHost("mario.agentcloud.site", d)).toBe("mario");
    expect(siteLabelFromHost("MARIO.AgentCloud.site", d)).toBe("mario");
    expect(siteLabelFromHost("www.agentcloud.agency", d)).toBeNull();
    expect(siteLabelFromHost("evilagentcloud.site", d)).toBeNull();
    expect(siteLabelFromHost("mario.agentcloud.site", null)).toBeNull();
  });
  it("dominio nudo e sottodomini annidati non sono siti", () => {
    expect(siteLabelFromHost("agentcloud.site", d)).toBe("");
    expect(siteLabelFromHost("a.b.agentcloud.site", d)).toBe("");
  });
  it("in locale confronta anche la porta", () => {
    expect(siteLabelFromHost("mario.sites.localhost:3000", "sites.localhost:3000")).toBe("mario");
    expect(siteLabelFromHost("localhost:3000", "sites.localhost:3000")).toBeNull();
    expect(siteUrl("mario", "sites.localhost:3000")).toBe("http://mario.sites.localhost:3000");
    expect(siteUrl("mario", d)).toBe("https://mario.agentcloud.site");
  });
});

describe("hasPasswordField", () => {
  it("trova i campi password", () => {
    expect(hasPasswordField('<form><input name="p" type="password"></form>')).toBe(true);
    expect(hasPasswordField("<INPUT TYPE=PASSWORD>")).toBe(true);
    expect(hasPasswordField('<input type="email"><p>password dimenticata?</p>')).toBe(false);
  });
});

describe("withBadge", () => {
  it("entra prima dell'ultimo </body>, o in coda", () => {
    const out = withBadge("<html><body><p>x</p></body></html>", "m.agentcloud.site", "s@x.it");
    expect(out.indexOf("Report")).toBeLessThan(out.indexOf("</body>"));
    expect(out).toContain("mailto:s@x.it?subject=Report%3A%20m.agentcloud.site");
    expect(withBadge("<p>x</p>", "m", "s@x.it").startsWith("<p>x</p><div")).toBe(true);
  });
});
