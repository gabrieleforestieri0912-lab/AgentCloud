"use client";

import { useState } from "react";
import { ArrowLeft, Check, Globe, Mail, Pencil, Send, X } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n/interpolate";
import type { CommandCenterCopy } from "@/lib/i18n/command-center";
import type { InboxMessage, Project } from "@/lib/command-center/mock";
import { useStore } from "./store";
import { AgentAvatar, AgentName, Toggle, btn, panel, timeAgo } from "./ui";

type Filter = "all" | "approve" | "report" | "alert" | "question";

export default function InboxView({ copy, project }: { copy: CommandCenterCopy; project: Project }) {
  const { locale } = useLanguage();
  const { data, markRead } = useStore();
  const [filter, setFilter] = useState<Filter>("approve");
  const [openId, setOpenId] = useState<string | null>(null);
  const [now] = useState(() => Date.now());

  const all = data.inbox.filter((m) => m.projectId === project.id).sort((a, b) => b.at - a.at);
  const isPending = (m: InboxMessage) => !!m.draft && m.status === "pending";
  const list = all.filter((m) =>
    filter === "all" ? true : filter === "approve" ? isPending(m) : m.kind === filter,
  );
  const open = all.find((m) => m.id === openId) ?? null;
  const tabs: { id: Filter; label: string; count?: number }[] = [
    { id: "approve", label: copy.inbox.toApprove, count: all.filter(isPending).length },
    { id: "all", label: copy.inbox.all },
    { id: "report", label: copy.inbox.reports },
    { id: "alert", label: copy.inbox.alerts },
    { id: "question", label: copy.inbox.questions },
  ];

  const select = (m: InboxMessage) => {
    setOpenId(m.id);
    if (!m.read) markRead(m.id);
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div role="tablist" aria-label={copy.inbox.title} className="mb-4 flex gap-1 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            onClick={() => setFilter(tab.id)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1 text-sm transition-colors ${
              filter === tab.id ? "bg-zinc-950 text-fixed-white" : "text-zinc-600 hover:bg-zinc-200/60"
            }`}
          >
            {tab.label}
            {!!tab.count && (
              <span className={`rounded-full px-1.5 text-[11px] font-semibold tabular-nums ${filter === tab.id ? "bg-white/20" : "bg-[#fef3c7] text-[#92400e]"}`}>{tab.count}</span>
            )}
          </button>
        ))}
      </div>

      <div className={`${panel} grid min-h-[560px] grid-cols-1 overflow-hidden md:grid-cols-[340px_minmax(0,1fr)]`}>
        <ul className={`divide-y divide-zinc-100 border-zinc-200 md:border-r ${open ? "hidden md:block" : ""}`} aria-label={copy.inbox.title}>
          {list.length === 0 && (
            <li className="p-6 text-sm text-zinc-500">{filter === "approve" ? copy.inbox.emptyApprove : copy.inbox.empty}</li>
          )}
          {list.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => select(m)}
                aria-current={openId === m.id ? "true" : undefined}
                className={`flex w-full gap-3 px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500 ${
                  openId === m.id ? "bg-brand-50" : "hover:bg-zinc-50"
                }`}
              >
                <AgentAvatar slug={m.agent} size={28} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className={`truncate text-sm ${m.read ? "text-zinc-700" : "font-semibold text-zinc-950"}`}>{m.subject}</span>
                  </span>
                  <span className="mt-0.5 line-clamp-1 text-xs text-zinc-500">{m.body}</span>
                  <span className="mt-1.5 flex items-center gap-2 text-[11px] text-zinc-400">
                    {timeAgo(m.at, now, locale)}
                    {isPending(m) && <span className="rounded bg-[#fffbeb] px-1.5 py-px font-medium text-[#b45309] ring-1 ring-inset ring-[#fde68a]">{copy.state.waiting}</span>}
                    {m.status === "sent" && <span className="text-[#15803d]">{copy.inbox.sent}</span>}
                    {m.status === "applied" && <span className="text-[#15803d]">{copy.inbox.applied}</span>}
                  </span>
                </span>
                {!m.read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-500" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
        <div className={open ? "" : "hidden md:block"}>
          {open ? (
            <MessageDetail key={open.id} m={open} copy={copy} project={project} now={now} onBack={() => setOpenId(null)} />
          ) : (
            <div className="flex h-full items-center justify-center p-10 text-sm text-zinc-400">{copy.inbox.pick}</div>
          )}
        </div>
      </div>
    </div>
  );
}

function MessageDetail({
  m, copy, project, now, onBack,
}: { m: InboxMessage; copy: CommandCenterCopy; project: Project; now: number; onBack: () => void }) {
  const { locale } = useLanguage();
  const { approve, reject, saveDraft, patchAgent, notify } = useStore();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(m.draft);
  const [reply, setReply] = useState("");
  const agent = project.agents.find((a) => a.slug === m.agent);
  const pending = !!m.draft && m.status === "pending";
  const isSite = m.draft?.target === "site";

  const onApprove = () => {
    if (editing && draft) saveDraft(m.id, draft);
    setEditing(false);
    approve(m.id, isSite ? copy.inbox.appliedToast : t(copy.inbox.sentToast, { to: m.draft?.to ?? "" }));
    notify(isSite ? copy.inbox.appliedToast : t(copy.inbox.sentToast, { to: m.draft?.to ?? "" }));
  };

  return (
    <article className="flex h-full flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-zinc-100 px-5 py-4">
        <button type="button" onClick={onBack} className="-ml-1 rounded-md p-1 text-zinc-500 hover:bg-zinc-100 md:hidden" aria-label={copy.inbox.back}>
          <ArrowLeft size={16} />
        </button>
        <AgentAvatar slug={m.agent} size={32} />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">
            <AgentName slug={m.agent} locale={locale} />
          </div>
          <div className="text-xs text-zinc-500">{timeAgo(m.at, now, locale)}</div>
        </div>
        {agent && (
          <label className="flex items-center gap-2 text-xs text-zinc-600" title={copy.inbox.autopilotHint}>
            {copy.inbox.autopilot}
            <Toggle
              checked={agent.autopilot}
              label={`${copy.inbox.autopilot}: ${copy.inbox.autopilotHint}`}
              onChange={(v) => patchAgent(project.id, m.agent, { autopilot: v })}
            />
          </label>
        )}
      </header>

      <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
        <h2 className="text-lg font-semibold leading-snug tracking-tight">{m.subject}</h2>
        <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700">{m.body}</p>

        {draft && (
          <div className={`rounded-xl border ${pending ? "border-[#fde68a] bg-[#fffdf5]" : "border-zinc-200 bg-zinc-50"}`}>
            <div className="flex items-center gap-2 border-b border-inherit px-4 py-2.5 text-xs font-medium text-zinc-600">
              {isSite ? <Globe size={13} /> : <Mail size={13} />}
              {isSite ? copy.inbox.siteChange : copy.inbox.draftFor}
              {m.status === "sent" && <Status ok text={copy.inbox.sent} />}
              {m.status === "applied" && <Status ok text={copy.inbox.applied} />}
              {m.status === "rejected" && <Status text={copy.inbox.rejected} />}
            </div>
            <div className="space-y-2 px-4 py-3 text-sm">
              {draft.to && (
                <div className="flex gap-2">
                  <span className="w-16 shrink-0 text-zinc-400">{copy.inbox.to}</span>
                  <span className="text-zinc-800">{draft.to}</span>
                </div>
              )}
              {draft.subject !== undefined && (
                <div className="flex items-center gap-2">
                  <span className="w-16 shrink-0 text-zinc-400">{copy.inbox.subject}</span>
                  {editing ? (
                    <input
                      value={draft.subject}
                      onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                      className="min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-2 py-1 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                      aria-label={copy.inbox.subject}
                    />
                  ) : (
                    <span className="font-medium text-zinc-900">{draft.subject}</span>
                  )}
                </div>
              )}
              {editing ? (
                <textarea
                  value={draft.body}
                  onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                  rows={9}
                  className="mt-1 w-full rounded-md border border-zinc-300 bg-white px-3 py-2 text-sm leading-relaxed outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                  aria-label={copy.inbox.edit}
                />
              ) : (
                <div className={`mt-1 whitespace-pre-line leading-relaxed ${isSite ? "font-mono text-[13px] text-zinc-700" : "text-zinc-800"}`}>{draft.body}</div>
              )}
            </div>
            {pending && (
              <div className="flex flex-wrap items-center gap-2 border-t border-inherit px-4 py-3">
                <button type="button" className={btn.brand} onClick={onApprove}>
                  {isSite ? <Check size={14} /> : <Send size={14} />}
                  {isSite ? copy.inbox.approveApply : copy.inbox.approveSend}
                </button>
                {editing ? (
                  <>
                    <button type="button" className={btn.ghost} onClick={() => { saveDraft(m.id, draft); setEditing(false); }}>
                      {copy.inbox.saveEdit}
                    </button>
                    <button type="button" className={btn.ghost} onClick={() => { setDraft(m.draft); setEditing(false); }}>
                      {copy.inbox.cancel}
                    </button>
                  </>
                ) : (
                  <button type="button" className={btn.ghost} onClick={() => setEditing(true)}>
                    <Pencil size={13} />
                    {copy.inbox.edit}
                  </button>
                )}
                <button
                  type="button"
                  className="ml-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                  onClick={() => { reject(m.id); notify(copy.inbox.rejectedToast); }}
                >
                  <X size={14} />
                  {copy.inbox.reject}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <form
        className="flex items-end gap-2 border-t border-zinc-100 px-5 py-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (!reply.trim()) return;
          setReply("");
          notify(copy.inbox.replied);
        }}
      >
        <label className="sr-only" htmlFor={`reply-${m.id}`}>{copy.inbox.reply}</label>
        <textarea
          id={`reply-${m.id}`}
          rows={1}
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder={copy.inbox.replyPlaceholder}
          className="min-h-9 flex-1 resize-none rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm outline-none placeholder:text-zinc-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />
        <button type="submit" className={btn.primary} disabled={!reply.trim()}>
          {copy.inbox.send}
        </button>
      </form>
    </article>
  );
}

function Status({ text, ok }: { text: string; ok?: boolean }) {
  return (
    <span className={`ml-auto inline-flex items-center gap-1 ${ok ? "text-[#15803d]" : "text-zinc-500"}`}>
      {ok && <Check size={12} />}
      {text}
    </span>
  );
}
