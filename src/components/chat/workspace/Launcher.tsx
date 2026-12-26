"use client";

import { DiffIcon, FolderOpen, Globe, MessageSquareQuote, SquareTerminal, Workflow } from "@/components/icons";

import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { shortcutLabel, type PanelShortcut } from "./shortcuts";

export type LauncherItem = "changes" | "browser" | "files" | "terminal" | "sideChat" | "background";

const ITEMS: Array<{ id: LauncherItem; icon: typeof Globe; shortcut?: PanelShortcut }> = [
  { id: "changes", icon: DiffIcon, shortcut: "changes" },
  { id: "browser", icon: Globe, shortcut: "browser" },
  { id: "files", icon: FolderOpen, shortcut: "files" },
  { id: "terminal", icon: SquareTerminal, shortcut: "terminal" },
  { id: "sideChat", icon: MessageSquareQuote, shortcut: "sideChat" },
  { id: "background", icon: Workflow },
];

/**
 * Elenco dei pannelli, come nella scheda Code di Claude: nome, contatore
 * delle modifiche e scorciatoia. Il Browser esiste solo nell'app desktop.
 */
export default function Launcher({
  copy,
  isMac,
  layoutKey,
  added,
  browserAvailable,
  backgroundCount,
  onOpen,
}: {
  copy: ChatToolsCopy["launcher"];
  isMac: boolean;
  layoutKey?: string;
  added: number;
  browserAvailable: boolean;
  backgroundCount: number;
  onOpen: (id: LauncherItem) => void;
}) {
  return (
    <nav aria-label={copy.title} className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-6 py-10">
      <ul className="w-full max-w-[21rem]">
        {ITEMS.map(({ id, icon: Icon, shortcut }) => {
          const disabled = id === "browser" && !browserAvailable;
          return (
            <li key={id}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onOpen(id)}
                className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-start transition-colors hover:surface-tint-soft-hover focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ink-muted)] disabled:cursor-not-allowed disabled:hover:bg-transparent"
              >
                <Icon size={18} strokeWidth={1.75} className="shrink-0 text-[var(--ink)] group-disabled:text-[var(--ink-muted)] group-disabled:opacity-50" aria-hidden="true" />
                <span className="text-[15px] text-[var(--ink)] group-disabled:text-[var(--ink-muted)] group-disabled:opacity-60">{copy[id]}</span>
                {id === "changes" && added > 0 && <span className="font-mono text-[13px] tabular-nums text-emerald-400">+{added}</span>}
                {id === "background" && backgroundCount > 0 && (
                  <span className="rounded-full surface-tint-soft px-1.5 text-[11px] tabular-nums text-[var(--ink)]">{backgroundCount}</span>
                )}
                <span className="ms-auto shrink-0 text-[12px] text-[var(--ink-muted)]">
                  {disabled ? copy.desktopOnly : shortcut ? shortcutLabel(shortcut, isMac, layoutKey) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
