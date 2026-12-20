"use client";

/**
 * Client degli endpoint `/api/sandbox/*` per i pannelli della chat.
 */

import { useCallback, useEffect, useState } from "react";

import type { SandboxDenyReason } from "@/lib/sandbox/access";
import type { SandboxChange } from "@/lib/sandbox/git-changes";
import type { CommandCheck, SandboxEntry, SandboxState } from "@/lib/sandbox/runtime";
import {
  backgroundCommands,
  isSandboxEvent,
  parseUserCommand,
  pushSandboxEvent,
  setBackgroundWatcher,
  type SandboxEvent,
} from "./sandbox-terminal";

export type { SandboxChange, SandboxEntry, SandboxState };

export type SandboxStatus = {
  enabled: boolean;
  allowed: boolean;
  reason?: SandboxDenyReason;
  state: SandboxState;
  expiresAt: number | null;
};

export type SandboxErrorCode = "busy" | "limit" | "rate" | "failed";

const q = (conversationId: string, extra: Record<string, string> = {}) =>
  new URLSearchParams({ conversationId, ...extra }).toString();

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
  return (await res.json()) as T;
}

async function postJson(url: string, body: object, method = "POST"): Promise<void> {
  const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) throw Object.assign(new Error(`HTTP ${res.status}`), { status: res.status });
}

/** Avvisi tra pannelli: un comando è finito, lo stato va riletto. */
const changeListeners = new Set<() => void>();
export function onSandboxActivity(listener: () => void): () => void {
  changeListeners.add(listener);
  return () => changeListeners.delete(listener);
}
export function notifySandboxActivity(): void {
  for (const l of changeListeners) l();
}

// ── Comandi in background ────────────────────────────────────────────────────
// Finché una conversazione ha comandi "in background", ogni 10 secondi si
// chiede al server se sono ancora accesi; quelli finiti passano a fatto /
// fallito / fermato, e il controllo si ferma quando non ne resta nessuno.

const BACKGROUND_POLL_MS = 10_000;
const backgroundTimers = new Map<string, ReturnType<typeof setInterval>>();

async function checkBackground(conversationId: string): Promise<void> {
  const open = backgroundCommands(conversationId);
  if (open.length === 0) {
    clearInterval(backgroundTimers.get(conversationId));
    backgroundTimers.delete(conversationId);
    return;
  }
  let checks: CommandCheck[];
  try {
    ({ commands: checks } = await getJson<{ commands: CommandCheck[] }>(
      `/api/sandbox/commands?${q(conversationId, { ids: open.map((c) => c.id).join(",") })}`,
    ));
  } catch {
    return; // rete o sandbox non disponibile: si riprova al giro dopo
  }
  let changed = false;
  for (const check of checks) {
    const cmd = open.find((c) => c.id === check.id);
    if (!cmd || check.status === "background") continue;
    pushSandboxEvent(conversationId, {
      type: "sandbox_command",
      id: cmd.id,
      command: cmd.command,
      origin: cmd.origin,
      status: check.status,
      exitCode: check.exitCode,
    });
    changed = true;
  }
  if (changed) notifySandboxActivity();
}

setBackgroundWatcher((conversationId) => {
  if (typeof window === "undefined" || backgroundTimers.has(conversationId)) return;
  backgroundTimers.set(
    conversationId,
    setInterval(() => void checkBackground(conversationId), BACKGROUND_POLL_MS),
  );
});

export const sandboxClient = {
  status: (id: string) => getJson<SandboxStatus>(`/api/sandbox/status?${q(id)}`),
  changes: (id: string) => getJson<{ state: SandboxState; changes: SandboxChange[] }>(`/api/sandbox/changes?${q(id)}`),
  diff: (id: string, path: string) => getJson<{ diff: string }>(`/api/sandbox/diff?${q(id, { path })}`),
  files: (id: string, path: string) => getJson<{ entries: SandboxEntry[] }>(`/api/sandbox/files?${q(id, { path })}`),
  file: (id: string, file: string) =>
    getJson<{ content: string; truncated: boolean; binary: boolean }>(`/api/sandbox/files?${q(id, { file })}`),
  kill: (id: string, commandId: string) => postJson("/api/sandbox/kill", { conversationId: id, commandId }),
  stop: (id: string) => postJson("/api/sandbox/stop", { conversationId: id }).then(notifySandboxActivity),
  remove: (id: string) => postJson("/api/sandbox", { conversationId: id }, "DELETE"),

  /**
   * Comando scritto dall'utente: gli eventi finiscono nello store del
   * terminale. Restituisce il codice d'errore, se c'è.
   */
  async exec(id: string, raw: string, signal?: AbortSignal): Promise<SandboxErrorCode | null> {
    // `comando &` come in bash: resta acceso in background oltre i 2 minuti.
    const { command, background } = parseUserCommand(raw);
    let res: Response;
    try {
      res = await fetch("/api/sandbox/exec", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: id, command, background }),
        signal,
      });
    } catch {
      return signal?.aborted ? null : "failed";
    }
    if (res.status === 429) return "rate";
    if (!res.ok || !res.body) return "failed";
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let error: SandboxErrorCode | null = null;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const chunks = buffer.split("\n\n");
        buffer = chunks.pop() ?? "";
        for (const chunk of chunks) {
          if (!chunk.startsWith("data: ")) continue;
          let json: unknown;
          try {
            json = JSON.parse(chunk.slice(6));
          } catch {
            continue;
          }
          if (isSandboxEvent(json)) pushSandboxEvent(id, json as SandboxEvent);
          else if ((json as { type?: string }).type === "error") error = ((json as { code?: SandboxErrorCode }).code ?? "failed");
        }
      }
    } catch {
      // flusso chiuso (Stop o rete): lo stato del comando resta l'ultimo noto
    }
    notifySandboxActivity();
    return error;
  },
};

/** Stato della sandbox della conversazione, riletto dopo ogni attività. */
export function useSandboxStatus(conversationId: string | null): { status: SandboxStatus | null; refresh: () => void } {
  const [status, setStatus] = useState<SandboxStatus | null>(null);
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => onSandboxActivity(refresh), [refresh]);

  useEffect(() => {
    if (!conversationId) return;
    let alive = true;
    sandboxClient
      .status(conversationId)
      .then((s) => alive && setStatus(s))
      .catch(() => alive && setStatus({ enabled: false, allowed: false, state: "none", expiresAt: null }));
    return () => {
      alive = false;
    };
  }, [conversationId, tick]);

  return { status: conversationId ? status : null, refresh };
}
