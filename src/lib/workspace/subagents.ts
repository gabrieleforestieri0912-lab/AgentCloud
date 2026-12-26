/**
 * Orchestratore dei subagenti, nella pagina della chat.
 *
 * `spawn_subagent` avvia una run separata della stessa route dell'agente
 * principale (`/api/chat` o `/api/agent/run`, con `subagent: true`): una
 * copia dello stesso agente, con la propria cronologia, che lavora in
 * background. Risponde subito con l'id; `subagent_wait` attende i report,
 * che tornano all'agente principale come risultato dello strumento.
 *
 * Ogni subagente esegue gli strumenti del client con gli stessi ponti e le
 * stesse approvazioni dell'agente principale (browser, terminale, cartella).
 * Le azioni che chiedono conferma mettono il subagente "in attesa" finché
 * l'utente non decide nel pannello. Passi e crediti li limita il server; qui
 * si limita quanti subagenti lavorano insieme e quanti per messaggio.
 *
 * Stato: per conversazione, in memoria e in `localStorage`. Ricaricando la
 * pagina le run in corso si perdono (sono richieste del browser): chi stava
 * lavorando risulta "interrotto", chi aveva finito conserva il risultato.
 */

import { useMemo, useSyncExternalStore } from "react";
import { recordArtifact } from "./artifacts";
import { parseDataLine } from "@/components/chat/side-chat";
import {
  SUBAGENT_MAX_PER_TURN,
  SUBAGENT_MAX_RUNNING,
  type SubagentLimit,
} from "@/lib/agents/subagent-limits";
import {
  MAX_CLIENT_TOOL_ROUNDS,
  parseClientToolEvent,
  runClientTools,
  type ClientToolContext,
  type ClientToolRequest,
} from "@/lib/local-folders";

export type SubagentStatus =
  | "running"
  | "waiting_approval"
  | "completed"
  | "failed"
  | "stopped"
  /** La pagina è stata ricaricata mentre lavorava. */
  | "interrupted";

/** Perché un subagente non ha finito: la UI lo spiega nella lingua dell'utente. */
export type SubagentErrorCode = "denied" | "approval_expired" | "no_report" | "failed";

/** `at`/`ms`: inizio e durata di uno strumento (assenti nei salvataggi vecchi). */
export type SubagentEntry = { kind: "user" | "assistant" | "tool"; text: string; at?: number; ms?: number };
export type Subagent = {
  id: string;
  /** Numero progressivo nella conversazione ("Subagente 2"). */
  number: number;
  conversationId: string;
  /** Messaggio dell'utente per cui è stato avviato. */
  turnId: string;
  /** Agente del catalogo di cui è una copia; `null` = assistente generico. */
  agentName: string | null;
  title: string;
  /** Il compito ricevuto dall'agente principale. */
  task: string;
  status: SubagentStatus;
  startedAt: number;
  endedAt: number | null;
  tokens: number;
  /** Giri di strumenti fatti. */
  steps: number;
  /** Limite di passi o crediti raggiunto: ha chiuso con quello che aveva. */
  limitHit: SubagentLimit | null;
  /** Anteprima dell'attività in corso. */
  activity: string;
  log: SubagentEntry[];
  report: string | null;
  error: string | null;
  errorCode: SubagentErrorCode | null;
  /** Azione che aspetta la conferma dell'utente. */
  approval: { toolName: string; toolInput: unknown; expiresAt: number } | null;
  /** Letto dal salvataggio dopo una ricarica: non può più ricevere messaggi. */
  restored: boolean;
};

/** Quello che la chat principale presta ai subagenti. */
export type SubagentEnv = {
  url: string;
  /** Corpo della richiesta principale (agente, flag, cartella, modello…), senza messaggi. */
  baseBody: Record<string, unknown>;
  tools: Omit<ClientToolContext, "agent" | "shouldStop" | "subagents">;
  conversationId: string;
  turnId: string;
  agentName?: string | null;
  /** Chat Ghost: niente salvataggio nel browser. */
  ephemeral?: boolean;
  /** Lo Stop della chat principale interrompe l'attesa dei report. */
  mainStopped?: () => boolean;
};

