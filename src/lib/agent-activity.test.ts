import { describe, expect, it } from "vitest";
import { createSkillStep, createToolStep, getToolLabel, summarizeSteps, toolInputFields } from "./agent-activity";
import { LOCALES } from "./i18n/constants";
import { stepDetailsCopy, stepFieldLabel } from "./i18n/step-details";
import { skillEvent } from "./skills/event";

describe("dettagli dei passaggi", () => {
  it("non mostra segreti, né nei campi né dentro i testi", () => {
    const fields = toolInputFields({
      query: "scarpe",
      access_token: "abc",
      apiKey: "abc",
      password: "abc",
      url: "https://user:pw@example.com/a?key=abc#x",
      command: "curl -H 'Authorization: Bearer abcdefghijklmnopqrstuvwxyz'",
    });
    expect(fields.map((f) => f.key)).toEqual(["query", "url", "command"]);
    expect(fields[1].value).toBe("https://example.com/a");
    expect(fields[2]).toMatchObject({ code: true });
    expect(fields[2].value).not.toContain("abcdefghijklmnop");
  });

  it("taglia i valori lunghi e riassume gli elenchi", () => {
    const fields = toolInputFields({ body: "x".repeat(5000), tags: ["a", "b"], edits: [{}, {}], empty: "", none: null });
    expect(fields[0].value).toHaveLength(1001);
    expect(fields.slice(1)).toEqual([{ key: "tags", value: "a, b" }, { key: "edits", value: "×2" }]);
    expect(toolInputFields(null)).toEqual([]);
  });

  it("un comando compare nella riga del passaggio", () => {
    expect(createToolStep("sandbox_exec", { command: "npm test" }, "it").detail).toBe("npm test");
    expect(createToolStep("sandbox_exec", {}, "it").label).toBe("Comando nel terminale");
  });

  it("riassume gli strumenti senza ripeterli", () => {
    const step = (tool: string) => createToolStep(tool, {}, "it");
    expect(summarizeSteps([step("web_search"), step("web_search")])).toBe("Ricerca web");
    expect(summarizeSteps(["web_search", "read_file", "list_emails", "gmail_send"].map(step))).toBe("Ricerca web, Lettura file +2");
  });

  it("i nomi dei campi ci sono in ogni lingua", () => {
    for (const locale of LOCALES) {
      for (const value of Object.values(stepDetailsCopy(locale))) expect(value.trim()).toBeTruthy();
    }
    expect(stepFieldLabel("startDate", "it")).toBe("Inizio");
    expect(stepFieldLabel("order_id", "it")).toBe("Order id");
  });
});

describe("connettori e skill", () => {
  it("mostra app, logo e azione di un connettore", () => {
    const step = createToolStep("mcp__notion__notion-create-pages", { title: "Lancio" }, "it", "Notion");
    expect(step).toMatchObject({ label: "Notion · Create pages", brand: "notion", detail: "Lancio" });
    expect(step.fields?.[0]).toEqual({ key: "connector", value: "Notion" });
    expect(createToolStep("mcp__github-native__list_issues", {}, "it", "GitHub (diretto)")).toMatchObject({
      label: "GitHub · List issues",
      brand: "github",
    });
    expect(createToolStep("mcpl__db_ab12__runQuery", {}, "it")).toMatchObject({ label: "Db · Run query", brand: "db" });
  });

  it("un connettore aggiunto a mano usa il nome scelto dall'utente, mai l'id", () => {
    const tool = "mcp__custom-1b4e28ba-2fa1-11d2-883f-0016d3cca427__search";
    expect(createToolStep(tool, {}, "it", "Magazzino")).toMatchObject({ label: "Magazzino · Search", brand: undefined });
    expect(createToolStep(tool, {}, "it", "Stripe").brand).toBe("stripe");
    expect(getToolLabel(tool, "it")).toBe("Search");
  });

  it("una skill mostra nome e plugin tradotti", () => {
    const step = createSkillStep(skillEvent({ slug: "order-tracking" }, "it"), "it");
    expect(step).toMatchObject({ label: "Skill: Tracking Ordine", skillIcon: "shopping-cart", status: "completed" });
    expect(step?.fields).toEqual([{ key: "plugin", value: "Operazioni E-commerce" }]);
    expect(createSkillStep(skillEvent({ slug: "order-tracking", name: "Mia", source: "user" }, "it"), "it")?.fields).toBeUndefined();
    expect(skillEvent({ slug: "inesistente" }, "it")).toBeNull();
    expect(createSkillStep({}, "it")).toBeNull();
  });
});
