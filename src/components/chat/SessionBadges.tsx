import { GitBranch, GitMerge, GitPullRequest, GitPullRequestClosed, GitPullRequestDraft } from "@/components/icons";
import { workIcon, type GithubWork } from "@/lib/chat/github-work";
import type { SessionStatus } from "@/lib/chat/sessions";
import type { SessionWorkCopy } from "@/lib/i18n/session-work";

/** Gli stessi colori che GitHub usa per lo stato di una pull request. */
const WORK = {
  branch: { Icon: GitBranch, color: "text-[var(--ink-faint)]" },
  open: { Icon: GitPullRequest, color: "text-[#2da44e]" },
  draft: { Icon: GitPullRequestDraft, color: "text-[var(--ink-muted)]" },
  merged: { Icon: GitMerge, color: "text-[#a371f7]" },
  closed: { Icon: GitPullRequestClosed, color: "text-[#e5534b]" },
};

export function WorkIcon({ work, copy, size = 14 }: { work?: GithubWork; copy: SessionWorkCopy; size?: number }) {
  const state = workIcon(work);
  if (!work || !state) return null;
  const { Icon, color } = WORK[state];
  const label = `${copy[state]}: ${work.repo}${work.number !== undefined ? ` #${work.number}` : ` ${work.branch}`}`;
  return (
    <span role="img" aria-label={label} title={label} className={`shrink-0 ${color}`}>
      <Icon size={size} aria-hidden />
    </span>
  );
}

const DOT: Record<SessionStatus, string> = {
  // L'anello rende visibile il bianco anche sul tema chiaro.
  running: "bg-white ring-1 ring-[var(--ink-faint)] motion-safe:animate-pulse",
  waiting: "bg-[#f59322]",
  done: "bg-[#2fb65d]",
};

export function StatusDot({ status, copy }: { status: SessionStatus | null; copy: SessionWorkCopy }) {
  if (!status) return null;
  return <span role="img" aria-label={copy[status]} title={copy[status]} className={`block h-2 w-2 shrink-0 rounded-full ${DOT[status]}`} />;
}
