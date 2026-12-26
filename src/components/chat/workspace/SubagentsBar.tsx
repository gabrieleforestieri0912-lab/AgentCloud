"use client";

import { useMemo } from "react";
import { Bot, ChevronRight } from "@/components/icons";

import type { Locale } from "@/lib/i18n/constants";
import { fillSubagentCopy, subagentsCopy } from "@/lib/i18n/subagents";
import { isSubagentActive, useConversationSubagents } from "@/lib/workspace/subagents";

/**
 * Riga sopra il campo del messaggio: dice che dei subagenti stanno lavorando
 * (o che uno aspetta un'approvazione) e apre il pannello. Su mobile è anche
 * l'unico ingresso al pannello, quindi resta finché la conversazione ha dei
 * subagenti; su schermi larghi sparisce quando hanno finito.
 */
export default function SubagentsBar({
  conversationId,
  locale,
  panelOpen,
  onOpen,
}: {
  conversationId: string | null;
  locale: Locale;
  /** Il pannello mostra già i subagenti. */
  panelOpen: boolean;
  onOpen: () => void;
}) {
  const copy = useMemo(() => subagentsCopy(locale), [locale]);
  const agents = useConversationSubagents(conversationId);
  if (agents.length === 0 || panelOpen) return null;

  const active = agents.filter(isSubagentActive);
  const waiting = active.some((a) => a.status === "waiting_approval");
  const label = waiting
    ? copy.barApproval
    : active.length > 0
      ? fillSubagentCopy(copy.barWorking, { n: active.length })
      : fillSubagentCopy(copy.barAll, { n: agents.length });

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`mb-2 flex min-h-10 w-full items-center gap-2 rounded-xl border px-3 py-2 text-start text-xs font-semibold text-[var(--ink)] transition-colors hover:surface-tint-soft-hover ${
        waiting ? "border-amber-500/40 bg-amber-500/10" : "border-line surface-raised"
      } ${active.length === 0 ? "sm:hidden" : ""}`}
    >
      {active.length > 0 && !waiting ? (
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#2e9bf7] opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#2e9bf7]" />
        </span>
      ) : (
        <Bot size={14} className={`shrink-0 ${waiting ? "text-amber-600" : "text-[var(--ink-muted)]"}`} aria-hidden="true" />
      )}
      <span className="min-w-0 flex-1" role="status">
        {label}
      </span>
      <span className="flex shrink-0 items-center gap-0.5 text-[var(--ink-muted)]">
        {copy.barOpen}
        <ChevronRight size={13} className="rtl:rotate-180" aria-hidden="true" />
      </span>
    </button>
  );
}