export const SUBAGENTS_STORAGE_KEY = "agentcloud_subagents_v1";
/** Attesa massima di un giro di `subagent_wait` (secondi): sotto la scadenza del token della pausa. */
export const WAIT_MAX_S = 240;
/** Una conferma vale 5 minuti lato server: qui scade un po' prima, così non si approva a vuoto. */
export const APPROVAL_WINDOW_MS = 5 * 60 * 1000 - 20_000;
const REPORT_MAX_CHARS = 12_000;
const MAX_PER_CONVERSATION = 30;
const MAX_STORED = 120;
const LOG_STORED = 40;
/** Route che registra il consumo solo a fine compito: una pausa mai ripresa va saldata. */
const SETTLE_URL = "/api/chat";

type Internal = {
  data: Subagent;
  env: SubagentEnv | null;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
  toolsAllowed: string[] | undefined;
  queue: string[];
  abort: AbortController;
  stopped: boolean;
  decide: ((answer: "approve" | "deny" | "expired") => void) | null;
  /** Token della pausa non ancora ripresa (porta il consumo fatto fin lì). */
  pendingToken: string | null;
  /** Token e passi dei turni precedenti (messaggi dell'utente al subagente). */
  tokenBase: number;
  stepBase: number;
};

const agents = new Map<string, Internal>();
const listeners = new Set<() => void>();
let snapshot: Subagent[] = [];
let counter = 0;
let hydrated = false;

const isActive = (s: SubagentStatus) => s === "running" || s === "waiting_approval";

// ── Salvataggio nel browser ─────────────────────────────────────────────────

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

function persist(): void {
  const store = storage();
  if (!store) return;
  const records = [...agents.values()]
    .filter((a) => !a.env?.ephemeral)
    .slice(-MAX_STORED)
    .map((a) => ({
      ...a.data,
      activity: "",
      approval: null,
      log: a.data.log.slice(-LOG_STORED).map((e) => ({ kind: e.kind, text: e.text.slice(0, 2_000) })),
      report: a.data.report ? a.data.report.slice(0, 20_000) : null,
      savedAt: Date.now(),
    }));
  try {
    if (records.length) store.setItem(SUBAGENTS_STORAGE_KEY, JSON.stringify(records));
    else store.removeItem(SUBAGENTS_STORAGE_KEY);
  } catch {
    // Spazio finito o salvataggio bloccato: lo stato resta in memoria.
  }
}

const STATUSES: SubagentStatus[] = ["running", "waiting_approval", "completed", "failed", "stopped", "interrupted"];

function restore(raw: unknown): Subagent | null {
  if (!raw || typeof raw !== "object") return null;
  const v = raw as Record<string, unknown>;
  if (typeof v.id !== "string" || typeof v.conversationId !== "string" || typeof v.title !== "string") return null;
  const status = STATUSES.includes(v.status as SubagentStatus) ? (v.status as SubagentStatus) : "interrupted";
  const startedAt = Number(v.startedAt) || Date.now();
  const wasActive = isActive(status);
  const log = Array.isArray(v.log)
    ? v.log.filter(
        (e): e is SubagentEntry =>
          !!e && typeof e === "object" && typeof (e as SubagentEntry).text === "string" && ["user", "assistant", "tool"].includes((e as SubagentEntry).kind),
      )
    : [];
  return {
    id: v.id,
    number: Number(v.number) || 1,
    conversationId: v.conversationId,
    turnId: typeof v.turnId === "string" ? v.turnId : "",
    agentName: typeof v.agentName === "string" ? v.agentName : null,
    title: v.title,
    task: typeof v.task === "string" ? v.task : "",
    // Lavorava quando la pagina è stata chiusa: la run non esiste più.
    status: wasActive ? "interrupted" : status,
    startedAt,
    endedAt: wasActive ? Number(v.savedAt) || startedAt : Number(v.endedAt) || startedAt,
    tokens: Number(v.tokens) || 0,
    steps: Number(v.steps) || 0,
    limitHit: v.limitHit === "steps" || v.limitHit === "credits" ? v.limitHit : null,
    activity: "",
    log,
    report: typeof v.report === "string" ? v.report : null,
    error: typeof v.error === "string" ? v.error : null,
    errorCode: ["denied", "approval_expired", "no_report", "failed"].includes(v.errorCode as string)
      ? (v.errorCode as SubagentErrorCode)
      : null,
    approval: null,
    restored: true,
  };
}

