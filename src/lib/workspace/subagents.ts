/**
 * Orchestratore dei sotto-agenti, nella pagina della chat.
 *
 * `spawn_subagent` avvia una run separata di /api/chat (`subagent: true`)
 * con la propria cronologia e risponde subito con l'id; `subagent_wait`
 * attende i report. Ogni sotto-agente esegue i tool del client con gli
 * stessi ponti e le stesse approvazioni dell'agente principale (browser,
 * terminale, cartella): il desktop mostra chi chiede nelle finestre di
 * permesso. Le conferme lato server (es. scrivere su GitHub) mettono il
 * sotto-agente "in attesa" finché l'utente non decide nella scheda Sessioni.
 *
 * shortcut: lo stato vive in memoria nella pagina (si perde ricaricando),
 * basta per sessioni di lavoro; servirebbe il DB per riprenderle altrove.
 */

import { useSyncExternalStore } from "react";
import { recordArtifact } from "./artifacts";
import { parseDataLine } from "@/components/chat/side-chat";
import {
  MAX_CLIENT_TOOL_ROUNDS,
  parseClientToolEvent,
  runClientTools,
  type ClientToolContext,
  type ClientToolRequest,
} from "@/lib/local-folders";

export type SubagentStatus = "running" | "waiting_approval" | "completed" | "failed" | "stopped";
export type SubagentEntry = { kind: "user" | "assistant" | "tool"; text: string };
export type Subagent = {
  id: string;
  title: string;
  status: SubagentStatus;
  startedAt: number;
  endedAt: number | null;
  tokens: number;
  /** Anteprima dell'attività in corso. */
  activity: string;
  log: SubagentEntry[];
  report: string | null;
  error: string | null;
  /** Conferma lato server in attesa (tool che scrive): l'utente decide nella UI. */
  approval: { toolName: string; toolInput: unknown } | null;
};

/** Quello che la chat principale presta ai sotto-agenti. */
export type SubagentEnv = {
  url: string;
  /** Corpo della richiesta principale (flag, cartella, modello…), senza messaggi. */
  baseBody: Record<string, unknown>;
  tools: Omit<ClientToolContext, "agent" | "shouldStop" | "subagents">;
  /** Lo Stop della chat principale interrompe l'attesa dei report. */
  mainStopped?: () => boolean;
};

export const MAX_RUNNING = 3;
const MAX_TOTAL = 12;
const DEFAULT_WAIT_S = 300;

type Internal = {
  data: Subagent;
  env: SubagentEnv;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  toolsAllowed: string[] | undefined;
  queue: string[];
  abort: AbortController;
  stopped: boolean;
  decide: ((ok: boolean) => void) | null;
};

const agents = new Map<string, Internal>();
const listeners = new Set<() => void>();
let snapshot: Subagent[] = [];
let counter = 0;

function publish(): void {
  snapshot = [...agents.values()].map((a) => ({ ...a.data, log: [...a.data.log] }));
  for (const l of listeners) l();
}

function patch(a: Internal, changes: Partial<Subagent>): void {
  Object.assign(a.data, changes);
  publish();
}

export function subscribeSubagents(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSubagents(): Subagent[] {
  return snapshot;
}

const EMPTY: Subagent[] = [];
export function useSubagents(): Subagent[] {
  return useSyncExternalStore(subscribeSubagents, getSubagents, () => EMPTY);
}

/** Le finestre di permesso del desktop dicono quale agente aspetta: lo si mostra. */
export function onDesktopApproval(event: { agent: string; pending: boolean }): void {
  const a = agents.get(event.agent);
  if (!a || a.stopped) return;
  if (event.pending && a.data.status === "running") patch(a, { status: "waiting_approval" });
  else if (!event.pending && a.data.status === "waiting_approval" && !a.decide) patch(a, { status: "running" });
}

const isActive = (s: SubagentStatus) => s === "running" || s === "waiting_approval";

type Turn =
  | { kind: "done"; text: string; tokens: number }
  | { kind: "client"; text: string; tokens: number; request: ClientToolRequest }
  | { kind: "confirm"; text: string; tokens: number; token: string; toolName: string; toolInput: unknown };

async function requestTurn(a: Internal, body: Record<string, unknown>): Promise<Turn> {
  const res = await fetch(a.env.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: a.abort.signal,
  });
  if (!res.ok || !res.body) {
    const err = (await res.json().catch(() => null)) as { error?: string } | null;
    throw new Error(err?.error || `HTTP ${res.status}`);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let text = "";
  let tokens = 0;
  let client: ClientToolRequest | null = null;
  let confirm: { token: string; toolName: string; toolInput: unknown } | null = null;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      const event = parseDataLine(line) as Record<string, unknown> | null;
      if (!event) continue;
      if (event.type === "text" && typeof event.content === "string") {
        text += event.content;
        const last = text.trim().split("\n").pop() ?? "";
        if (last) patch(a, { activity: last.slice(0, 140) });
      } else if (event.type === "client_tool") {
        client = parseClientToolEvent(event);
      } else if (event.type === "tool_confirm" && typeof event.token === "string") {
        confirm = { token: event.token, toolName: String(event.toolName ?? ""), toolInput: event.toolInput };
      } else if (event.type === "done") {
        const u = event.usage as { input?: number; output?: number } | undefined;
        tokens += (Number(u?.input) || 0) + (Number(u?.output) || 0);
      } else if (event.type === "error") {
        throw new Error(typeof event.message === "string" ? event.message : "stream error");
      }
    }
  }
  if (client) return { kind: "client", text, tokens, request: client };
  if (confirm) return { kind: "confirm", text, tokens, ...confirm };
  return { kind: "done", text, tokens };
}

