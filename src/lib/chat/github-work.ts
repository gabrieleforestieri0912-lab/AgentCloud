/**
 * Repository e pull request su cui sta lavorando una chat: l'icona accanto al
 * titolo, la riga sopra il campo del messaggio e l'auto-correzione. Puro.
 */
import type { PullState, PullSummary } from "@/lib/integrations/github-pulls";

export type GithubWork = {
  owner: string;
  repo: string;
  branch?: string;
  /** Quando la chat ci ha lavorato l'ultima volta (epoch ms). */
  at: number;
  /** Pull request aperta o letta in questa chat. */
  number?: number;
  pull?: PullSummary;
  /** Auto-correzione accesa: cosa è già stato gestito e quante volte è partita. */
  autofix?: { runs: number; sha?: string; commentAt: number };
};

/** Oltre questo numero di correzioni automatiche decide di nuovo l'utente: ogni giro costa crediti. */
export const MAX_AUTOFIX_RUNS = 10;

/** Evento `github` della risposta: branch creato, pull request aperta, letta o commentata. */
export function applyGithubEvent(current: GithubWork | undefined, event: unknown, now: number): GithubWork | undefined {
  const e = event as { owner?: unknown; repo?: unknown; branch?: unknown; pull?: unknown; commented?: unknown };
  if (typeof e.owner !== "string" || typeof e.repo !== "string") return current;
  const same = current?.owner === e.owner && current.repo === e.repo;
  const base: GithubWork = same ? { ...current, at: now } : { owner: e.owner, repo: e.repo, at: now };
  if (typeof e.branch === "string" && e.branch) {
    base.branch = e.branch;
    // Un branch nuovo è un lavoro nuovo: la pull request di prima non c'entra più.
    if (typeof e.pull !== "number" && base.pull && base.pull.branch !== e.branch) {
      delete base.number;
      delete base.pull;
      delete base.autofix;
    }
  }
  if (typeof e.pull === "number") {
    if (base.number !== e.pull) {
      delete base.pull;
      // Il primo numero letto dopo /autofix-pr è la pull request da seguire; un altro no.
      if (base.number !== undefined) delete base.autofix;
    }
    base.number = e.pull;
  }
  // Il commento dell'agente non deve far ripartire l'auto-correzione.
  if (e.commented === true && base.autofix) base.autofix = { ...base.autofix, commentAt: now };
  return base;
}

export const isOpenPull = (work: GithubWork | undefined): boolean =>
  work?.number !== undefined && (!work.pull || work.pull.state === "open" || work.pull.state === "draft");

/** Perché l'auto-correzione deve partire adesso; elenco vuoto se non deve. */
export function autofixReasons(work: GithubWork, pull: PullSummary): ("checks" | "comments")[] {
  const fix = work.autofix;
  // Il branch di un fork non si può scrivere da qui, e un omonimo (main) non va toccato.
  if (!fix || pull.fork || fix.runs >= MAX_AUTOFIX_RUNS || (pull.state !== "open" && pull.state !== "draft")) return [];
  return [
    ...(pull.checks === "failing" && pull.sha !== fix.sha ? (["checks"] as const) : []),
    ...(pull.lastCommentAt > fix.commentAt ? (["comments"] as const) : []),
  ];
}

/** Icona accanto al titolo: la pull request se c'è, altrimenti il branch. */
export function workIcon(work: GithubWork | undefined): PullState | "branch" | null {
  if (!work) return null;
  if (work.number !== undefined) return work.pull?.state ?? "open";
  return work.branch ? "branch" : null;
}

/** Auto-correzione appena accesa: riparte da quello che c'è già sulla pull request. */
export function autofixFrom(pull: PullSummary | undefined, now: number): NonNullable<GithubWork["autofix"]> {
  return { runs: 0, commentAt: pull?.lastCommentAt || now };
}
