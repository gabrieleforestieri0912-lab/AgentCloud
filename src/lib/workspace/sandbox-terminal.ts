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

function appendOutput(cmd: TerminalCommand, stream: TerminalLine["stream"], data: string): TerminalCommand {
  const parts = data.replace(/\r\n/g, "\n").split("\n");
  const lines = [...cmd.lines];
  let partial = cmd.partial;
  parts.forEach((part, i) => {
    const last = i === parts.length - 1;
    const text = partial && partial.stream === stream ? partial.text + part : part;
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

export function pushSandboxEvent(conversationId: string, e: SandboxEvent): void {
  publish(applySandboxEvent(state, conversationId, e));
}

export function clearSandboxCommands(conversationId: string): void {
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
