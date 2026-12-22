import { describe, expect, it } from "vitest";
import { TOKENS_PER_CREDIT } from "@/lib/billing/plan-change";
import {
  SUBAGENT_MAX_STEPS,
  SUBAGENT_TOKENS_PER_CREDIT,
  SUBAGENT_TOKEN_BUDGET,
  createSubagentMeter,
  parseSubagentCarry,
  subagentWrapUpResults,
} from "./subagent-limits";

describe("limiti dei subagenti", () => {
  it("un credito vale gli stessi token della fatturazione", () => {
    expect(SUBAGENT_TOKENS_PER_CREDIT).toBe(TOKENS_PER_CREDIT);
  });

  it("ferma gli strumenti al limite di passi", () => {
    const meter = createSubagentMeter();
    for (let i = 0; i < SUBAGENT_MAX_STEPS - 1; i++) meter.addStep();
    expect(meter.limit()).toBeNull();
    meter.addStep();
    expect(meter.limit()).toBe("steps");
  });

  it("ferma gli strumenti al limite di crediti, sommando ingresso e uscita", () => {
    const meter = createSubagentMeter();
    meter.addUsage({ inputTokens: SUBAGENT_TOKEN_BUDGET - 10, outputTokens: 9 });
    expect(meter.limit()).toBeNull();
    meter.addUsage({ inputTokens: 0, outputTokens: 1 });
    expect(meter.limit()).toBe("credits");
  });

  it("riprende il conteggio dal consumo portato nel token", () => {
    const first = createSubagentMeter();
    first.addUsage({ inputTokens: 1200, outputTokens: 300 });
    first.addStep();
    first.addStep();

    const resumed = createSubagentMeter(parseSubagentCarry(JSON.parse(JSON.stringify(first.carry()))));
    expect(resumed.tokens()).toEqual({ input: 1200, output: 300 });
    expect(resumed.steps()).toBe(2);
    for (let i = 2; i < SUBAGENT_MAX_STEPS; i++) resumed.addStep();
    expect(resumed.limit()).toBe("steps");
  });

  it("ignora un consumo con forma sconosciuta o valori non validi", () => {
    expect(parseSubagentCarry(null)).toBeNull();
    expect(parseSubagentCarry("x")).toBeNull();
    expect(parseSubagentCarry({ i: -5, o: "9", s: Number.NaN })).toEqual({ i: 0, o: 0, s: 0 });
  });

  it("risponde a ogni strumento chiesto oltre il limite senza eseguirlo", () => {
    const results = subagentWrapUpResults([{ id: "a" }, { id: "b" }], "credits");
    expect(results.map((r) => r.id)).toEqual(["a", "b"]);
    expect(results[0].content).toContain("credit budget");
    expect(subagentWrapUpResults([{ id: "a" }], "steps")[0].content).toContain("step limit");
  });
});
