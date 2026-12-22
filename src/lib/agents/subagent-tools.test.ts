import { describe, expect, it } from "vitest";
import { verifyApprovalToken, buildApprovalToken } from "./tool-confirmation";
import { SUBAGENT_CREDIT_BUDGET, SUBAGENT_MAX_PER_TURN, SUBAGENT_MAX_RUNNING, SUBAGENT_MAX_STEPS } from "./subagent-limits";
import {
  SUBAGENT_TOOL_DEFINITIONS,
  SUBAGENT_WAIT_MAX_S,
  buildSubagentContext,
  buildSubagentRoleDirective,
  filterToolsByGroups,
  subagentToolsForAgent,
} from "./subagent-tools";
import { CONFIRMATION_TTL_MS } from "./tool-confirmation";

describe("strumenti di delega", () => {
  it("il prompt dell'agente principale dichiara i limiti veri e l'obbligo di attendere i report", () => {
    const context = buildSubagentContext(true);
    expect(context).toContain(`At most ${SUBAGENT_MAX_RUNNING} at a time and ${SUBAGENT_MAX_PER_TURN} per user message`);
    expect(context).toContain(`${SUBAGENT_MAX_STEPS} tool steps and ${SUBAGENT_CREDIT_BUDGET} credits`);
    expect(context).toContain("ALWAYS call subagent_wait");
    expect(buildSubagentContext(false)).toBe("");
  });

  it("il subagente sa di non poter delegare né fare domande, e conosce i suoi limiti", () => {
    const role = buildSubagentRoleDirective();
    expect(role).toContain("cannot start other sub-agents");
    expect(role).toContain("cannot ask the user questions");
    expect(role).toContain(`${SUBAGENT_MAX_STEPS} tool steps`);
  });

  it("per un agente del catalogo la delega non offre la scelta dei gruppi di tool", () => {
    const [spawn, wait] = subagentToolsForAgent();
    expect(spawn.name).toBe("spawn_subagent");
    expect(spawn.input_schema.properties).not.toHaveProperty("tools_allowed");
    expect(spawn.input_schema.properties).toHaveProperty("task_prompt");
    expect(wait).toBe(SUBAGENT_TOOL_DEFINITIONS.subagent_wait);
    // La definizione condivisa non viene modificata.
    expect(SUBAGENT_TOOL_DEFINITIONS.spawn_subagent.input_schema.properties).toHaveProperty("tools_allowed");
  });

  it("l'attesa dei report resta sotto la scadenza del token della pausa", () => {
    expect(SUBAGENT_WAIT_MAX_S * 1000).toBeLessThan(CONFIRMATION_TTL_MS);
  });

  it("un subagente può solo restringere gli strumenti", () => {
    const tools = [{ name: "web_search" }, { name: "terminal_exec" }, { name: "mcpl__db__query" }];
    expect(filterToolsByGroups(tools, ["terminal"]).map((t) => t.name)).toEqual(["terminal_exec"]);
    expect(filterToolsByGroups(tools, ["mcp", "inventato"]).map((t) => t.name)).toEqual(["mcpl__db__query"]);
    expect(filterToolsByGroups(tools, undefined)).toHaveLength(3);
  });
});

describe("consumo del subagente nel token della pausa", () => {
  const batch = { t: "user-1", a: "chat", u: [{ id: "u1", name: "terminal_exec", input: {} }], c: 0 };

  it("viaggia firmato e si rilegge", () => {
    const token = buildApprovalToken({ ...batch, x: { i: 1200, o: 300, s: 2 } });
    expect(verifyApprovalToken(token)?.x).toEqual({ i: 1200, o: 300, s: 2 });
  });

  it("un consumo con forma sbagliata invalida il token", () => {
    const token = buildApprovalToken({ ...batch, x: { i: -1, o: 0, s: 0 } });
    expect(verifyApprovalToken(token)).toBeNull();
  });

  it("un token scaduto si legge solo per saldare il consumo, mai per riprendere", () => {
    const token = buildApprovalToken({ ...batch, x: { i: 10, o: 5, s: 1 } });
    const later = Date.now() + CONFIRMATION_TTL_MS + 1_000;
    const realNow = Date.now;
    Date.now = () => later;
    try {
      expect(verifyApprovalToken(token)).toBeNull();
      expect(verifyApprovalToken(token, { allowExpired: true })?.x).toEqual({ i: 10, o: 5, s: 1 });
    } finally {
      Date.now = realNow;
    }
  });
});
