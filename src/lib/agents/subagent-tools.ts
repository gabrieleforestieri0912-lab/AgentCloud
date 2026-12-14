/**
 * Sotto-agenti: l'agente principale delega un compito lungo a una sessione
 * separata, con la propria cronologia, così il suo contesto resta pulito.
 *
 * Li orchestra il CLIENT (la pagina della chat): `spawn_subagent` avvia una
 * run parallela di /api/chat con `subagent: true` e risponde subito con
 * l'id; `subagent_wait` attende i report finali. Ogni sotto-agente usa gli
 * stessi tool e le stesse approvazioni dell'agente principale, mai di più.
 */

import type { LLMTool } from "@/lib/llm";

export const SUBAGENT_TOOL_NAMES = ["spawn_subagent", "subagent_wait"] as const;
export type SubagentToolName = (typeof SUBAGENT_TOOL_NAMES)[number];

export function isSubagentTool(name: string): name is SubagentToolName {
  return (SUBAGENT_TOOL_NAMES as readonly string[]).includes(name);
}

/** Gruppi di tool che un sotto-agente può ricevere (sempre un sottoinsieme di quelli attivi). */
export const SUBAGENT_TOOL_GROUPS = ["web_search", "scrape_page", "browser", "terminal", "local_folder", "github_repo", "mcp"] as const;

export const SUBAGENT_TOOL_DEFINITIONS: Record<SubagentToolName, LLMTool> = {
  spawn_subagent: {
    name: "spawn_subagent",
    description:
      "Start a sub-agent that works in parallel on a self-contained task (research, a refactor, a long check) in its own session, so your context stays small. Returns its id immediately; collect the result with subagent_wait.",
    input_schema: {
      type: "object",
      properties: {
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
      "Wait for sub-agents to finish and get their reports (status, result, open issues). timeout_seconds 0 only checks the status.",
    input_schema: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "Sub-agent ids (default: all started in this chat)." },
        timeout_seconds: { type: "integer", description: "0-900 (default 300)." },
      },
    },
  },
};

export function buildSubagentContext(enabled: boolean): string {
  if (!enabled) return "";
  return [
    "[Sotto-agenti]",
    "Per compiti lunghi e separabili (più ricerche in parallelo, un refactoring, una verifica estesa) puoi avviare sotto-agenti con spawn_subagent (al massimo 3 alla volta) e raccogliere i loro report con subagent_wait prima di rispondere all'utente.",
    "Per domande semplici o compiti brevi non usarli: costano tempo e crediti. Scrivi istruzioni complete: il sotto-agente non vede questa conversazione. L'utente vede i sotto-agenti nel pannello Sessioni e può fermarli.",
  ].join("\n");
}

/** Prompt di ruolo di una run che È un sotto-agente. */
export function buildSubagentRoleDirective(): string {
  return [
    "[Sei un sotto-agente]",
    "Un agente principale ti ha delegato il compito nel primo messaggio. Lavora in autonomia con i tool che hai; non chiedere chiarimenti all'utente a meno che sia indispensabile.",
    "Quando hai finito rispondi SOLO con un report in questo formato:",
    "## Risultato\n(l'esito in poche righe)\n## Dettagli\n(cosa hai fatto, file e fonti)\n## Problemi aperti\n(o \"nessuno\")",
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