function hydrate(): void {
  if (hydrated) return;
  hydrated = true;
  const store = storage();
  if (!store) return;
  try {
    const parsed: unknown = JSON.parse(store.getItem(SUBAGENTS_STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return;
    for (const raw of parsed) {
      const data = restore(raw);
      if (!data || agents.has(data.id)) continue;
      agents.set(data.id, {
        data,
        env: null,
        messages: [],
        toolsAllowed: undefined,
        queue: [],
        abort: new AbortController(),
        stopped: true,
        decide: null,
        pendingToken: null,
        tokenBase: data.tokens,
        stepBase: data.steps,
      });
      // Gli id nuovi continuano dopo quelli salvati: mai due "sa3".
      const n = Number(data.id.replace(/^sa/, ""));
      if (Number.isFinite(n) && n > counter) counter = n;
    }
    snapshot = [...agents.values()].map((a) => ({ ...a.data, log: [...a.data.log] }));
    // Chi era "in corso" ora è "interrotto": si salva subito lo stato vero.
    persist();
  } catch {
    // Salvataggio illeggibile: si parte da vuoto.
  }
}

// ── Stato osservabile ───────────────────────────────────────────────────────

function publish(save = false): void {
  snapshot = [...agents.values()].map((a) => ({ ...a.data, log: [...a.data.log] }));
  if (save) persist();
  for (const l of listeners) l();
}

/** `save`: i cambi di stato si salvano; i tick di attività e token no. */
function patch(a: Internal, changes: Partial<Subagent>, save = false): void {
  Object.assign(a.data, changes);
  publish(save);
}

export function subscribeSubagents(listener: () => void): () => void {
  hydrate();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSubagents(): Subagent[] {
  hydrate();
  return snapshot;
}

const EMPTY: Subagent[] = [];
export function useSubagents(): Subagent[] {
  return useSyncExternalStore(subscribeSubagents, getSubagents, () => EMPTY);
}

/** I subagenti di una conversazione, dal più vecchio. */
export function useConversationSubagents(conversationId: string | null | undefined): Subagent[] {
  const all = useSubagents();
  return useMemo(
    () => (conversationId ? all.filter((s) => s.conversationId === conversationId) : EMPTY),
    [all, conversationId],
  );
}

export function isSubagentActive(s: Pick<Subagent, "status">): boolean {
  return isActive(s.status);
}

/** Le finestre di permesso del desktop dicono quale agente aspetta: lo si mostra. */
export function onDesktopApproval(event: { agent: string; pending: boolean }): void {
  const a = agents.get(event.agent);
  if (!a || a.stopped) return;
  if (event.pending && a.data.status === "running") patch(a, { status: "waiting_approval" });
  else if (!event.pending && a.data.status === "waiting_approval" && !a.decide) patch(a, { status: "running" });
}

// ── Una run ─────────────────────────────────────────────────────────────────

class SubagentError extends Error {
  constructor(
    message: string,
    readonly code: SubagentErrorCode,
  ) {
    super(message);
  }
}

type Turn =
  | { kind: "done"; text: string }
  | { kind: "client"; text: string; request: ClientToolRequest }
  | { kind: "confirm"; text: string; token: string; toolName: string; toolInput: unknown };

function toolLine(name: string, input: unknown): string {
  let args = "";
  try {
    args = input && typeof input === "object" ? JSON.stringify(input) : "";
  } catch {
    args = "";
  }
  return args && args !== "{}" ? `${name} ${args.slice(0, 600)}` : name;
}

async function requestTurn(a: Internal, env: SubagentEnv, body: Record<string, unknown>): Promise<Turn> {
  // La pausa viene ripresa: da qui il consumo lo conta questa richiesta.
  a.pendingToken = null;
  const res = await fetch(env.url, {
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
      } else if (event.type === "tool_start" && typeof event.toolName === "string") {
        // Strumenti eseguiti dal server (ricerca web, lettura pagine…).
        a.data.log.push({ kind: "tool", text: toolLine(event.toolName, event.toolInput), at: Date.now() });
        patch(a, { activity: event.toolName });
      } else if (event.type === "tool_done") {
        closeToolEntries(a.data.log);
      } else if (event.type === "subagent_meter") {
        // Totali del compito contati dal server, anche attraverso le pause.
        patch(a, {
          tokens: a.tokenBase + (Number(event.input) || 0) + (Number(event.output) || 0),
          steps: a.stepBase + (Number(event.steps) || 0),
          limitHit: event.limit === "steps" || event.limit === "credits" ? event.limit : a.data.limitHit,
        });
      } else if (event.type === "client_tool") {
        client = parseClientToolEvent(event);
      } else if (event.type === "tool_confirm" && typeof event.token === "string") {
        confirm = { token: event.token, toolName: String(event.toolName ?? ""), toolInput: event.toolInput };
      } else if (event.type === "error") {
        throw new SubagentError(
          typeof event.message === "string" ? event.message : "stream error",
          event.code === "approval_invalid" ? "approval_expired" : "failed",
        );
      }
    }
  }
  if (client) return { kind: "client", text, request: client };
  if (confirm) return { kind: "confirm", text, ...confirm };
  return { kind: "done", text };
}

/** Segna la durata degli strumenti ancora aperti nella cronologia. */
function closeToolEntries(log: SubagentEntry[]): void {
  for (const entry of log) {
    if (entry.at !== undefined && entry.ms === undefined) entry.ms = Date.now() - entry.at;
  }
}

/** Un turno completo del subagente: richieste, strumenti del client, conferme. */
async function runTurn(a: Internal, env: SubagentEnv): Promise<void> {
  const base: Record<string, unknown> = {
    ...env.baseBody,
    messages: a.messages,
    subagent: true,
    ...(a.toolsAllowed ? { toolsAllowed: a.toolsAllowed } : {}),
  };
  // Un subagente non ne crea altri e non fa domande all'utente.
  delete base.subagents;
  delete base.sessions;
  delete base.autofixBranch;
  delete base.askUser;
  delete base.plan;
  delete base.runId;
  let body: Record<string, unknown> = base;
  let rounds = 0;
  for (;;) {
    const turn = await requestTurn(a, env, body);
    if (a.stopped) return;

    if (turn.kind === "done") {
      const text = turn.text.trim();
      if (!text) throw new SubagentError("The sub-agent ended without a report.", "no_report");
      a.messages.push({ role: "assistant", content: text });
      a.data.log.push({ kind: "assistant", text });
      patch(a, { report: text, activity: "" });
      recordArtifact({ key: `report:${a.data.id}`, kind: "report", title: a.data.title, content: text, agent: a.data.id });
      return;
    }

    if (turn.text.trim()) a.data.log.push({ kind: "assistant", text: turn.text.trim() });

    if (turn.kind === "confirm") {
      a.pendingToken = turn.token;
      a.data.log.push({ kind: "tool", text: toolLine(turn.toolName, turn.toolInput) });
      patch(
        a,
        {
          status: "waiting_approval",
          activity: "",
          approval: { toolName: turn.toolName, toolInput: turn.toolInput, expiresAt: Date.now() + APPROVAL_WINDOW_MS },
        },
        true,
      );
      const answer = await new Promise<"approve" | "deny" | "expired">((resolve) => {
        const timer = setTimeout(() => resolve("expired"), APPROVAL_WINDOW_MS);
        a.decide = (value) => {
          clearTimeout(timer);
          resolve(value);
        };
      });
      a.decide = null;
      if (a.stopped) return;
      patch(a, { approval: null, status: "running" }, true);
      if (answer === "expired") throw new SubagentError(`The approval of ${turn.toolName} expired.`, "approval_expired");
      if (answer === "deny") throw new SubagentError(`The user denied ${turn.toolName}.`, "denied");
      body = { ...base, approval: { token: turn.token } };
      continue;
    }

    if (++rounds > MAX_CLIENT_TOOL_ROUNDS) throw new SubagentError("Too many tool steps in one turn.", "failed");
    a.pendingToken = turn.request.token;
    for (const use of turn.request.uses) {
      a.data.log.push({ kind: "tool", text: toolLine(use.name, use.input), at: Date.now() });
    }
    patch(a, { activity: turn.request.uses.map((u) => u.name).join(", ") });
    const results = await runClientTools(turn.request.uses, {
      ...env.tools,
      agent: a.data.id,
      shouldStop: () => a.stopped,
    });
    closeToolEntries(a.data.log);
    if (a.stopped) return;
    body = { ...base, approval: { token: turn.request.token }, clientToolResults: results };
  }
}

/**
 * Subagente chiuso durante una pausa mai ripresa: il consumo fatto prima
 * della pausa sta nel token firmato e va registrato (la chat generica lo
 * registra solo a fine compito). Senza attesa: non blocca la chiusura.
 */
function settle(a: Internal): void {
  const token = a.pendingToken;
  a.pendingToken = null;
  if (!token || !a.env || a.env.url !== SETTLE_URL) return;
  void fetch(a.env.url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [],
      subagent: true,
      settle: true,
      approval: { token },
      ...(a.env.ephemeral ? { ephemeral: true } : {}),
    }),
    keepalive: true,
  }).catch(() => undefined);
}