/** Un turno completo del sotto-agente: richieste, tool del client, conferme. */
async function runTurn(a: Internal): Promise<void> {
  const base = {
    ...a.env.baseBody,
    messages: a.messages,
    subagent: true,
    subagents: undefined,
    ...(a.toolsAllowed ? { toolsAllowed: a.toolsAllowed } : {}),
  };
  let body: Record<string, unknown> = base;
  let rounds = 0;
  for (;;) {
    const turn = await requestTurn(a, body);
    patch(a, { tokens: a.data.tokens + turn.tokens });
    if (a.stopped) return;

    if (turn.kind === "done") {
      const text = turn.text.trim();
      a.messages.push({ role: "assistant", content: text });
      a.data.log.push({ kind: "assistant", text });
      patch(a, { report: text, activity: "" });
      if (text) recordArtifact({ key: `report:${a.data.id}`, kind: "report", title: a.data.title, content: text, agent: a.data.id });
      return;
    }

    if (turn.text.trim()) a.data.log.push({ kind: "assistant", text: turn.text.trim() });

    if (turn.kind === "confirm") {
      a.data.log.push({ kind: "tool", text: `${turn.toolName} → waiting for approval` });
      patch(a, { status: "waiting_approval", approval: { toolName: turn.toolName, toolInput: turn.toolInput } });
      const ok = await new Promise<boolean>((resolve) => (a.decide = resolve));
      a.decide = null;
      patch(a, { approval: null, status: a.stopped ? "stopped" : "running" });
      if (a.stopped) return;
      if (!ok) throw new Error(`The user denied ${turn.toolName}.`);
      body = { ...base, approval: { token: turn.token } };
      continue;
    }

    if (++rounds > MAX_CLIENT_TOOL_ROUNDS) throw new Error("Too many tool steps in one turn.");
    for (const use of turn.request.uses) a.data.log.push({ kind: "tool", text: `${use.name} ${JSON.stringify(use.input)}` });
    patch(a, { activity: turn.request.uses.map((u) => u.name).join(", ") });
    const results = await runClientTools(turn.request.uses, {
      ...a.env.tools,
      agent: a.data.id,
      shouldStop: () => a.stopped,
    });
    if (a.stopped) return;
    body = { ...base, approval: { token: turn.request.token }, clientToolResults: results };
  }
}

async function loop(a: Internal): Promise<void> {
  try {
    while (!a.stopped) {
      await runTurn(a);
      const next = a.queue.shift();
      if (next === undefined || a.stopped) break;
      a.messages.push({ role: "user", content: next });
    }
    if (!a.stopped) patch(a, { status: "completed", endedAt: Date.now() });
  } catch (error) {
    if (a.stopped) return;
    const message = error instanceof Error ? error.message : "failed";
    a.data.log.push({ kind: "assistant", text: `Error: ${message}` });
    patch(a, { status: "failed", error: message, endedAt: Date.now(), activity: "" });
  }
}

