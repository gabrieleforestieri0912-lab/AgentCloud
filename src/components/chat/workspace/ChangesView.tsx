"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, FileCode2 } from "@/components/icons";

import type { ChatFileChange } from "@/components/ChatFileChanges";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { onSandboxActivity, sandboxClient, type SandboxChange } from "@/lib/workspace/sandbox-client";

type Copy = ChatToolsCopy["changes"];

export type SandboxChangesState = "loading" | "ready" | "stopped" | "error";

/** Modifiche della sandbox della conversazione, rilette dopo ogni comando. */
export function useSandboxChanges(conversationId: string | null, enabled: boolean) {
  const [changes, setChanges] = useState<SandboxChange[]>([]);
  const [state, setState] = useState<SandboxChangesState>("loading");
  const [tick, setTick] = useState(0);
  const reload = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => onSandboxActivity(reload), [reload]);
  useEffect(() => {
    if (!conversationId || !enabled) return;
    let alive = true;
    sandboxClient
      .changes(conversationId)
      .then((r) => {
        if (!alive) return;
        setChanges(r.changes);
        setState(r.state === "running" ? "ready" : "stopped");
      })
      .catch(() => alive && setState("error"));
    return () => {
      alive = false;
    };
  }, [conversationId, enabled, tick]);

  return { changes: conversationId && enabled ? changes : [], state: conversationId && enabled ? state : "stopped", reload } as const;
}

export function changeTotals(sandbox: SandboxChange[], chat: ChatFileChange[]): { added: number; removed: number; files: number } {
  let added = 0;
  let removed = 0;
  for (const c of sandbox) {
    added += c.added ?? 0;
    removed += c.removed ?? 0;
  }
  for (const f of chat) {
    for (const l of f.lines) {
      if (l.kind === "added") added += 1;
      else removed += 1;
    }
  }
  return { added, removed, files: sandbox.length + chat.length };
}

function Counts({ added, removed, binary, binaryLabel }: { added: number | null; removed: number | null; binary?: boolean; binaryLabel: string }) {
  if (binary) return <span className="text-[11px] text-[var(--ink-muted)]">{binaryLabel}</span>;
  return (
    <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold tabular-nums">
      {added !== null && <span className="text-emerald-400">+{added}</span>}
      {removed !== null && <span className="text-red-400">−{removed}</span>}
    </span>
  );
}

type Selected = { kind: "sandbox"; path: string } | { kind: "chat"; slug: string };

function UnifiedDiff({ text }: { text: string }) {
  const lines = text.split("\n");
  const body = lines.findIndex((l) => l.startsWith("@@"));
  return (
    <div className="min-w-max py-1 font-mono text-[11.5px] leading-5">
      {(body >= 0 ? lines.slice(body) : lines).map((line, i) => {
        const tone = line.startsWith("+")
          ? "bg-emerald-500/10 text-emerald-400"
          : line.startsWith("-")
            ? "bg-red-500/10 text-red-400"
            : line.startsWith("@@")
              ? "text-[var(--ink-muted)] opacity-70"
              : "text-[var(--ink)]";
        return (
          <pre key={i} className={`m-0 whitespace-pre px-3 ${tone}`}>
            {line || " "}
          </pre>
        );
      })}
    </div>
  );
}

/**
 * Pannello Modifiche: file cambiati nella sandbox (da git) e file creati
 * nella chat, con righe aggiunte e tolte; clic su un file per il diff.
 */
