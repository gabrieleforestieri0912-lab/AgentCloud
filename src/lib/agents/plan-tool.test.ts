import { describe, expect, it } from "vitest";
import { buildPlanContext, findPlan, isPlanOnly, parsePlan, PLAN_TOOL_NAME } from "./plan-tool";

const use = (name: string, input: Record<string, unknown> = {}) => ({ id: name, name, input });

describe("piano dell'agente", () => {
  it("tiene i passi validi e scarta il resto", () => {
    expect(
      parsePlan({ items: [{ text: "  Leggo   i dati ", status: "completed" }, { text: "" }, null, { text: "Scrivo", status: "boh" }] }),
    ).toEqual([
      { text: "Leggo i dati", status: "completed" },
      { text: "Scrivo", status: "pending" },
    ]);
    expect(parsePlan({ items: [] })).toBeNull();
    expect(parsePlan(null)).toBeNull();
    expect(parsePlan({ items: Array.from({ length: 30 }, () => ({ text: "x", status: "pending" })) })).toHaveLength(10);
  });

  it("trova il piano fra gli strumenti e riconosce i giri di solo piano", () => {
    const plan = use(PLAN_TOOL_NAME, { items: [{ text: "Uno", status: "in_progress" }] });
    expect(findPlan([plan, use("web_search")])).toEqual([{ text: "Uno", status: "in_progress" }]);
    expect(findPlan([use("web_search")])).toBeNull();
    expect(isPlanOnly([plan])).toBe(true);
    expect(isPlanOnly([plan, use("web_search")])).toBe(false);
    expect(isPlanOnly([])).toBe(false);
  });

  it("alla ripresa ricorda al modello il piano già mostrato", () => {
    expect(buildPlanContext([])).not.toContain("Continue from here");
    expect(buildPlanContext([{ text: "Uno", status: "completed" }])).toContain("- [completed] Uno");
  });
});
