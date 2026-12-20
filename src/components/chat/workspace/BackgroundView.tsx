"use client";

import { Square, SquareTerminal } from "lucide-react";

import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { sandboxClient } from "@/lib/workspace/sandbox-client";
import { useSandboxCommands, type TerminalCommand } from "@/lib/workspace/sandbox-terminal";
import SessionsView from "./SessionsView";

/** Comandi della sandbox ancora vivi (in corso o in background). */
export function liveCommands(commands: TerminalCommand[]): TerminalCommand[] {
  return commands.filter((c) => c.status === "running" || c.status === "background");
}

/**
 * Attività in background: comandi della sandbox che restano accesi (server,
 * watcher) e i sotto-agenti (vista Sessioni esistente).
 */
export default function BackgroundView({
  conversationId,
  copy,
  onOpenTerminal,
}: {
  conversationId: string | null;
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
                    {c.status === "background" ? copy.sandbox.background : copy.sandbox.running}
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
      <SessionsView copy={copy.workspace} stopLabel={copy.browser.stop} />
    </div>
  );
}
