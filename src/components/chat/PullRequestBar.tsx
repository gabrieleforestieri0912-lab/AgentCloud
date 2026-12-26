import { ExternalLink } from "@/components/icons";
import Switch from "@/components/ui/Switch";
import type { GithubWork } from "@/lib/chat/github-work";
import type { SessionWorkCopy } from "@/lib/i18n/session-work";
import { WorkIcon } from "./SessionBadges";

/** Pull request della chat, sopra il campo del messaggio: stato, test e auto-correzione. */
export default function PullRequestBar({ work, copy, onAutofix }: { work: GithubWork; copy: SessionWorkCopy; onAutofix: (on: boolean) => void }) {
  const { pull } = work;
  if (!pull) return null;
  const open = pull.state === "open" || pull.state === "draft";
  return (
    <div className="mx-auto mb-2 flex w-full max-w-3xl items-center gap-2.5 rounded-xl border border-line-hair surface-raised px-3 py-1.5 text-xs text-[var(--ink-muted)]">
      <WorkIcon work={work} copy={copy} size={16} />
      <a href={pull.url} target="_blank" rel="noreferrer" className="flex min-w-0 items-center gap-1.5 hover:text-[var(--ink)] hover:underline">
        <span className="truncate font-semibold text-[var(--ink)]">{pull.title}</span>
        <span className="shrink-0">#{pull.number}</span>
        <ExternalLink size={12} className="shrink-0" aria-hidden />
      </a>
      {open && pull.checks !== "none" && (
        <span className={`shrink-0 max-sm:hidden ${pull.checks === "failing" ? "text-[#e5534b]" : pull.checks === "passing" ? "text-[#2da44e]" : ""}`}>{copy[pull.checks]}</span>
      )}
      {open && !pull.fork && (
        <span className="ms-auto flex shrink-0 items-center gap-2" title={copy.autofixDesc}>
          {copy.autofix}
          <Switch checked={Boolean(work.autofix)} onChange={onAutofix} label={`${copy.autofix}. ${copy.autofixDesc}`} />
        </span>
      )}
    </div>
  );
}
