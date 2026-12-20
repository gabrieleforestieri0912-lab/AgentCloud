import { describe, expect, it } from "vitest";
import {
  BASIC_AGENT_CHOICES,
  BASIC_AGENT_LIMIT,
  DEFAULT_BASIC_AGENTS,
  parseBasicAgents,
} from "./basic-agents";

describe("parseBasicAgents", () => {
  it("accetta tre agenti diversi tra quelli sceglibili", () => {
    expect(parseBasicAgents("support-agent, lead-capture,copywriter")).toEqual([
      "support-agent",
      "lead-capture",
      "copywriter",
    ]);
  });

  it("rifiuta scelte vuote, corte, lunghe, ripetute o sconosciute", () => {
    expect(parseBasicAgents(null)).toBeNull();
    expect(parseBasicAgents("")).toBeNull();
    expect(parseBasicAgents("support-agent,lead-capture")).toBeNull();
    expect(parseBasicAgents("support-agent,lead-capture,copywriter,seo-agent")).toBeNull();
    expect(parseBasicAgents("support-agent,support-agent,lead-capture")).toBeNull();
    expect(parseBasicAgents("support-agent,lead-capture,not-an-agent")).toBeNull();
  });

  it("i tre agenti di default sono una scelta valida", () => {
    expect(DEFAULT_BASIC_AGENTS).toHaveLength(BASIC_AGENT_LIMIT);
    expect(DEFAULT_BASIC_AGENTS.every((slug) => BASIC_AGENT_CHOICES.includes(slug))).toBe(true);
  });
});
