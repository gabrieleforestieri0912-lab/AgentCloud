/**
 * Subagenti: l'agente principale delega una parte del lavoro a copie di sé,
 * ognuna in una sessione separata con la propria cronologia, così il suo
 * contesto resta pulito e più compiti procedono insieme.
 *
 * Li orchestra il CLIENT (la pagina della chat): `spawn_subagent` avvia una
 * run parallela della stessa route (`/api/chat` o `/api/agent/run`) con
 * `subagent: true` e risponde subito con l'id; `subagent_wait` attende i
 * report finali. Ogni subagente usa gli stessi tool e le stesse approvazioni
 * dell'agente principale, mai di più, e non può crearne altri. I limiti di
 * passi e crediti li applica il server (vedi `subagent-limits.ts`).
 */

import type { LLMTool } from "@/lib/llm";
import {
  SUBAGENT_CREDIT_BUDGET,
  SUBAGENT_MAX_PER_TURN,
  SUBAGENT_MAX_RUNNING,
  SUBAGENT_MAX_STEPS,
} from "./subagent-limits";

export const SUBAGENT_TOOL_NAMES = ["spawn_subagent", "subagent_wait"] as const;
export type SubagentToolName = (typeof SUBAGENT_TOOL_NAMES)[number];

export function isSubagentTool(name: string): name is SubagentToolName {
  return (SUBAGENT_TOOL_NAMES as readonly string[]).includes(name);
}

/** Gruppi di tool che un subagente può ricevere (sempre un sottoinsieme di quelli attivi). */
export const SUBAGENT_TOOL_GROUPS = ["web_search", "scrape_page", "browser", "terminal", "local_folder", "github_repo", "mcp"] as const;

/** Attesa massima di un giro di `subagent_wait`: sotto la scadenza del token della pausa. */
export const SUBAGENT_WAIT_MAX_S = 240;

export const SUBAGENT_TOOL_DEFINITIONS: Record<SubagentToolName, LLMTool> = {
  spawn_subagent: {
    name: "spawn_subagent",
    description:
      "Start a sub-agent: a copy of yourself that works in the background on one self-contained task (a research thread, a check, one part of a larger job) in its own session, so your context stays small and several tasks run in parallel. Returns its id immediately; collect the result with subagent_wait.",
    input_schema: {
      type: "object",
      properties: {
        title: { type: "string", description: "Short name of the task (3-6 words), in the user's language. Shown to the user." },
        task_prompt: { type: "string", description: "Complete instructions: the sub-agent sees nothing of this conversation." },
        context_files: {
          type: "array",
          items: { type: "string" },
          description: "Paths in the linked folder it should read first.",
        },
        tools_allowed: {
          type: "array",
          items: { type: "string", enum: [...SUBAGENT_TOOL_GROUPS] },
          description: "Tool groups it may use (default: all of yours, except spawning).",
        },
      },
      required: ["task_prompt"],
    },
  },
  subagent_wait: {
    name: "subagent_wait",
    description:
      "Wait for sub-agents to finish and get their reports (status, result, open issues). If some are still working when the wait ends, call it again. timeout_seconds 0 only checks the status.",
    input_schema: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "Sub-agent ids (default: all started in this chat)." },
        timeout_seconds: { type: "integer", description: `0-${SUBAGENT_WAIT_MAX_S} (default ${SUBAGENT_WAIT_MAX_S}).` },
      },
    },
  },
};

/**
 * Definizioni per un agente del catalogo: i suoi subagenti hanno sempre gli
 * stessi tool, quindi niente scelta dei gruppi (che valgono per la chat
 * generica).
 */
export function subagentToolsForAgent(): LLMTool[] {
  const spawn = SUBAGENT_TOOL_DEFINITIONS.spawn_subagent;
  const properties = { ...(spawn.input_schema.properties as Record<string, unknown>) };
  delete properties.tools_allowed;
  return [
    { ...spawn, input_schema: { ...spawn.input_schema, properties } },
    SUBAGENT_TOOL_DEFINITIONS.subagent_wait,
  ];
}

export function buildSubagentContext(enabled: boolean): string {
  if (!enabled) return "";
  return [
    "[Sub-agents]",
    `When a request splits into independent parts (several researches, checks on different sources, sections of a long piece of work), you may delegate them to sub-agents with spawn_subagent: each is a copy of you, with your tools, working in the background. At most ${SUBAGENT_MAX_RUNNING} at a time and ${SUBAGENT_MAX_PER_TURN} per user message; each has up to ${SUBAGENT_MAX_STEPS} tool steps and ${SUBAGENT_CREDIT_BUDGET} credits.`,
    "Start the ones you need in the same turn, then ALWAYS call subagent_wait and use their reports to write your answer: never reply to the user while sub-agents are still working, and never present a report as your own check without reading it.",
    "For simple questions or short tasks do not use them: they cost the user time and credits. Write complete instructions: a sub-agent sees nothing of this conversation. Actions that need the user's approval still need it when a sub-agent performs them. The user sees the sub-agents in the side panel and can stop them.",
  ].join("\n");
}

/** Prompt di ruolo di una run che È un subagente. */
export function buildSubagentRoleDirective(): string {
  return [
    "[You are a sub-agent]",
    "The main agent delegated the task in the first message to you. Work on your own with the tools you have; you cannot ask the user questions and you cannot start other sub-agents.",
    `You have at most ${SUBAGENT_MAX_STEPS} tool steps and ${SUBAGENT_CREDIT_BUDGET} credits: go straight to what the task needs.`,
    "When you are done, reply ONLY with a report for the main agent, in the language of the task, with three short sections: the result (the outcome in a few lines), the details (what you did, sources and files), and the open issues (or none). State plainly what you could not verify.",
  ].join("\n");
}

/** Tiene solo i tool dei gruppi ammessi; `null` = nessun filtro. */
export function filterToolsByGroups<T extends { name: string }>(tools: T[], groups: unknown): T[] {
  if (!Array.isArray(groups)) return tools;
  const allowed = groups.filter((g): g is string => typeof g === "string");
  // "mcp": connettori remoti (`mcp__…`) e server locali (`mcpl__…`).
  return tools.filter((t) =>
    allowed.some((g) => t.name === g || t.name.startsWith(`${g}_`) || (g === "mcp" && t.name.startsWith("mcpl__"))),
  );
}
