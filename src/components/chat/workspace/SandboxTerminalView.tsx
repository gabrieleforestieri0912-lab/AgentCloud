"use client";

import { memo, useCallback, useLayoutEffect, useRef, useState } from "react";
import { CornerDownLeft, Lock, Power, Square } from "@/components/icons";
import Link from "next/link";

import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { sandboxClient, useSandboxStatus, type SandboxErrorCode, type SandboxStatus } from "@/lib/workspace/sandbox-client";
import { useSandboxCommands, type TerminalCommand } from "@/lib/workspace/sandbox-terminal";

type Copy = ChatToolsCopy["sandbox"];

const STATUS_TONE: Record<TerminalCommand["status"], string> = {
  running: "text-[#7dd3fc]",
  background: "text-[#7dd3fc]",
  done: "text-[#6ee7b7]",
  failed: "text-[#fca5a5]",
  killed: "text-[#fcd34d]",
  interrupted: "text-[#fcd34d]",
};

function statusText(cmd: TerminalCommand, copy: Copy): string {
  switch (cmd.status) {
    case "running":
      return copy.running;
    case "background":
      return copy.background;
    case "done":
      return copy.done;
    case "failed":
      return cmd.exitCode !== null ? copy.exitCode.replace("{code}", String(cmd.exitCode)) : copy.failed;
    case "killed":
      return copy.killed;
    case "interrupted":
      return copy.interrupted;
  }
}

/** Stato della macchina accanto al titolo: accesa, spenta, mai creata. */
export function sandboxStateLabel(status: SandboxStatus | null, copy: Copy): string {
  if (!status) return "";
  if (status.state === "running") {
    const min = status.expiresAt ? Math.max(1, Math.round((status.expiresAt - Date.now()) / 60_000)) : null;
    return min ? `${copy.stateRunning} · ${copy.expiresIn.replace("{min}", String(min))}` : copy.stateRunning;
  }
  return status.state === "stopped" ? copy.stateStopped : copy.stateNone;
}

