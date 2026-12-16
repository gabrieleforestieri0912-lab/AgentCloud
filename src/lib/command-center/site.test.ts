import { describe, expect, it } from "vitest";
import { applySiteRequest, siteHtml } from "./site";
import { INITIAL_SITE, mockProjects, siteContent } from "./mock";

describe("applySiteRequest", () => {
  it("makes the design minimal and adds reviews in page order", () => {
    const { spec, reply } = applySiteRequest(INITIAL_SITE, "rendi il design più minimal e aggiungi le recensioni");
    expect(spec.style).toBe("minimal");
    expect(spec.sections).toEqual(["hero", "benefits", "reviews", "products", "lead", "footer"]);
    expect(reply).toBe("minimal");
  });

  it("swaps the hero copy and leaves the rest alone", () => {
    const { spec, reply } = applySiteRequest(INITIAL_SITE, "Sharper hero");
    expect(spec.heroVariant).toBe(1);
    expect(spec.style).toBe("bold");
    expect(reply).toBe("hero");
  });

  it("falls back to a generic reply without changing the spec", () => {
    const { spec, reply } = applySiteRequest(INITIAL_SITE, "cambia qualcosa");
    expect(spec).toEqual(INITIAL_SITE);
    expect(reply).toBe("generic");
  });
});

describe("siteHtml", () => {
  it("exports every section and escapes the copy", () => {
    const project = mockProjects("en")[0];
    const content = { ...siteContent("en", project), brand: "<Caffè & Co>" };
    const html = siteHtml({ ...INITIAL_SITE, sections: [...INITIAL_SITE.sections, "faq"] }, content, "#7a4a2b", "en");
    expect(html.startsWith("<!doctype html>")).toBe(true);
    expect(html).toContain("&lt;Caffè &amp; Co&gt;");
    expect(html).toContain("<details>");
    expect(html).not.toContain("<Caffè");
  });
});
