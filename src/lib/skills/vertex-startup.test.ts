import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import { SKILL_BODIES } from "./bodies";
import { getCatalogPlugin, getCatalogSkill } from "./catalog";
import { catalogBody } from "./runtime";
import { buildPluginZip, skillFitsFormat } from "./zip";

const plugin = getCatalogPlugin("pricing-goals")!;

describe("skill di Vertex Startup", () => {
  it("dichiarano il creatore e hanno tutte le istruzioni complete", () => {
    expect(plugin.author).toBe("Vertex Startup");
    expect(plugin.skills.map((s) => s.slug)).toEqual(["persuasive-pricing", "napoleon-hill"]);
    expect(Object.keys(SKILL_BODIES).filter((slug) => !getCatalogSkill(slug))).toEqual([]);
  });

  it.each(plugin.skills)("$slug: l'agente riceve il testo intero, non il riassunto", (skill) => {
    const body = catalogBody(skill.slug);
    expect(body).toContain(SKILL_BODIES[skill.slug]);
    expect(body).not.toContain("Procedure:");
    expect(body).toContain("Never use an integration that is not connected");
    expect(skillFitsFormat(skill, plugin)).toBe(true);
  });

  it("lo zip contiene lo stesso testo e l'autore", async () => {
    const zip = await JSZip.loadAsync(await buildPluginZip(plugin, "en"));
    const md = await zip.file("pricing-goals/napoleon-hill/SKILL.md")!.async("string");
    expect(md).toContain('author: "Vertex Startup"');
    expect(md).toContain(SKILL_BODIES["napoleon-hill"]);
    expect(JSON.parse(await zip.file("pricing-goals/plugin.json")!.async("string")).author).toBe("Vertex Startup");
  });

  it("le altre skill continuano a usare procedura e regole", () => {
    expect(catalogBody("catalog-search")).toContain("Procedure:");
  });
});
