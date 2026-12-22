import { describe, expect, it } from "vitest";
import { aggregateRunsByDay, formatForLookerStudio, generateLookerStudioCsv } from "./looker-studio";

describe("consumi giornalieri per l'esportazione", () => {
  it("raggruppa le run per giorno UTC, in ordine di data, sommando i token", () => {
    const daily = aggregateRunsByDay([
      { started_at: "2026-12-21T01:00:00Z", input_tokens: 1, output_tokens: 1 },
      { started_at: "2026-12-20T10:00:00Z", input_tokens: 100, output_tokens: 50 },
      { started_at: "2026-12-20T23:59:59+00:00", input_tokens: 10, output_tokens: null },
    ]);
    expect(daily).toEqual([
      { date: "2026-12-20", runs: 2, tokens: 160 },
      { date: "2026-12-21", runs: 1, tokens: 2 },
    ]);
  });

  it("salta le run senza data valida", () => {
    expect(
      aggregateRunsByDay([
        { started_at: null, input_tokens: 5, output_tokens: 5 },
        { started_at: "non una data", input_tokens: 5, output_tokens: 5 },
      ]),
    ).toEqual([]);
  });

  it("senza run il report è vuoto: solo l'intestazione, nessun numero inventato", () => {
    const dataset = formatForLookerStudio(aggregateRunsByDay([]), "SEO", "seo-agent");
    expect(dataset.rows).toEqual([]);
    const lines = generateLookerStudioCsv(dataset).trim().split(/\r?\n/);
    expect(lines).toHaveLength(1);
  });
});
