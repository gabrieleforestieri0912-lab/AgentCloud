/**
 * Store del terminale della sandbox (chat web): i comandi di ogni
 * conversazione, con l'output già spezzato in righe. Lo alimentano sia il
 * flusso della chat (comandi dell'AI) sia `/api/sandbox/exec` (comandi
 * scritti dall'utente). Store esterno + `useSyncExternalStore`, come
 * `subagents.ts`.
 */

import { useSyncExternalStore } from "react";

import type { SandboxEvent } from "@/lib/sandbox/runtime";

export type { SandboxEvent };

export type TerminalCommandStatus = "running" | "done" | "failed" | "killed" | "interrupted" | "background";

export type TerminalLine = { stream: "stdout" | "stderr"; text: string };

export type TerminalCommand = {
  id: string;
  command: string;
  origin: "agent" | "user";
  status: TerminalCommandStatus;
  exitCode: number | null;
  lines: TerminalLine[];
  /** Riga in corso (senza a capo finale). */
  partial: TerminalLine | null;
  /** Righe vecchie scartate oltre MAX_LINES. */
  hidden: number;
  startedAt: number;
};

export type TerminalState = Record<string, TerminalCommand[]>;

export const MAX_LINES = 2000;
/** Righe più lunghe (minificati, base64) vengono tagliate: un solo nodo enorme bloccherebbe la pagina. */
export const MAX_LINE_CHARS = 4000;

function clip(text: string): string {
  return text.length > MAX_LINE_CHARS ? `${text.slice(0, MAX_LINE_CHARS)}…` : text;
}

function appendOutput(cmd: TerminalCommand, stream: TerminalLine["stream"], data: string): TerminalCommand {
  const parts = data.replace(/\r\n/g, "\n").split("\n");
  const lines = [...cmd.lines];
  let partial = cmd.partial;
  parts.forEach((part, i) => {
    const last = i === parts.length - 1;
    const joined = partial && partial.stream === stream ? partial.text + part : part;
    // Una riga già tagliata non cresce più.
    const text = partial && partial.stream === stream && partial.text.endsWith("…") && partial.text.length > MAX_LINE_CHARS ? partial.text : clip(joined);
    if (partial && partial.stream !== stream) lines.push(partial);
    partial = null;
    if (last) {
      if (text) partial = { stream, text };
    } else {
      lines.push({ stream, text });
    }
  });
  const overflow = Math.max(0, lines.length - MAX_LINES);
  return { ...cmd, lines: overflow ? lines.slice(overflow) : lines, partial, hidden: cmd.hidden + overflow };
}

export function applySandboxEvent(state: TerminalState, conversationId: string, e: SandboxEvent, now: number = Date.now()): TerminalState {
  const list = state[conversationId] ?? [];
  const index = list.findIndex((c) => c.id === e.id);
  let next: TerminalCommand[];
  if (e.type === "sandbox_command") {
    if (index < 0) {
      next = [
        ...list,
        { id: e.id, command: e.command, origin: e.origin, status: e.status, exitCode: e.exitCode ?? null, lines: [], partial: null, hidden: 0, startedAt: now },
      ];
    } else {
      const cmd = list[index];
      const finished = e.status !== "running" && e.status !== "background";
      const lines = finished && cmd.partial ? [...cmd.lines, cmd.partial] : cmd.lines;
      next = list.map((c, i) =>
        i === index ? { ...c, status: e.status, exitCode: e.exitCode ?? c.exitCode, lines, partial: finished ? null : c.partial } : c,
      );
    }
  } else {
    if (index < 0) return state;
    next = list.map((c, i) => (i === index ? appendOutput(c, e.stream, e.data) : c));
  }
  return { ...state, [conversationId]: next };
}

// ── Store ────────────────────────────────────────────────────────────────────

let state: TerminalState = {};
const listeners = new Set<() => void>();

function publish(next: TerminalState): void {
  state = next;
  for (const l of listeners) l();
}

// Molti piccoli pezzi di output al secondo: lo stato si aggiorna subito, ma
// i componenti vengono avvisati al massimo una volta per fotogramma.
let pending: TerminalState | null = null;
let frame = 0;

/**
 * Chi controlla i comandi rimasti "in background" (lo registra
 * sandbox-client): senza, un server spento o un comando finito resterebbe
 * segnato come acceso per sempre.
 */
let backgroundWatcher: ((conversationId: string) => void) | null = null;

export function setBackgroundWatcher(fn: (conversationId: string) => void): void {
  backgroundWatcher = fn;
}

/** Comandi ancora segnati "in background" in una conversazione. */
export function backgroundCommands(conversationId: string): TerminalCommand[] {
  return ((pending ?? state)[conversationId] ?? []).filter((c) => c.status === "background");
}

/**
 * Comando scritto nel Terminale: una `&` finale (come in bash) lo lancia in
 * background, per server e processi che restano accesi oltre i 2 minuti.
 */
export function parseUserCommand(raw: string): { command: string; background: boolean } {
  const trimmed = raw.trim();
  const match = /^([\s\S]*[^&])\s*&$/.exec(trimmed);
  if (match && match[1].trim()) return { command: match[1].trim(), background: true };
  return { command: trimmed, background: false };
}

export function pushSandboxEvent(conversationId: string, e: SandboxEvent): void {
  pending = applySandboxEvent(pending ?? state, conversationId, e);
  if (e.type === "sandbox_command" && e.status === "background") backgroundWatcher?.(conversationId);
  if (typeof requestAnimationFrame !== "function") {
    publish(pending);
    pending = null;
    return;
  }
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    if (pending) publish(pending);
    pending = null;
  });
}

export function clearSandboxCommands(conversationId: string): void {
  if (pending) {
    state = pending;
    pending = null;
  }
  if (!state[conversationId]) return;
  const next = { ...state };
  delete next[conversationId];
  publish(next);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const EMPTY: TerminalCommand[] = [];

export function useSandboxCommands(conversationId: string | null): TerminalCommand[] {
  return useSyncExternalStore(
    subscribe,
    () => (conversationId ? (state[conversationId] ?? EMPTY) : EMPTY),
    () => EMPTY,
  );
}

/** Evento SSE della chat che appartiene al terminale? */
export function isSandboxEvent(value: unknown): value is SandboxEvent {
  if (!value || typeof value !== "object") return false;
  const v = value as { type?: unknown; id?: unknown };
  return (v.type === "sandbox_command" || v.type === "sandbox_output") && typeof v.id === "string";
}
