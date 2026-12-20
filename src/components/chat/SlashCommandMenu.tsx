"use client";

/**
 * Menu dei comandi "/" sopra la casella della chat.
 *
 * `useSlashCommands` legge l'input, calcola le voci e intercetta i tasti
 * (frecce, Invio, Tab, Esc) solo quando il menu è aperto; il componente
 * `SlashCommandMenu` le mostra. L'esecuzione del comando è della chat
 * (`onRun`), che sa come aprire un dialogo, cambiare agente o fermare una
 * risposta.
 */

import { useMemo, useState } from "react";
import { Bot, CalendarClock, Brain, CheckSquare, Minimize2, Plug, Square } from "lucide-react";
import type { ChatToolsCopy, SlashCommandId } from "@/lib/i18n/chat-tools";
import {
  filterSlashCommands,
  readSlashInput,
  slashCommands,
  type SlashCommand,
} from "./slash-commands";

const ICONS: Record<SlashCommandId, React.ReactNode> = {
  plan: <CalendarClock size={15} />,
  agent: <Bot size={15} />,
  connect: <Plug size={15} />,
  brain: <Brain size={15} />,
  approvals: <CheckSquare size={15} />,
  compact: <Minimize2 size={15} />,
  stop: <Square size={13} />,
};

type MenuItem =
  | { kind: "command"; command: SlashCommand }
  /** Agente proposto da /agente: slug "" = assistente generale. */
  | { kind: "agent"; slug: string; name: string }
  /** Comando completo con argomento, pronto da eseguire. */
  | { kind: "run"; command: SlashCommand; arg: string };

type Options = {
  input: string;
  setInput: (value: string) => void;
  copy: ChatToolsCopy["slash"];
  agents: { slug: string; name: string }[];
  onRun: (id: SlashCommandId, arg: string) => void;
};

export function useSlashCommands({ input, setInput, copy, agents, onRun }: Options) {
  const commands = useMemo(() => slashCommands(copy), [copy]);
  const state = useMemo(() => readSlashInput(input, commands), [input, commands]);
  const [highlight, setHighlight] = useState(0);
  // Esc chiude il menu per il testo attuale; riapre appena il testo cambia.
  const [dismissedFor, setDismissedFor] = useState<string | null>(null);
  // L'evidenziazione torna in cima a ogni nuovo testo (stato derivato).
  const [highlightFor, setHighlightFor] = useState(input);
  if (highlightFor !== input) {
    setHighlightFor(input);
    setHighlight(0);
  }

  const items: MenuItem[] = useMemo(() => {
    if (state.kind === "name") {
      return filterSlashCommands(state.query, commands).map((command) => ({ kind: "command" as const, command }));
    }
    if (state.kind === "arg") {
      if (state.command.id === "agent") {
        const q = state.arg.trim().toLowerCase();
        const all = [{ slug: "", name: copy.generalAssistant }, ...agents];
        return all
          .filter((a) => !q || a.name.toLowerCase().includes(q) || a.slug.toLowerCase().includes(q))
          .slice(0, 8)
          .map((a) => ({ kind: "agent" as const, slug: a.slug, name: a.name }));
      }
      return [{ kind: "run" as const, command: state.command, arg: state.arg }];
    }
    return [];
  }, [state, commands, agents, copy.generalAssistant]);

  const open = state.kind !== "none" && dismissedFor !== input;
  const active = Math.min(highlight, Math.max(0, items.length - 1));

  function choose(item: MenuItem) {
    if (item.kind === "agent") {
      setInput("");
      onRun("agent", item.slug);
      return;
    }
    if (item.kind === "run") {
      setInput("");
      onRun(item.command.id, item.arg.trim());
      return;
    }
    // Nome scelto: /agente apre l'elenco degli agenti, gli altri partono.
    if (item.command.id === "agent") {
      setInput(`/${item.command.name} `);
      return;
    }
    setInput("");
    onRun(item.command.id, "");
  }

  /** Da chiamare per primo nel keydown dell'input: true = tasto gestito. */
  function onKeyDown(e: React.KeyboardEvent): boolean {
    if (!open || items.length === 0) return false;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setHighlight((active + step + items.length) % items.length);
      return true;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      setDismissedFor(input);
      return true;
    }
    if (e.key === "Tab" && items[active].kind === "command") {
      e.preventDefault();
      const command = (items[active] as { command: SlashCommand }).command;
      setInput(`/${command.name}${command.arg ? " " : ""}`);
      return true;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      choose(items[active]);
      return true;
    }
    return false;
  }

  return { open, items, active, setHighlight, choose, onKeyDown, isEmpty: items.length === 0 };
}

export default function SlashCommandMenu({
  menu,
  copy,
}: {
  menu: ReturnType<typeof useSlashCommands>;
  copy: ChatToolsCopy["slash"];
}) {
  if (!menu.open) return null;
  return (
    <div className="absolute inset-x-0 bottom-full z-header mb-2" role="listbox" aria-label={copy.title}>
      <div className="menu-panel overflow-hidden py-1">
        <p className="px-3 pb-1 pt-1.5 text-[11px] font-bold uppercase tracking-wide text-[var(--ink-faint)]">
          {menu.items[0]?.kind === "agent" ? copy.pickAgent : copy.title}
        </p>
        {menu.isEmpty && <p className="px-3 py-2 text-[13px] text-[var(--ink-muted)]">{copy.noMatches}</p>}
        {menu.items.map((item, index) => {
          const selected = index === menu.active;
          const key = item.kind === "agent" ? `agent-${item.slug}` : `${item.kind}-${item.command.id}`;
          return (
            <button
              key={key}
              type="button"
              role="option"
              aria-selected={selected}
              // mousedown: il click non deve togliere il focus all'input.
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => menu.setHighlight(index)}
              onClick={() => menu.choose(item)}
              className={`flex w-full items-center gap-3 px-3 py-2 text-start text-[13px] transition-colors ${
                selected ? "surface-tint-soft text-[var(--ink)]" : "text-[var(--ink-emphasis)]"
              }`}
            >
              <span className="flex h-4 w-4 shrink-0 items-center justify-center text-[var(--ink-muted)]">
                {item.kind === "agent" ? <Bot size={15} /> : ICONS[item.command.id]}
              </span>
              {item.kind === "agent" ? (
                <span className="min-w-0 flex-1 truncate font-semibold">{item.name}</span>
              ) : (
                <>
                  <span className="shrink-0 font-mono font-semibold">
                    /{item.command.name}
                    {item.kind === "run" && item.arg ? ` ${item.arg}` : ""}
                    {item.kind === "command" && item.command.arg && (
                      <span className="ms-1 font-normal text-[var(--ink-faint)]">{item.command.arg}</span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[var(--ink-muted)]">{item.command.description}</span>
                </>
              )}
            </button>
          );
        })}
        <p className="border-t border-line px-3 pb-1 pt-1.5 text-[11px] text-[var(--ink-faint)]">{copy.hint}</p>
      </div>
    </div>
  );
}