async function loop(a: Internal): Promise<void> {
  const env = a.env;
  if (!env) return;
  try {
    while (!a.stopped) {
      await runTurn(a, env);
      // Un altro turno (messaggio dell'utente) riparte da un conteggio nuovo.
      a.tokenBase = a.data.tokens;
      a.stepBase = a.data.steps;
      const next = a.queue.shift();
      if (next === undefined || a.stopped) break;
      a.messages.push({ role: "user", content: next });
    }
    if (!a.stopped) patch(a, { status: "completed", endedAt: Date.now(), activity: "" }, true);
  } catch (error) {
    if (a.stopped) return;
    const message = error instanceof Error ? error.message : "failed";
    const code: SubagentErrorCode = error instanceof SubagentError ? error.code : "failed";
    settle(a);
    a.data.log.push({ kind: "assistant", text: `Error: ${message}` });
    patch(
      a,
      {
        // Negata dall'utente: è una sua scelta, non un errore del subagente.
        status: code === "denied" ? "stopped" : "failed",
        error: message,
        errorCode: code,
        endedAt: Date.now(),
        activity: "",
        approval: null,
      },
      true,
    );
  }
}

// ── Strumenti dell'agente principale ────────────────────────────────────────

function ofConversation(conversationId: string): Internal[] {
  return [...agents.values()].filter((a) => a.data.conversationId === conversationId);
}

