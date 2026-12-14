"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Bot, CornerDownLeft, Square, Wrench } from "lucide-react";

import MarkdownText from "../../MarkdownText";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import {
  decideSubagentApproval,
  messageSubagent,
  stopSubagent,
  useSubagents,
  type Subagent,
  type SubagentStatus,
} from "@/lib/workspace/subagents";
import { AgentStatusBar } from "./shared";

const STATUS_STYLE: Record<SubagentStatus, string> = {
  running: "bg-[var(--brand)]/15 text-[var(--brand)]",
  waiting_approval: "bg-amber-500/15 text-amber-600",
  completed: "bg-emerald-500/15 text-emerald-600",
  failed: "bg-red-500/15 text-red-600",
  stopped: "bg-[var(--ink)]/10 text-[var(--ink-muted)]",
};

const isActive = (s: Subagent) => s.status === "running" || s.status === "waiting_approval";

/** Sotto-agenti avviati dall'agente principale: stato, attività, cronologia e mini-chat. */
export default function SessionsView({ copy, stopLabel }: { copy: ChatToolsCopy["workspace"]; stopLabel: string }) {
  const agents = useSubagents();
  const [openId, setOpenId] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const anyActive = agents.some(isActive);

  // Il tempo trascorso scorre solo mentre qualcuno lavora.
  useEffect(() => {
    if (!anyActive) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [anyActive]);

  const statusLabel: Record<SubagentStatus, string> = {
    running: copy.running,
    waiting_approval: copy.waiting,
    completed: copy.completed,
    failed: copy.failed,
    stopped: copy.stopped,
  };
  const meta = (s: Subagent) =>
    `${Math.round(((s.endedAt ?? now) - s.startedAt) / 1000)}${copy.seconds} · ${s.tokens.toLocaleString()} ${copy.tokens}`;
  const chip = (s: Subagent) => (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLE[s.status]}`}>{statusLabel[s.status]}</span>
  );

  const open = agents.find((a) => a.id === openId);
  if (open) return <Detail agent={open} copy={copy} stopLabel={stopLabel} chip={chip(open)} meta={meta(open)} onBack={() => setOpenId(null)} />;

  const active = agents.filter(isActive);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {active.length > 0 && (
        <AgentStatusBar
          label={copy.sessionsActive.replace("{n}", String(active.length))}
          stopLabel={copy.stopAll}
          onStop={() => active.forEach((a) => stopSubagent(a.id))}
        />
      )}
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {agents.length === 0 ? (
          <p className="px-3 py-10 text-center text-sm text-[var(--ink-muted)]">{copy.sessionsEmpty}</p>
        ) : (
          <ul className="space-y-1">
            {[...agents].reverse().map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(s.id)}
                  className="flex w-full flex-col gap-1 rounded-lg px-3 py-2.5 text-start hover:surface-tint-soft-hover"
                >
                  <span className="flex w-full items-center gap-2">
                    <Bot size={14} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[var(--ink)]">{s.title}</span>
                    {chip(s)}
                  </span>
                  <span className="flex w-full items-center gap-2 ps-6 text-xs text-[var(--ink-muted)]">
                    <span className="shrink-0 tabular-nums">{s.id} · {meta(s)}</span>
                    {s.activity && <span className="min-w-0 truncate">— {s.activity}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Detail({
  agent,
  copy,
  stopLabel,
  chip,
  meta,
  onBack,
}: {
  agent: Subagent;
  copy: ChatToolsCopy["workspace"];
  stopLabel: string;
  chip: React.ReactNode;
  meta: string;
  onBack: () => void;
}) {
  const [draft, setDraft] = useState("");
  const active = isActive(agent);

  function send() {
    if (!draft.trim()) return;
    messageSubagent(agent.id, draft);
    setDraft("");
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-2 border-b border-line px-2 py-2">
        <button type="button" onClick={onBack} aria-label={copy.back} title={copy.back} className="flex h-7 w-7 items-center justify-center rounded-md hover:surface-tint-soft-hover">
          <ArrowLeft size={15} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-[var(--ink)]">{agent.title}</p>
          <p className="text-xs tabular-nums text-[var(--ink-muted)]">{agent.id} · {meta}</p>
        </div>
        {chip}
        {active && (
          <button
            type="button"
            onClick={() => stopSubagent(agent.id)}
            className="flex h-6 items-center gap-1 rounded-full bg-red-600 px-2.5 text-[11px] font-bold text-white hover:bg-red-700"
          >
            <Square size={9} fill="currentColor" aria-hidden="true" />
            {stopLabel}
          </button>
        )}
      </div>

      {agent.status === "waiting_approval" && (
        <div className="shrink-0 border-b border-line bg-amber-500/10 px-3 py-2.5 text-sm">
          {agent.approval ? (
            <>
              <p className="font-semibold text-[var(--ink)]">{copy.approvalTitle} {agent.approval.toolName}</p>
              <pre className="mt-1 max-h-24 overflow-auto whitespace-pre-wrap text-xs text-[var(--ink-muted)]">
                {JSON.stringify(agent.approval.toolInput, null, 2)}
              </pre>
              <div className="mt-2 flex gap-2">
                <button type="button" onClick={() => decideSubagentApproval(agent.id, true)} className="rounded-full bg-[var(--ink)] px-3 py-1 text-xs font-bold text-[var(--surface,white)]">
                  {copy.approve}
                </button>
                <button type="button" onClick={() => decideSubagentApproval(agent.id, false)} className="rounded-full border border-line px-3 py-1 text-xs font-bold text-[var(--ink)]">
                  {copy.deny}
                </button>
              </div>
            </>
          ) : (
            <p className="text-[var(--ink)]">{copy.approvalHint}</p>
          )}
        </div>
      )}

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 py-3 text-sm">
        {agent.log.map((entry, i) =>
          entry.kind === "tool" ? (
            <p key={i} className="flex items-start gap-1.5 font-mono text-xs text-[var(--ink-muted)]">
              <Wrench size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
              <span className="break-all">{entry.text}</span>
            </p>
          ) : entry.kind === "user" ? (
            <p key={i} className="ms-8 whitespace-pre-wrap rounded-xl surface-tint-soft px-3 py-2 text-[var(--ink)]">{entry.text}</p>
          ) : (
            <div key={i} className="text-[var(--ink)]">
              <MarkdownText text={entry.text} />
            </div>
          ),
        )}
        {active && agent.activity && <p className="animate-pulse text-xs text-[var(--ink-muted)]">{agent.activity}</p>}
      </div>

      <form
        className="flex shrink-0 items-end gap-2 border-t border-line p-2"
        onSubmit={(e) => {
          e.preventDefault();
          send();
        }}
      >
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          rows={1}
          placeholder={copy.messagePlaceholder}
          aria-label={copy.messagePlaceholder}
          className="max-h-32 min-h-9 flex-1 resize-none rounded-xl border border-line bg-transparent px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[var(--brand)]"
        />
        <button type="submit" disabled={!draft.trim()} aria-label={copy.send} title={copy.send} className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--surface,white)] disabled:opacity-40">
          <CornerDownLeft size={15} />
        </button>
      </form>
    </div>
  );
}