export default function ChangesView({
  conversationId,
  sandboxEnabled,
  sandboxChanges: changes,
  sandboxState: state,
  chatChanges,
  copy,
}: {
  conversationId: string | null;
  sandboxEnabled: boolean;
  sandboxChanges: SandboxChange[];
  sandboxState: SandboxChangesState;
  chatChanges: ChatFileChange[];
  copy: Copy;
}) {
  const [selected, setSelected] = useState<Selected | null>(null);
  const [diff, setDiff] = useState<{ path: string; text: string | null; error: boolean } | null>(null);
  const totals = changeTotals(changes, chatChanges);

  const selectedPath = selected?.kind === "sandbox" ? selected.path : null;
  useEffect(() => {
    if (!selectedPath || !conversationId) return;
    let alive = true;
    sandboxClient
      .diff(conversationId, selectedPath)
      .then((r) => alive && setDiff({ path: selectedPath, text: r.diff, error: false }))
      .catch(() => alive && setDiff({ path: selectedPath, text: null, error: true }));
    return () => {
      alive = false;
    };
  }, [selectedPath, conversationId]);

  const statusLabel = (s: SandboxChange["status"]) => copy[s];

  if (selected) {
    const chatFile = selected.kind === "chat" ? chatChanges.find((f) => f.slug === selected.slug) : null;
    const title = selected.kind === "sandbox" ? selected.path : (chatFile?.name ?? "");
    const sandboxDiff = selected.kind === "sandbox" && diff?.path === selected.path ? diff : null;
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex h-9 shrink-0 items-center gap-1 border-b border-line px-2">
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label={copy.back}
            title={copy.back}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
          >
            <ChevronLeft size={15} />
          </button>
          <span className="min-w-0 truncate font-mono text-xs text-[var(--ink)]">{title}</span>
        </div>
        <div className="min-h-0 flex-1 overflow-auto">
          {selected.kind === "sandbox" ? (
            sandboxDiff?.error ? (
              <p className="p-4 text-xs text-[var(--ink-muted)]">{copy.error}</p>
            ) : sandboxDiff?.text != null ? (
              sandboxDiff.text ? <UnifiedDiff text={sandboxDiff.text} /> : <p className="p-4 text-xs text-[var(--ink-muted)]">{copy.binary}</p>
            ) : (
              <p className="p-4 text-xs text-[var(--ink-muted)]">{copy.loading}</p>
            )
          ) : (
            <div className="min-w-max py-1 font-mono text-[11.5px] leading-5">
              {chatFile?.lines.map((line, i) => (
                <div
                  key={i}
                  className={`grid grid-cols-[2.75rem_minmax(0,1fr)] gap-2 px-2 ${
                    line.kind === "added" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                  }`}
                >
                  <span className="select-none text-end opacity-60">
                    {line.kind === "added" ? "+" : "−"}
                    {line.lineNumber}
                  </span>
                  <pre className="m-0 whitespace-pre">{line.text || " "}</pre>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  const empty = changes.length === 0 && chatChanges.length === 0;
  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="flex items-baseline justify-between gap-3 px-4 pb-2 pt-4">
        <h2 className="text-sm font-semibold text-[var(--ink)]">{copy.title}</h2>
        {!empty && <Counts added={totals.added} removed={totals.removed} binaryLabel={copy.binary} />}
      </div>
      {empty && (
        <p className="px-4 py-6 text-sm text-[var(--ink-muted)]">
          {sandboxEnabled && state === "stopped" ? copy.stoppedHint : copy.empty}
        </p>
      )}
      {changes.length > 0 && (
        <Group title={copy.sandbox}>
          {changes.map((c) => (
            <Row
              key={c.path}
              name={c.path}
              meta={statusLabel(c.status)}
              onOpen={() => {
                setDiff(null);
                setSelected({ kind: "sandbox", path: c.path });
              }}
            >
              <Counts added={c.added} removed={c.removed} binary={c.binary} binaryLabel={copy.binary} />
            </Row>
          ))}
        </Group>
      )}
      {chatChanges.length > 0 && (
        <Group title={copy.chatFiles}>
          {chatChanges.map((f) => {
            const added = f.lines.filter((l) => l.kind === "added").length;
            return (
              <Row key={f.slug} name={f.name} onOpen={() => setSelected({ kind: "chat", slug: f.slug })}>
                <Counts added={added} removed={f.lines.length - added} binaryLabel={copy.binary} />
              </Row>
            );
          })}
        </Group>
      )}
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="px-2 pb-3">
      <h3 className="px-2 pb-1 pt-2 text-[11px] font-semibold text-[var(--ink-muted)]">{title}</h3>
      <ul>{children}</ul>
    </section>
  );
}

function Row({ name, meta, onOpen, children }: { name: string; meta?: string; onOpen: () => void; children: React.ReactNode }) {
  const slash = name.lastIndexOf("/");
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-start hover:surface-tint-soft-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ink-muted)]"
      >
        <FileCode2 size={14} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-[13px] text-[var(--ink)]">
          {slash >= 0 && <span className="text-[var(--ink-muted)]">{name.slice(0, slash + 1)}</span>}
          {name.slice(slash + 1)}
        </span>
        {meta && <span className="shrink-0 text-[11px] text-[var(--ink-muted)]">{meta}</span>}
        {children}
      </button>
    </li>
  );
}