export function spawnSubagent(input: Record<string, unknown>, env: SubagentEnv): string {
  const task = typeof input.task_prompt === "string" ? input.task_prompt.trim() : "";
  if (!task) return "Error: task_prompt is required.";
  const running = [...agents.values()].filter((a) => isActive(a.data.status)).length;
  if (running >= MAX_RUNNING) return `Error: ${MAX_RUNNING} sub-agents are already running. Wait for one with subagent_wait.`;
  if (agents.size >= MAX_TOTAL) return `Error: limit of ${MAX_TOTAL} sub-agents in this chat reached.`;

  const files = Array.isArray(input.context_files)
    ? input.context_files.filter((f): f is string => typeof f === "string").slice(0, 20)
    : [];
  const prompt = files.length ? `${task}\n\nRead these files of the linked folder first:\n${files.map((f) => `- ${f}`).join("\n")}` : task;
  const id = `sa${++counter}`;
  const a: Internal = {
    data: {
      id,
      title: task.split("\n")[0].slice(0, 80),
      status: "running",
      startedAt: Date.now(),
      endedAt: null,
      tokens: 0,
      activity: "",
      log: [{ kind: "user", text: prompt }],
      report: null,
      error: null,
      approval: null,
    },
    env,
    messages: [{ role: "user", content: prompt }],
    toolsAllowed: Array.isArray(input.tools_allowed)
      ? input.tools_allowed.filter((t): t is string => typeof t === "string")
      : undefined,
    queue: [],
    abort: new AbortController(),
    stopped: false,
    decide: null,
  };
  agents.set(id, a);
  publish();
  void loop(a);
  return `Started sub-agent ${id} ("${a.data.title}"). It works in parallel: call subagent_wait to collect its report.`;
}

function describe(s: Subagent): string {
  const seconds = Math.round(((s.endedAt ?? Date.now()) - s.startedAt) / 1000);
  const head = `## ${s.id}: ${s.title}\nStatus: ${s.status} (${seconds}s, ${s.tokens} tokens)`;
  if (s.status === "completed") return `${head}\n${s.report ?? ""}`;
  if (s.status === "failed") return `${head}\nError: ${s.error ?? "unknown"}`;
  if (s.status === "stopped") return `${head}\nStopped by the user.`;
  return `${head}\nCurrent activity: ${s.activity || "working"}`;
}

export async function waitSubagents(input: Record<string, unknown>, mainStopped: () => boolean = () => false): Promise<string> {
  const wanted = Array.isArray(input.ids) ? input.ids.filter((i): i is string => typeof i === "string") : [];
  const selected = wanted.length ? wanted.map((id) => agents.get(id)).filter((a): a is Internal => !!a) : [...agents.values()];
  if (!selected.length) return "No sub-agents found with those ids.";
  const timeoutMs = Math.min(900, Math.max(0, Number(input.timeout_seconds ?? DEFAULT_WAIT_S) || 0)) * 1000;
  const deadline = Date.now() + timeoutMs;
  while (selected.some((a) => isActive(a.data.status)) && Date.now() < deadline && !mainStopped()) {
    await new Promise<void>((resolve) => {
      const timer = setTimeout(done, Math.min(1000, Math.max(0, deadline - Date.now())));
      const off = subscribeSubagents(done);
      function done() {
        clearTimeout(timer);
        off();
        resolve();
      }
    });
  }
  return selected.map((a) => describe(a.data)).join("\n\n");
}

/** Esecutore di `spawn_subagent` / `subagent_wait` per la chat principale. */
export function subagentExecutor(env: SubagentEnv): (name: string, input: Record<string, unknown>) => Promise<string> {
  return async (name, input) =>
    name === "spawn_subagent" ? spawnSubagent(input, env) : waitSubagents(input, env.mainStopped);
}

export function stopSubagent(id: string): void {
  const a = agents.get(id);
  if (!a || !isActive(a.data.status)) return;
  a.stopped = true;
  a.abort.abort();
  a.decide?.(false);
  patch(a, { status: "stopped", endedAt: Date.now(), activity: "", approval: null });
}

export function decideSubagentApproval(id: string, ok: boolean): void {
  agents.get(id)?.decide?.(ok);
}

/** Messaggio dell'utente al sotto-agente: subito se ha finito, altrimenti alla fine del turno. */
export function messageSubagent(id: string, text: string): void {
  const a = agents.get(id);
  const content = text.trim();
  if (!a || !content) return;
  a.data.log.push({ kind: "user", text: content });
  if (isActive(a.data.status)) {
    a.queue.push(content);
    publish();
    return;
  }
  a.messages.push({ role: "user", content });
  a.stopped = false;
  a.abort = new AbortController();
  patch(a, { status: "running", endedAt: null, error: null });
  void loop(a);
}

/** Solo per i test. */
export function resetSubagentsForTests(): void {
  agents.clear();
  counter = 0;
  publish();
}