const CommandBlock = memo(function CommandBlock({ cmd, copy, onStop }: { cmd: TerminalCommand; copy: Copy; onStop: (id: string) => void }) {
  const live = cmd.status === "running" || cmd.status === "background";
  const lines = cmd.partial ? [...cmd.lines, cmd.partial] : cmd.lines;
  return (
    <article className="border-b border-[rgba(255,255,255,0.06)] py-2.5 last:border-b-0">
      <header className="flex items-start gap-2 px-3">
        <span
          className={`mt-px shrink-0 rounded px-1.5 py-px text-[10px] font-semibold ${
            cmd.origin === "agent" ? "bg-[rgba(56,189,248,0.15)] text-[#bae6fd]" : "bg-[rgba(255,255,255,0.1)] text-[rgba(255,255,255,0.7)]"
          }`}
        >
          {cmd.origin === "agent" ? copy.agent : copy.you}
        </span>
        <code className="min-w-0 flex-1 whitespace-pre-wrap break-all font-mono text-[12.5px] leading-5 text-[#fff]">
          <span className="select-none text-[rgba(255,255,255,0.4)]">$ </span>
          {cmd.command}
        </code>
        <span className={`mt-0.5 flex shrink-0 items-center gap-1.5 text-[11px] ${STATUS_TONE[cmd.status]}`}>
          {live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current motion-reduce:animate-none" aria-hidden="true" />}
          {statusText(cmd, copy)}
        </span>
        {live && (
          <button
            type="button"
            onClick={() => onStop(cmd.id)}
            className="flex h-5 shrink-0 items-center gap-1 rounded-full bg-red-600 px-2 text-[10px] font-bold text-[#fff] hover:bg-red-700"
          >
            <Square size={8} fill="currentColor" aria-hidden="true" />
            {copy.stop}
          </button>
        )}
      </header>
      {(lines.length > 0 || cmd.hidden > 0) && (
        <pre className="mt-1.5 overflow-x-auto px-3 font-mono text-[12px] leading-[1.55] text-[#d4d8e2]">
          {cmd.hidden > 0 && <div className="select-none text-[rgba(255,255,255,0.35)]">{copy.hiddenLines.replace("{n}", String(cmd.hidden))}</div>}
          {lines.map((line, i) => (
            <div key={i} className={line.stream === "stderr" ? "text-[#fda4af]" : undefined}>
              {line.text || " "}
            </div>
          ))}
        </pre>
      )}
    </article>
  );
});

/**
 * Terminale della sandbox (chat web): comandi dell'AI e dell'utente in
 * blocchi, con l'output che arriva in diretta. Non è un PTY: niente
 * programmi a schermo intero, una riga di comando alla volta.
 */
export default function SandboxTerminalView({
  conversationId,
  isAuthenticated,
  copy,
}: {
  conversationId: string | null;
  isAuthenticated: boolean;
  copy: Copy;
}) {
  const commands = useSandboxCommands(conversationId);
  const { status, refresh } = useSandboxStatus(isAuthenticated ? conversationId : null);
  const [draft, setDraft] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [error, setError] = useState<SandboxErrorCode | null>(null);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef(true);
  const stopCommand = useCallback(
    (id: string) => {
      if (conversationId) void sandboxClient.kill(conversationId, id).catch(() => {});
    },
    [conversationId],
  );
  // Il comando dell'utente continua anche se si cambia pannello: l'output
  // arriva comunque nello store del terminale.

  // Segue l'output solo se l'utente è già in fondo.
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && stickRef.current) el.scrollTop = el.scrollHeight;
  }, [commands]);

  if (!isAuthenticated) return <Notice icon={<Lock size={16} />} title={copy.loginRequired} />;
  // Nessuna conversazione utilizzabile (nuova chat vuota o modalità Ghost).
  if (!conversationId) return <Notice icon={<Power size={16} />} title={copy.disabled} />;
  if (status && !status.enabled) return <Notice icon={<Power size={16} />} title={copy.disabled} />;
  if (status && !status.allowed) {
    if (status.reason === "plan") {
      return (
        <Notice icon={<Lock size={16} />} title={copy.upgradeTitle} body={copy.upgradeBody}>
          <Link
            href="/plans"
            className="mt-4 inline-flex h-8 items-center rounded-full bg-[var(--ink)] px-4 text-xs font-semibold text-[var(--surface)] hover:opacity-90"
          >
            {copy.upgradeCta}
          </Link>
        </Notice>
      );
    }
    return <Notice icon={<Power size={16} />} title={copy.disabled} />;
  }

  async function submit() {
    const command = draft.trim();
    if (!command || !conversationId || sending) return;
    setHistory((h) => [...h.filter((x) => x !== command), command].slice(-50));
    setCursor(null);
    setDraft("");
    setError(null);
    setSending(true);
    stickRef.current = true;
    const code = await sandboxClient.exec(conversationId, command);
    setSending(false);
    if (code) setError(code);
    refresh();
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      void submit();
    } else if (e.key === "ArrowUp" && history.length) {
      e.preventDefault();
      const next = cursor === null ? history.length - 1 : Math.max(0, cursor - 1);
      setCursor(next);
      setDraft(history[next]);
    } else if (e.key === "ArrowDown" && cursor !== null) {
      e.preventDefault();
      const next = cursor + 1;
      if (next >= history.length) {
        setCursor(null);
        setDraft("");
      } else {
        setCursor(next);
        setDraft(history[next]);
      }
    }
  }

  const errorText = error === "busy" ? copy.busy : error === "limit" ? copy.limit : error === "rate" ? copy.rate : error ? copy.error : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#0b0b0f] text-[#fff]">
      <div className="flex h-9 shrink-0 items-center gap-2 border-b border-[rgba(255,255,255,0.06)] px-3 text-[11px] text-[rgba(255,255,255,0.55)]">
        <span className={`h-1.5 w-1.5 rounded-full ${status?.state === "running" ? "bg-[#34d399]" : "bg-[rgba(255,255,255,0.25)]"}`} aria-hidden="true" />
        <span className="truncate">{copy.linux}</span>
        <span className="ms-auto shrink-0 tabular-nums">{sandboxStateLabel(status, copy)}</span>
        {status?.state === "running" && (
          <button
            type="button"
            onClick={() => void sandboxClient.stop(conversationId).catch(() => {})}
            className="flex h-6 shrink-0 items-center gap-1 rounded-md px-1.5 text-[rgba(255,255,255,0.6)] hover:bg-[rgba(255,255,255,0.1)] hover:text-[#fff]"
          >
            <Power size={11} aria-hidden="true" />
            {copy.turnOff}
          </button>
        )}
      </div>

      <div
        ref={scrollRef}
        onScroll={(e) => {
          const el = e.currentTarget;
          stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
        }}
        className="min-h-0 flex-1 overflow-y-auto"
        role="log"
        aria-live="polite"
        aria-label={copy.title}
      >
        {commands.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-8 text-center">
            <p className="max-w-xs text-sm text-[rgba(255,255,255,0.7)]">{copy.emptyHint}</p>
            <p className="mt-2 max-w-xs text-xs text-[rgba(255,255,255,0.4)]">{copy.startHint}</p>
          </div>
        ) : (
          commands.map((cmd) => (
            <CommandBlock key={cmd.id} cmd={cmd} copy={copy} onStop={stopCommand} />
          ))
        )}
      </div>

      {errorText && (
        <p role="alert" className="shrink-0 border-t border-[rgba(255,255,255,0.06)] px-3 py-1.5 text-[11px] text-[#fcd34d]">
          {errorText}
        </p>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="flex shrink-0 items-center gap-2 border-t border-[rgba(255,255,255,0.08)] px-3 py-2"
      >
        <span className="select-none font-mono text-[13px] text-[#7dd3fc]" aria-hidden="true">
          $
        </span>
        <input
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setCursor(null);
          }}
          onKeyDown={onKeyDown}
          placeholder={copy.placeholder}
          aria-label={copy.placeholder}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent font-mono text-[13px] text-[#fff] outline-none placeholder:text-[rgba(255,255,255,0.3)]"
        />
        <button
          type="submit"
          disabled={!draft.trim() || sending}
          aria-label={copy.run}
          title={copy.run}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[rgba(255,255,255,0.6)] hover:bg-[rgba(255,255,255,0.1)] hover:text-[#fff] disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <CornerDownLeft size={14} />
        </button>
      </form>
    </div>
  );
}

function Notice({ icon, title, body, children }: { icon: React.ReactNode; title: string; body?: string; children?: React.ReactNode }) {
  return (
    <div className="flex min-h-0 flex-1 flex-col items-center justify-center px-8 text-center">
      <span className="flex h-9 w-9 items-center justify-center rounded-full surface-tint-soft text-[var(--ink-muted)]">{icon}</span>
      <p className="mt-3 max-w-xs text-sm font-semibold text-[var(--ink)]">{title}</p>
      {body && <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[var(--ink-muted)]">{body}</p>}
      {children}
    </div>
  );
}
