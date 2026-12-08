import { describe, expect, it } from "vitest";
import { AGENT_RUNTIME } from "./registry";
import { TOOL_DEFINITIONS } from "./tools";
import { ACTIVE_18_AGENTS, ALL_TOOLS_LIST } from "./feature-flags";

/**
 * Ogni tool citato da un agente deve esistere ed essere abilitato
 * globalmente: un nome sbagliato o assente da ALL_TOOLS_LIST viene scartato
 * in silenzio a runtime, e l'agente perde la sua funzione senza errori
 * (era successo a Support Agent, Ordini e Spedizioni e Recupero Carrelli).
 */
describe("tool degli agenti", () => {
  const defined = new Set(Object.keys(TOOL_DEFINITIONS));
  const enabled = new Set(ALL_TOOLS_LIST);

  for (const [id, config] of Object.entries(AGENT_RUNTIME)) {
    const tools = new Set([
      ...config.tools,
      ...config.defaultTools,
      ...(config.optionalTools ?? []),
    ]);

    it(`${id}: ogni tool è definito`, () => {
      expect([...tools].filter((t) => !defined.has(t))).toEqual([]);
    });

    it(`${id}: ogni tool è abilitato globalmente`, () => {
      expect([...tools].filter((t) => !enabled.has(t))).toEqual([]);
    });
  }

  it("gli agenti attivi esistono nel registry", () => {
    expect(ACTIVE_18_AGENTS.filter((slug) => !AGENT_RUNTIME[slug])).toEqual([]);
  });
});
