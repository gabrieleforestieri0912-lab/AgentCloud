"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { MoreHorizontal, Pin } from "lucide-react";
import AgentAvatar from "@/components/AgentAvatar";
import type { Agent } from "@/lib/agents";
import type { SessionStatus } from "@/lib/chat/sessions";
import type { SessionWorkCopy } from "@/lib/i18n/session-work";
import { StatusDot, WorkIcon } from "./SessionBadges";
import ConversationMenu, { type ConversationMenuProps } from "./ConversationMenu";

/**
 * Una conversazione nella sidebar: chi risponde (lo stesso avatar dei
 * messaggi), di cosa si parla e, a destra, puntina e opzioni.
 */
export default function ConversationRow({
  agent,
  active,
  status,
  work,
  menuOpen,
  onOpen,
  onToggleMenu,
  rename,
  ...menu
}: Omit<ConversationMenuProps, "anchorTop"> & {
  /** Ultimo agente della chat; assente = assistente generale. */
  agent?: Agent;
  active: boolean;
  status: SessionStatus | null;
  /** Testi di stato e pull request. */
  work: SessionWorkCopy;
  menuOpen: boolean;
  onOpen: () => void;
  onToggleMenu: () => void;
  /** Presente solo mentre si rinomina questa chat. */
  rename?: { value: string; onChange: (value: string) => void; onConfirm: () => void; onCancel: () => void };
}) {
  const { conv, dict } = menu;
  const row = useRef<HTMLDivElement>(null);
  const options = useRef<HTMLButtonElement>(null);
  const [anchorTop, setAnchorTop] = useState(0);

  const avatar = agent ? (
    <AgentAvatar agent={agent} size="xs" />
  ) : (
    <Image src="/agentcloud.png" alt="" width={20} height={20} className="h-5 w-5 shrink-0" />
  );

  return (
    <div
      ref={row}
      className={`group relative flex h-9 items-center rounded-xl text-[13px] transition-colors max-lg:h-11 ${
        active || menuOpen
          ? "surface-tint-soft text-[var(--ink)]"
          : "text-[var(--ink-muted)] hover:surface-tint-quiet-hover hover:text-[var(--ink)]"
      }`}
    >
      {rename ? (
        <div className="flex min-w-0 flex-1 items-center gap-2.5 px-2">
          {avatar}
          <input
            autoFocus
            aria-label={dict.chat.rename}
            value={rename.value}
            onFocus={(e) => e.target.select()}
            onChange={(e) => rename.onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") rename.onConfirm();
              if (e.key === "Escape") rename.onCancel();
            }}
            onBlur={rename.onConfirm}
            className="min-w-0 flex-1 border-b border-brand-500 bg-transparent font-medium text-[var(--ink)] outline-none max-lg:text-base"
          />
        </div>
      ) : (
        <>
          <button
            type="button"
            onClick={onOpen}
            title={conv.title}
            aria-current={active ? "true" : undefined}
            className="flex h-full min-w-0 flex-1 items-center gap-2.5 rounded-xl ps-2 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {avatar}
            <span className={`min-w-0 flex-1 overflow-hidden whitespace-nowrap [mask-image:linear-gradient(to_right,#000_calc(100%-1.75rem),transparent)] rtl:[mask-image:linear-gradient(to_left,#000_calc(100%-1.75rem),transparent)] ${active ? "font-semibold" : "font-medium"}`}>{conv.title}</span>
            <WorkIcon work={conv.github} copy={work} />
            <span className="me-2.5 empty:hidden">
              <StatusDot status={status} copy={work} />
            </span>
          </button>
          {conv.pinned && (
            <Pin
              size={12}
              fill="currentColor"
              aria-label={dict.chat.filterChatsPinned}
              className={`mx-2.5 shrink-0 text-brand-400 max-lg:me-0 ${
                active ? "me-0" : menuOpen ? "lg:hidden" : "lg:group-hover:hidden lg:group-has-[:focus-visible]:hidden"
              }`}
            />
          )}
          <button
            ref={options}
            type="button"
            onClick={() => {
              setAnchorTop(row.current!.getBoundingClientRect().top);
              onToggleMenu();
            }}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label={`${dict.chat.conversationOptions}: ${conv.title}`}
            title={dict.chat.conversationOptions}
            className={`me-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 max-lg:h-11 max-lg:w-11 ${
              menuOpen || active ? "" : "lg:hidden lg:group-hover:flex lg:group-has-[:focus-visible]:flex"
            }`}
          >
            <MoreHorizontal size={16} />
          </button>
        </>
      )}
      {menuOpen && (
        <ConversationMenu
          {...menu}
          anchorTop={anchorTop}
          onClose={() => {
            menu.onClose();
            options.current?.focus();
          }}
        />
      )}
    </div>
  );
}
