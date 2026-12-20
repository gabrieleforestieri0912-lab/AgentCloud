"use client";

/**
 * Client degli endpoint `/api/sandbox/*` per i pannelli della chat.
 */

import { useCallback, useEffect, useState } from "react";

import type { SandboxDenyReason } from "@/lib/sandbox/access";
import type { SandboxChange } from "@/lib/sandbox/git-changes";
import type { SandboxEntry, SandboxState } from "@/lib/sandbox/runtime";
import { isSandboxEvent, pushSandboxEvent, type SandboxEvent } from "./sandbox-terminal";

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
  async exec(id: string, command: string, signal?: AbortSignal): Promise<SandboxErrorCode | null> {
    let res: Response;
    try {
      res = await fetch("/api/sandbox/exec", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: id, command }),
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
