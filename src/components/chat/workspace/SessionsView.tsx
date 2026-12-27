"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Bot, ChevronRight, CornerDownLeft, Square, Wrench } from "@/components/icons";

import MarkdownText from "../../MarkdownText";
import { DATE_LOCALES, type Locale } from "@/lib/i18n/constants";
import { fillSubagentCopy, subagentsCopy, type SubagentsCopy } from "@/lib/i18n/subagents";
import { SUBAGENT_TOKENS_PER_CREDIT } from "@/lib/agents/subagent-limits";
import { getToolLabel } from "@/lib/agent-activity";
import { formatDuration } from "@/lib/format-duration";
import { formatTokens } from "@/lib/format-tokens";
import { chatToolsCopy } from "@/lib/i18n/chat-tools";
import { t } from "@/lib/i18n/interpolate";
import LiveSeconds from "../LiveSeconds";
import {
  canMessageSubagent,
  decideSubagentApproval,
  isSubagentActive,
  messageSubagent,
  stopConversationSubagents,
  stopSubagent,
  useConversationSubagents,
  type Subagent,
  type SubagentStatus,
} from "@/lib/workspace/subagents";

// Testo e sfondo dello stato: tinte che restano leggibili in tema chiaro e
// scuro. Niente `text-white`: nel tema chiaro una regola globale lo scurisce.
const STATUS_STYLE: Record<SubagentStatus, string> = {
  // Tinte 400: leggibili sul tema scuro, e il tema chiaro le rimappa su inchiostri scuri.
  running: "bg-brand-500/15 text-brand-400",
  waiting_approval: "bg-amber-500/15 text-amber-400",
  completed: "bg-emerald-500/15 text-emerald-400",
  failed: "bg-red-500/15 text-red-400",
  stopped: "bg-[var(--ink)]/10 text-[var(--ink-muted)]",
  interrupted: "bg-[var(--ink)]/10 text-[var(--ink-muted)]",
};

const STOP_BUTTON =
  "flex h-7 shrink-0 items-center gap-1 rounded-full bg-red-600 px-3 text-[11px] font-bold text-[#fff] hover:bg-red-700";

function statusLabel(copy: SubagentsCopy, status: SubagentStatus): string {
  const labels: Record<SubagentStatus, string> = {
    running: copy.statusRunning,
    waiting_approval: copy.statusWaiting,
    completed: copy.statusCompleted,
    failed: copy.statusFailed,
    stopped: copy.statusStopped,
    interrupted: copy.statusInterrupted,
  };
  return labels[status];
}

/** Perché non c'è un risultato (o perché può essere incompleto), nella lingua dell'utente. */
function outcomeNote(copy: SubagentsCopy, s: Subagent): string | null {
  if (s.status === "interrupted") return copy.noteInterrupted;
  if (s.errorCode === "denied") return copy.errorDenied;
  if (s.errorCode === "approval_expired") return copy.errorExpired;
  if (s.errorCode === "no_report") return copy.errorNoReport;
  if (s.status === "failed") return copy.errorFailed;
  if (s.status === "stopped") return copy.noteStopped;
  if (s.limitHit === "steps") return copy.limitSteps;
  if (s.limitHit === "credits") return copy.limitCredits;
  return null;
}

