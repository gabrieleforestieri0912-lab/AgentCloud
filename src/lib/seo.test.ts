import { describe, expect, it } from "vitest";
import { GET as llms } from "@/app/llms.txt/route";
import sitemap from "@/app/sitemap";
import { GUIDE_SLUGS, getGuide } from "@/content/guides";
import { getAgentBySlug } from "@/lib/agents";
import { INTEGRATIONS } from "@/lib/integrations";
import { clipDescription, pageSeo } from "./seo";

describe("SEO", () => {
  it("il marchio compare una volta sola nel titolo", () => {
    const title = (t: string) => pageSeo({ title: t, description: "x", path: "/about" }).title;
    expect(title("Pricing")).toBe("Pricing");
    expect(title("Security | AgentCloud")).toEqual({ absolute: "Security | AgentCloud" });
  });

  it("le descrizioni si accorciano a parola intera", () => {
    expect(clipDescription("corta")).toBe("corta");
    expect(clipDescription("uno due, tre quattro", 12)).toBe("uno due…");
    expect(clipDescription("字".repeat(300))).toHaveLength(81);
  });

  it("guide: titoli e descrizioni entrano nei risultati di ricerca", () => {
    for (const locale of ["en", "it"] as const)
      for (const slug of GUIDE_SLUGS) {
        const guide = getGuide(slug, locale);
        expect(`${guide.metaTitle} | AgentCloud`.length).toBeLessThanOrEqual(65);
        expect(guide.description.length).toBeLessThanOrEqual(160);
      }
  });

  it("llms.txt rimanda solo a pagine della sitemap", async () => {
    const urls = new Set(sitemap().map((e) => e.url));
    const links = [...(await llms().text()).matchAll(/\]\((.+?)\):/g)].map((m) => m[1]);
    expect(links.length).toBeGreaterThan(40);
    for (const link of links) expect(urls).toContain(link);
  });

  it("ogni integrazione porta a un agente che esiste", () => {
    for (const { name, agentSlug } of INTEGRATIONS) if (agentSlug) expect(getAgentBySlug(agentSlug), name).toBeDefined();
  });
});
