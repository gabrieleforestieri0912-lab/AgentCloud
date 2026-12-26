"use client";

import { Square, SquareTerminal } from "@/components/icons";

import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import type { Locale } from "@/lib/i18n/constants";
import { subagentsCopy } from "@/lib/i18n/subagents";
import { sandboxClient } from "@/lib/workspace/sandbox-client";
import { useSandboxCommands, type TerminalCommand } from "@/lib/workspace/sandbox-terminal";
import LiveSeconds from "../LiveSeconds";
import SessionsView from "./SessionsView";

/** Comandi della sandbox ancora vivi (in corso o in background). */
export function liveCommands(commands: TerminalCommand[]): TerminalCommand[] {
  return commands.filter((c) => c.status === "running" || c.status === "background");
}

/**
 * Attività in background: comandi della sandbox che restano accesi (server,
 * watcher) e i subagenti della conversazione.
 */
export default function BackgroundView({
  conversationId,
  chatId,
  locale,
  copy,
  onOpenTerminal,
}: {
  /** Conversazione della sandbox (solo chat web con account). */
  conversationId: string | null;
  /** Conversazione aperta: i subagenti si mostrano per conversazione. */
  chatId: string | null;
  locale: Locale;
  copy: ChatToolsCopy;
  onOpenTerminal: () => void;
}) {
  const live = liveCommands(useSandboxCommands(conversationId));
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {live.length > 0 && conversationId && (
        <section className="shrink-0 border-b border-line px-2 py-2">
          <h3 className="px-2 pb-1 text-[11px] font-semibold text-[var(--ink-muted)]">{copy.sandbox.title}</h3>
          <ul>
            {live.map((c) => (
              <li key={c.id} className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:surface-tint-soft-hover">
                <button type="button" onClick={onOpenTerminal} className="flex min-w-0 flex-1 items-center gap-2.5 text-start">
                  <SquareTerminal size={14} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                  <code className="min-w-0 flex-1 truncate font-mono text-[12px] text-[var(--ink)]">{c.command}</code>
                  <span className="shrink-0 text-[11px] text-[var(--ink-muted)]">
                    {c.status === "background" ? copy.sandbox.background : copy.sandbox.running} · <LiveSeconds since={c.startedAt} />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => void sandboxClient.kill(conversationId, c.id).catch(() => {})}
                  className="flex h-6 shrink-0 items-center gap-1 rounded-full bg-red-600 px-2 text-[10px] font-bold text-white hover:bg-red-700"
                >
                  <Square size={8} fill="currentColor" aria-hidden="true" />
                  {copy.sandbox.stop}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <h3 className="shrink-0 px-4 pb-1 pt-3 text-xs font-semibold text-[var(--ink-muted)]">{subagentsCopy(locale).title}</h3>
      <SessionsView conversationId={chatId} locale={locale} />
    </div>
  );
}
