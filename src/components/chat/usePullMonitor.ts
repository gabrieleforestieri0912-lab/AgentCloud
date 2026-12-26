"use client";

import { useEffect, useRef } from "react";
import { MAX_AUTOFIX_RUNS, autofixReasons, isOpenPull, type GithubWork } from "@/lib/chat/github-work";
import type { PullSummary } from "@/lib/integrations/github-pulls";
import type { LocalConversation } from "./chat-model";

const POLL_MS = 60_000;
/** Pull request controllate a ogni giro: ognuna costa più chiamate a GitHub. */
const MAX_CHECKED = 8;

export type PullMonitorOptions = {
  enabled: boolean;
  conversations: LocalConversation[];
  activeId: string | null;
  /** Quante risposte sono in corso: quando una finisce lo stato si rilegge subito. */
  running: number;
  isBusy: (convId: string) => boolean;
  onPull: (convId: string, update: (work: GithubWork) => GithubWork) => void;
  onFix: (convId: string, reasons: ("checks" | "comments")[], pull: PullSummary) => void;
  onLimit: (convId: string) => void;
};

/**
 * Tiene aggiornate le pull request delle chat e fa partire l'auto-correzione.
 * A pagina chiusa continua il server, dallo stato che ogni controllo gli lascia
 * (`src/lib/agents/background/autofix-watch.ts`).
 */
export function usePullMonitor(options: PullMonitorOptions): void {
  const { enabled, conversations, activeId, running } = options;
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });
  const checked = useRef(new Set<string>());

  // Con più schede aperte le correzioni le fa partire una sola.
  const leader = useRef(false);
  useEffect(() => {
    if (!enabled) return;
    if (!navigator.locks) {
      leader.current = true;
      return;
    }
    const controller = new AbortController();
    let release = () => {};
    void navigator.locks
      .request("agentcloud-autofix", { signal: controller.signal }, () => {
        leader.current = true;
        return new Promise<void>((resolve) => {
          release = resolve;
        });
      })
      .catch(() => {});
    return () => {
      leader.current = false;
      controller.abort();
      release();
    };
  }, [enabled]);

  const watched = conversations
    .filter((c) => !c.deleted_at && isOpenPull(c.github))
    .map((c) => `${c.id}#${c.github?.number}${c.github?.autofix ? "+" : ""}`)
    .join(" ");

  // Auto-correzioni accese; le chat Ghost non lasciano nulla sul server.
  const fixing = conversations
    .filter((c) => !c.deleted_at && !c.ephemeral && c.github?.autofix && c.github.number !== undefined)
    .map((c) => String(new URLSearchParams({ owner: c.github!.owner, repo: c.github!.repo, number: String(c.github!.number) })))
    .join(" ");
  const wasFixing = useRef<string[]>([]);
  useEffect(() => {
    if (!enabled) return;
    const now = fixing.split(" ").filter(Boolean);
    // Spenta, unita, chat eliminata: anche il server deve smettere.
    for (const target of wasFixing.current) {
      if (!now.includes(target)) void fetch(`/api/github/pulls?${target}`, { method: "DELETE", keepalive: true }).catch(() => {});
    }
    wasFixing.current = now;
  }, [enabled, fixing]);

  useEffect(() => {
    if (!enabled || !watched) return;
    let active = true;

    const checkOne = async (conv: LocalConversation) => {
      const { owner, repo, number, autofix } = conv.github as GithubWork;
      const res = await (autofix && !conv.ephemeral
        ? fetch("/api/github/pulls", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ owner, repo, number, autofix }),
          })
        : fetch(`/api/github/pulls?${new URLSearchParams({ owner, repo, number: String(number) })}`)
      ).catch(() => null);
      if (!res?.ok || !active) return;
      const { pull, watch } = (await res.json()) as { pull: PullSummary; watch?: (NonNullable<GithubWork["autofix"]> & { working: boolean }) | null };
      const now = latest.current;
      const current = now.conversations.find((c) => c.id === conv.id)?.github;
      if (!active || !current || current.number !== number) return;
      // Mentre la pagina era chiusa il server può aver già corretto: si riparte da lì.
      const work: GithubWork =
        current.autofix && watch ? { ...current, autofix: { runs: watch.runs, sha: watch.sha, commentAt: Math.max(watch.commentAt, current.autofix.commentAt) } } : current;
      const closed = pull.state === "merged" || pull.state === "closed";
      const busy = now.isBusy(conv.id) || watch?.working === true;
      const reasons = leader.current && !busy ? autofixReasons(work, pull) : [];
      const exhausted =
        !busy && work.autofix !== undefined && work.autofix.runs >= MAX_AUTOFIX_RUNS && autofixReasons({ ...work, autofix: { ...work.autofix, runs: 0 } }, pull).length > 0;
      now.onPull(conv.id, (w) => ({
        ...w,
        pull,
        branch: w.branch ?? pull.branch,
        autofix:
          closed || exhausted || pull.fork || !w.autofix || !work.autofix
            ? undefined
            : reasons.length > 0
              ? { runs: work.autofix.runs + 1, sha: pull.sha, commentAt: Math.max(pull.lastCommentAt, work.autofix.commentAt) }
              : work.autofix,
      }));
      if (exhausted) now.onLimit(conv.id);
      if (reasons.length > 0) now.onFix(conv.id, reasons, pull);
    };

    const check = () => {
      const now = latest.current;
      const visible = document.visibilityState === "visible";
      const due = now.conversations
        .filter((c) => !c.deleted_at && isOpenPull(c.github))
        .filter((c) => c.github?.autofix || (visible && (c.id === now.activeId || !c.github?.pull || !checked.current.has(c.id))))
        .toSorted((a, b) => (b.github?.at ?? 0) - (a.github?.at ?? 0))
        .slice(0, MAX_CHECKED);
      for (const conv of due) {
        checked.current.add(conv.id);
        void checkOne(conv);
      }
    };
    check();
    const timer = setInterval(check, POLL_MS);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [enabled, watched, activeId, running]);
}