/** Tiene le schede di una conversazione entro un tetto, togliendo le più vecchie già finite. */
function trimConversation(conversationId: string): void {
  const own = ofConversation(conversationId);
  let extra = own.length - MAX_PER_CONVERSATION;
  for (const a of own) {
    if (extra <= 0) break;
    if (isActive(a.data.status)) continue;
    agents.delete(a.data.id);
    extra--;
  }
}

export function spawnSubagent(input: Record<string, unknown>, env: SubagentEnv): string {
  hydrate();
  const task = typeof input.task_prompt === "string" ? input.task_prompt.trim() : "";
  if (!task) return "Error: task_prompt is required.";
  const own = ofConversation(env.conversationId);
  const running = own.filter((a) => isActive(a.data.status)).length;
  if (running >= SUBAGENT_MAX_RUNNING) {
    return `Error: ${SUBAGENT_MAX_RUNNING} sub-agents are already running. Wait for one with subagent_wait before starting another.`;
  }
  const inTurn = own.filter((a) => a.data.turnId === env.turnId).length;
  if (inTurn >= SUBAGENT_MAX_PER_TURN) {
    return `Error: limit of ${SUBAGENT_MAX_PER_TURN} sub-agents for this request reached. Use the reports you have.`;
  }

  const files = Array.isArray(input.context_files)
    ? input.context_files.filter((f): f is string => typeof f === "string").slice(0, 20)
    : [];
  const prompt = files.length ? `${task}\n\nRead these files of the linked folder first:\n${files.map((f) => `- ${f}`).join("\n")}` : task;
  const givenTitle = typeof input.title === "string" ? input.title.trim().replace(/\s+/g, " ") : "";
  const id = `sa${++counter}`;
  const a: Internal = {
    data: {
      id,
      number: own.reduce((max, o) => Math.max(max, o.data.number), 0) + 1,
      conversationId: env.conversationId,
      turnId: env.turnId,
      agentName: env.agentName ?? null,
      title: (givenTitle || task.split("\n")[0]).slice(0, 80),
      task: prompt.slice(0, 4_000),
      status: "running",
      startedAt: Date.now(),
      endedAt: null,
      tokens: 0,
      steps: 0,
      limitHit: null,
      activity: "",
      log: [{ kind: "user", text: prompt }],
      report: null,
      error: null,
      errorCode: null,
      approval: null,
      restored: false,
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
    pendingToken: null,
    tokenBase: 0,
    stepBase: 0,
  };
  agents.set(id, a);
  trimConversation(env.conversationId);
  publish(true);
  void loop(a);
  return `Started sub-agent ${id} ("${a.data.title}"). It works in the background: call subagent_wait to collect its report.`;
}

function describe(s: Subagent): string {
  const seconds = Math.round(((s.endedAt ?? Date.now()) - s.startedAt) / 1000);
  const head = `## ${s.id}: ${s.title}\nStatus: ${s.status} (${seconds}s, ${s.steps} steps, ${s.tokens} tokens)`;
  if (s.status === "completed") {
    const report = s.report ?? "";
    const body = report.length > REPORT_MAX_CHARS ? `${report.slice(0, REPORT_MAX_CHARS)}\n[report truncated]` : report;
    const limit = s.limitHit
      ? `\nNote: it reached its ${s.limitHit === "steps" ? "step" : "credit"} limit, so the report may be incomplete.`
      : "";
    return `${head}${limit}\n${body}`;
  }
  if (s.status === "failed") return `${head}\nError: ${s.error ?? "unknown"}`;
  if (s.status === "stopped") {
    return s.errorCode === "denied"
      ? `${head}\nStopped: ${s.error ?? "the user denied an action"} Do not retry that action unless the user asks.`
      : `${head}\nStopped by the user.`;
  }
  if (s.status === "interrupted") return `${head}\nInterrupted: the page was reloaded while it was working. No report.`;
  if (s.status === "waiting_approval") {
    return `${head}\nWaiting for the user to approve ${s.approval?.toolName ?? "an action"} in the side panel.`;
  }
  return `${head}\nCurrent activity: ${s.activity || "working"}`;
}

export type SubagentScope = Pick<SubagentEnv, "conversationId" | "turnId" | "mainStopped">;

export async function waitSubagents(input: Record<string, unknown>, scope: SubagentScope): Promise<string> {
  hydrate();
  const own = ofConversation(scope.conversationId);
  const wanted = Array.isArray(input.ids) ? input.ids.filter((i): i is string => typeof i === "string") : [];
  const selected = wanted.length
    ? own.filter((a) => wanted.includes(a.data.id))
    : own.filter((a) => a.data.turnId === scope.turnId);
  if (!selected.length) {
    return wanted.length ? "No sub-agents found with those ids." : "No sub-agents were started for this request.";
  }
  const requested = Number(input.timeout_seconds ?? WAIT_MAX_S);
  const timeoutMs = Math.min(WAIT_MAX_S, Math.max(0, Number.isFinite(requested) ? requested : WAIT_MAX_S)) * 1000;
  const deadline = Date.now() + timeoutMs;
  const mainStopped = scope.mainStopped ?? (() => false);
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
  const reports = selected.map((a) => describe(a.data)).join("\n\n");
  const pending = selected.filter((a) => isActive(a.data.status)).length;
  return pending && timeoutMs > 0 && !mainStopped()
    ? `${reports}\n\n${pending} sub-agent(s) are still working: call subagent_wait again to collect their reports before you answer.`
    : reports;
}

/** Esecutore di `spawn_subagent` / `subagent_wait` per la chat principale. */
export function subagentExecutor(env: SubagentEnv): (name: string, input: Record<string, unknown>) => Promise<string> {
  return async (name, input) => (name === "spawn_subagent" ? spawnSubagent(input, env) : waitSubagents(input, env));
}

// ── Azioni dell'utente ──────────────────────────────────────────────────────

function halt(a: Internal): void {
  a.stopped = true;
  a.abort.abort();
  a.decide?.("deny");
  settle(a);
}

export function stopSubagent(id: string): void {
  const a = agents.get(id);
  if (!a || !isActive(a.data.status)) return;
  halt(a);
  patch(a, { status: "stopped", endedAt: Date.now(), activity: "", approval: null }, true);
}

/** Lo Stop della chat ferma anche i subagenti della conversazione. */
export function stopConversationSubagents(conversationId: string): void {
  let changed = false;
  for (const a of ofConversation(conversationId)) {
    if (!isActive(a.data.status)) continue;
    halt(a);
    Object.assign(a.data, { status: "stopped", endedAt: Date.now(), activity: "", approval: null });
    changed = true;
  }
  if (changed) publish(true);
}

/** Conversazione eliminata: i suoi subagenti si fermano e spariscono. */
export function removeConversationSubagents(conversationId: string): void {
  const own = ofConversation(conversationId);
  if (!own.length) return;
  for (const a of own) {
    if (isActive(a.data.status)) halt(a);
    agents.delete(a.data.id);
  }
  publish(true);
}

/** Cambio di account o uscita: niente resta in memoria né nel browser. */
export function clearAllSubagents(): void {
  for (const a of agents.values()) if (isActive(a.data.status)) halt(a);
  agents.clear();
  hydrated = true;
  publish(true);
}

export function decideSubagentApproval(id: string, ok: boolean): void {
  agents.get(id)?.decide?.(ok ? "approve" : "deny");
}

/** Un subagente accetta messaggi finché la sua run esiste in questa pagina. */
export function canMessageSubagent(s: Pick<Subagent, "restored">): boolean {
  return !s.restored;
}

/** Messaggio dell'utente al subagente: subito se ha finito, altrimenti alla fine del turno. */
export function messageSubagent(id: string, text: string): void {
  const a = agents.get(id);
  const content = text.trim();
  if (!a || !content || !a.env || a.data.restored) return;
  a.data.log.push({ kind: "user", text: content });
  if (isActive(a.data.status)) {
    a.queue.push(content);
    publish();
    return;
  }
  a.messages.push({ role: "user", content });
  a.stopped = false;
  a.abort = new AbortController();
  patch(a, { status: "running", endedAt: null, error: null, errorCode: null, limitHit: null }, true);
  void loop(a);
}

/** Solo per i test. `rehydrate`: rilegge il salvataggio come dopo una ricarica. */
export function resetSubagentsForTests(options: { rehydrate?: boolean } = {}): void {
  for (const a of agents.values()) {
    a.stopped = true;
    a.decide?.("deny");
  }
  agents.clear();
  counter = 0;
  snapshot = [];
  hydrated = !options.rehydrate;
  if (options.rehydrate) hydrate();
  for (const l of listeners) l();
}