function elapsed(s: Subagent, now: number): string {
  const total = Math.max(0, Math.round(((s.endedAt ?? now) - s.startedAt) / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * L'attività è l'ultima frase del subagente oppure i nomi degli strumenti in
 * uso (`web_search`): questi si mostrano con l'etichetta della chat.
 */
const TOOL_NAME = /^(?:[a-z][a-z0-9]*(?:_[a-z0-9]+)+|mcpl?__[\w-]+)$/;
function activityText(activity: string, locale: Locale): string {
  const names = activity.split(", ");
  return names.every((n) => TOOL_NAME.test(n)) ? names.map((n) => getToolLabel(n, locale)).join(", ") : activity;
}

/** Voce "strumento" della cronologia: `nome {input}` con il nome leggibile. */
function toolEntryText(text: string, locale: Locale): string {
  const [name, ...rest] = text.split(" ");
  return TOOL_NAME.test(name) ? [getToolLabel(name, locale), ...rest].join(" ") : text;
}

/** Il report senza il titolo iniziale: la sezione si chiama già "Risultato". */
function reportBody(report: string): string {
  return report.replace(/^\s*#{1,6}\s+[^\n]*\n+/, "") || report;
}

/** Prime righe del report senza la punteggiatura del markdown. */
function preview(report: string): string {
  return reportBody(report)
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 220);
}

function StatusChip({ copy, status }: { copy: SubagentsCopy; status: SubagentStatus }) {
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLE[status]}`}>
      {statusLabel(copy, status)}
    </span>
  );
}

function ApprovalBox({ agent, copy, locale }: { agent: Subagent; copy: SubagentsCopy; locale: Locale }) {
  if (agent.status !== "waiting_approval") return null;
  return (
    <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2.5 text-sm">
      {agent.approval ? (
        <>
          <p className="break-words font-semibold text-[var(--ink)]">
            {fillSubagentCopy(copy.approvalAsk, { tool: getToolLabel(agent.approval.toolName, locale) })}
          </p>
          <pre className="mt-1 max-h-28 overflow-auto whitespace-pre-wrap break-all text-xs text-[var(--ink-muted)]">
            {JSON.stringify(agent.approval.toolInput, null, 2)}
          </pre>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">{copy.approvalNote}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => decideSubagentApproval(agent.id, true)}
              className="min-h-8 max-sm:min-h-10 rounded-full bg-[var(--ink)] px-3.5 py-1 text-xs font-bold text-[var(--surface,#fff)]"
            >
              {copy.approve}
            </button>
            <button
              type="button"
              onClick={() => decideSubagentApproval(agent.id, false)}
              className="min-h-8 max-sm:min-h-10 rounded-full border border-line px-3.5 py-1 text-xs font-bold text-[var(--ink)]"
            >
              {copy.deny}
            </button>
          </div>
        </>
      ) : (
        <p className="text-[var(--ink)]">{copy.approvalDesktop}</p>
      )}
    </div>
  );
}

/**
 * Subagenti della conversazione: chi sta lavorando, su quale compito, in che
 * stato e con quale risultato. Aprendone uno si vedono compito, risultato,
 * cronologia e si può scrivergli.
 */
export default function SessionsView({ conversationId, locale }: { conversationId: string | null; locale: Locale }) {
  const copy = useMemo(() => subagentsCopy(locale), [locale]);
  const agents = useConversationSubagents(conversationId);
  const [openId, setOpenId] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const active = agents.filter(isSubagentActive);
  const anyActive = active.length > 0;

  // Il tempo trascorso scorre solo mentre qualcuno lavora.
  useEffect(() => {
    if (!anyActive) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [anyActive]);

  const numbers = useMemo(() => new Intl.NumberFormat(DATE_LOCALES[locale], { maximumFractionDigits: 1 }), [locale]);
  const meta = (s: Subagent) =>
    [
      elapsed(s, now),
      fillSubagentCopy(copy.steps, { n: s.steps }),
      t(chatToolsCopy(locale).stats.tokens, { n: formatTokens(s.tokens) }),
      fillSubagentCopy(copy.credits, { n: numbers.format(s.tokens / SUBAGENT_TOKENS_PER_CREDIT) }),
    ].join(" · ");
  const origin = (s: Subagent) =>
    `${fillSubagentCopy(copy.name, { n: s.number })} · ${
      s.agentName ? fillSubagentCopy(copy.copyOf, { agent: s.agentName }) : copy.copyOfAssistant
    }`;

  const open = agents.find((a) => a.id === openId);
  if (open) {
    return <Detail agent={open} copy={copy} locale={locale} origin={origin(open)} meta={meta(open)} onBack={() => setOpenId(null)} />;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {anyActive && conversationId && (
        <div
          role="status"
          className="flex shrink-0 items-center gap-2 border-b border-line bg-brand-500/10 px-3 py-1.5 text-xs font-semibold text-[var(--ink)]"
        >
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2e9bf7] opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2e9bf7]" />
          </span>
          <span className="min-w-0 truncate">{fillSubagentCopy(copy.working, { n: active.length })}</span>
          <button type="button" onClick={() => stopConversationSubagents(conversationId)} className={`ms-auto ${STOP_BUTTON}`}>
            <Square size={9} fill="currentColor" aria-hidden="true" />
            {copy.stopAll}
          </button>
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {agents.length === 0 ? (
          <p className="px-4 py-10 text-center text-sm text-[var(--ink-muted)]">{copy.empty}</p>
        ) : (
          <ul className="space-y-2">
            {[...agents].reverse().map((s) => {
              const note = outcomeNote(copy, s);
              return (
                <li key={s.id} className="rounded-xl border border-line">
                  <button
                    type="button"
                    onClick={() => setOpenId(s.id)}
                    aria-label={`${s.title} — ${statusLabel(copy, s.status)}. ${copy.details}`}
                    className="flex w-full flex-col gap-1.5 rounded-xl px-3 py-2.5 text-start hover:surface-tint-soft-hover"
                  >
                    <span className="flex w-full items-start gap-2">
                      <Bot size={15} className="mt-0.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                      <span className="min-w-0 flex-1 break-words text-sm font-semibold text-[var(--ink)]">{s.title}</span>
                      <StatusChip copy={copy} status={s.status} />
                      <ChevronRight size={14} className="mt-0.5 shrink-0 text-[var(--ink-muted)] rtl:rotate-180" aria-hidden="true" />
                    </span>
                    <span className="block ps-[23px] text-xs text-[var(--ink-muted)]">{origin(s)}</span>
                    <span className="block ps-[23px] text-xs tabular-nums text-[var(--ink-muted)]">{meta(s)}</span>
                    {isSubagentActive(s) && s.activity && (
                      <span className="block truncate ps-[23px] text-xs text-[var(--ink-muted)]">{activityText(s.activity, locale)}</span>
                    )}
                    {s.status === "completed" && s.report && (
                      <span className="line-clamp-3 block ps-[23px] text-xs text-[var(--ink)]">{preview(s.report)}</span>
                    )}
                    {note && <span className="block ps-[23px] text-xs text-[var(--ink-muted)]">{note}</span>}
                  </button>
                  {s.status === "waiting_approval" && (
                    <div className="px-3 pb-3">
                      <ApprovalBox agent={s} copy={copy} locale={locale} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

function Detail({
  agent,
  copy,
  locale,
  origin,
  meta,
  onBack,
}: {
  agent: Subagent;
  copy: SubagentsCopy;
  locale: Locale;
  origin: string;
  meta: string;
  onBack: () => void;
}) {
  const [draft, setDraft] = useState("");
  const active = isSubagentActive(agent);
  const note = outcomeNote(copy, agent);
  // Cronologia: i passaggi intermedi. Il compito e il report finale hanno le loro sezioni.
  const history = agent.log.filter(
    (entry, i) => !(i === 0 && entry.kind === "user") && !(entry.kind === "assistant" && entry.text === agent.report),
  );

  function send() {
    if (!draft.trim()) return;
    messageSubagent(agent.id, draft);
    setDraft("");
  }

  const heading = "text-xs font-semibold text-[var(--ink-muted)]";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-start gap-2 border-b border-line px-2 py-2">
        <button
          type="button"
          onClick={onBack}
          aria-label={copy.back}
          title={copy.back}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--ink)] hover:surface-tint-soft-hover"
        >
          <ArrowLeft size={15} className="rtl:rotate-180" />
        </button>
        <div className="min-w-0 flex-1">
          <p className="break-words text-sm font-semibold text-[var(--ink)]">{agent.title}</p>
          <p className="text-xs text-[var(--ink-muted)]">{origin}</p>
          <p className="text-xs tabular-nums text-[var(--ink-muted)]">{meta}</p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-1.5">
          <StatusChip copy={copy} status={agent.status} />
          {active && (
            <button type="button" onClick={() => stopSubagent(agent.id)} className={STOP_BUTTON}>
              <Square size={9} fill="currentColor" aria-hidden="true" />
              {copy.stop}
            </button>
          )}
        </div>
      </div>

      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-3 py-3 text-sm">
        <ApprovalBox agent={agent} copy={copy} locale={locale} />

        <section>
          <h3 className={heading}>{copy.task}</h3>
          <p className="mt-1 max-h-40 overflow-y-auto whitespace-pre-wrap break-words rounded-xl surface-tint-soft px-3 py-2 text-[var(--ink)]">
            {agent.task}
          </p>
        </section>

        <section aria-live="polite">
          <h3 className={heading}>{copy.result}</h3>
          {note && <p className="mt-1 text-xs text-[var(--ink-muted)]">{note}</p>}
          {agent.report ? (
            <div className="mt-1 break-words text-[var(--ink)]">
              <MarkdownText text={reportBody(agent.report)} />
            </div>
          ) : (
            active && <p className="mt-1 text-xs text-[var(--ink-muted)]">{copy.resultPending}</p>
          )}
        </section>

        {(history.length > 0 || (active && agent.activity)) && (
          <section>
            <h3 className={heading}>{copy.history}</h3>
            <div className="mt-1 space-y-2">
              {history.map((entry, i) =>
                entry.kind === "tool" ? (
                  <p key={i} className="flex items-start gap-1.5 font-mono text-xs text-[var(--ink-muted)]">
                    <Wrench size={12} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 flex-1 break-all">{toolEntryText(entry.text, locale)}</span>
                    {entry.ms !== undefined ? (
                      <span className="shrink-0 tabular-nums">{formatDuration(entry.ms)}</span>
                    ) : (
                      active && entry.at !== undefined && <LiveSeconds since={entry.at} />
                    )}
                  </p>
                ) : entry.kind === "user" ? (
                  <p key={i} className="ms-8 whitespace-pre-wrap break-words rounded-xl surface-tint-soft px-3 py-2 text-[var(--ink)]">
                    {entry.text}
                  </p>
                ) : (
                  <div key={i} className="break-words text-[var(--ink)]">
                    <MarkdownText text={entry.text} />
                  </div>
                ),
              )}
              {active && agent.activity && (
                <p className="animate-pulse text-xs text-[var(--ink-muted)] motion-reduce:animate-none">{activityText(agent.activity, locale)}</p>
              )}
            </div>
          </section>
        )}
      </div>

      {canMessageSubagent(agent) && (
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
            className="max-h-32 min-h-9 flex-1 resize-none rounded-xl border border-line bg-transparent px-3 py-2 text-sm text-[var(--ink)] outline-none focus:border-[#2e9bf7]"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label={copy.send}
            title={copy.send}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--surface,#fff)] disabled:opacity-40"
          >
            <CornerDownLeft size={15} className="rtl:-scale-x-100" />
          </button>
        </form>
      )}
    </div>
  );
}
