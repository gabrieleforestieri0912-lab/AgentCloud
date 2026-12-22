"use client";

/**
 * Menu opzioni di una conversazione della sidebar. Si apre di fianco alla
 * sidebar, come account e crediti: dentro l'elenco, che scorre, verrebbe
 * tagliato. Su mobile sta in basso, a portata di pollice.
 */

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Archive, Check, ChevronDown, Folder, Pencil, Pin, RotateCcw, Share2, Trash2 } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Project } from "@/lib/projects";
import type { LocalConversation } from "./chat-model";

const ITEM =
  "flex min-h-9 w-full items-center gap-3 rounded-xl px-3 py-1.5 text-start text-[13px] font-medium transition-colors focus:outline-none max-lg:min-h-11";
const NEUTRAL = "text-[var(--ink)] hover:surface-tint-soft-hover focus-visible:surface-tint-soft";
const DANGER = "text-red-500 hover:bg-red-500/10 focus-visible:bg-red-500/10";

export type ConversationMenuProps = {
  conv: LocalConversation;
  dict: Dictionary;
  projects: Project[];
  /** Bordo alto della riga da cui si apre: il menu le si allinea. */
  anchorTop: number;
  /** Solo desktop: larghezza della sidebar a cui affiancarsi. */
  sidebarWidth?: number;
  onClose: () => void;
  onPin: () => void;
  onRename: () => void;
  onShare: () => void;
  onArchive: () => void;
  onDelete: () => void;
  onMove: (projectId: string | undefined) => void;
};

export default function ConversationMenu({
  conv,
  dict,
  projects,
  anchorTop,
  sidebarWidth,
  onClose,
  onPin,
  onRename,
  onShare,
  onArchive,
  onDelete,
  onMove,
}: ConversationMenuProps) {
  const menu = useRef<HTMLDivElement>(null);
  const [showProjects, setShowProjects] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    menu.current?.querySelector<HTMLElement>("[role^=menuitem]")?.focus({ preventScroll: true });
  }, []);

  const run = (action: () => void) => () => {
    action();
    onClose();
  };
  // Eliminare non si annulla: serve una conferma, anche da tastiera.
  const remove = confirming ? run(onDelete) : () => setConfirming(true);
  // Si può condividere solo una chat già iniziata.
  const canShare = conv.messages.length > 0;
  const shortcuts: Record<string, (() => void) | undefined> = {
    p: run(onPin),
    r: run(onRename),
    s: canShare ? run(onShare) : undefined,
    a: run(onArchive),
    backspace: remove,
    delete: remove,
  };

  function onKeyDown(event: React.KeyboardEvent) {
    // Il portale fa risalire i tasti alla chat: qui comanda il menu.
    event.stopPropagation();
    if (event.key === "Escape" || event.key === "Tab") {
      event.preventDefault();
      onClose();
      return;
    }
    const items = [...(menu.current?.querySelectorAll<HTMLElement>("[role^=menuitem]") ?? [])];
    const index = items.indexOf(document.activeElement as HTMLElement);
    const target = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }[event.key];
    if (target !== undefined) {
      event.preventDefault();
      items[target]?.focus();
      return;
    }
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    const action = shortcuts[event.key.toLowerCase()];
    if (!action) return;
    event.preventDefault();
    action();
  }

  const item = (icon: React.ReactNode, label: string, key: string, onClick: () => void) => (
    <button type="button" role="menuitem" aria-keyshortcuts={key} onClick={onClick} className={`${ITEM} ${NEUTRAL}`}>
      <span className="shrink-0 text-[var(--ink-muted)]">{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span aria-hidden className="text-xs text-[var(--ink-faint)] max-lg:hidden">
        {key}
      </span>
    </button>
  );

  // In fondo allo schermo il menu sale quanto basta, contando già i progetti:
  // aprendoli cresce verso il basso e le voci non si spostano sotto il mouse.
  const height = 270 + Math.min(projects.length, 3) * 36;
  const top = Math.max(12, Math.min(anchorTop, window.innerHeight - height - 12));
  const position = sidebarWidth
    ? { insetInlineStart: sidebarWidth + 8, top, maxHeight: window.innerHeight - top - 12 }
    : undefined;

  return createPortal(
    <>
      <div className="fixed inset-0 z-header" onClick={onClose} />
      <div
        ref={menu}
        role="menu"
        aria-label={conv.title}
        onKeyDown={onKeyDown}
        style={position}
        className="o3d-panel fixed z-modal w-60 overflow-y-auto rounded-2xl border p-1.5 max-lg:inset-x-4 max-lg:bottom-4 max-lg:max-h-[70dvh] max-lg:w-auto"
      >
        {item(
          <Pin size={15} className={conv.pinned ? "text-brand-400" : ""} fill={conv.pinned ? "currentColor" : "none"} />,
          conv.pinned ? dict.chat.unpinFromTop : dict.chat.pinToTop,
          "P",
          run(onPin),
        )}
        {item(<Pencil size={15} />, dict.chat.rename, "R", run(onRename))}
        {canShare && item(<Share2 size={15} />, dict.chat.shareConversation, "S", run(onShare))}
        <div role="separator" className="mx-3 my-1.5 border-t border-line-hair" />
        {projects.length > 0 && (
          <button
            type="button"
            role="menuitem"
            aria-expanded={showProjects}
            onClick={() => setShowProjects(!showProjects)}
            className={`${ITEM} ${NEUTRAL}`}
          >
            <Folder size={15} className="shrink-0 text-[var(--ink-muted)]" />
            <span className="min-w-0 flex-1 truncate">{dict.chat.moveToProject}</span>
            <ChevronDown
              size={14}
              className={`shrink-0 text-[var(--ink-faint)] transition-transform motion-reduce:transition-none ${showProjects ? "rotate-180" : ""}`}
            />
          </button>
        )}
        {showProjects &&
          projects.map((p) => {
            const current = conv.projectId === p.id;
            return (
              <button
                key={p.id}
                type="button"
                role="menuitemradio"
                aria-checked={current}
                onClick={run(() => onMove(p.id))}
                className={`${ITEM} ${NEUTRAL} ps-[2.6875rem]`}
              >
                <span className="min-w-0 flex-1 truncate">{p.name}</span>
                {current && <Check size={14} className="shrink-0 text-brand-400" />}
              </button>
            );
          })}
        {showProjects && conv.projectId && (
          <button
            type="button"
            role="menuitem"
            onClick={run(() => onMove(undefined))}
            className={`${ITEM} ${NEUTRAL} ps-[2.6875rem]`}
          >
            <span className="truncate text-[var(--ink-muted)]">{dict.chat.removeFromProject}</span>
          </button>
        )}
        {item(
          conv.archived_at ? <RotateCcw size={15} /> : <Archive size={15} />,
          conv.archived_at ? dict.chat.restore : dict.chat.archiveAction,
          "A",
          run(onArchive),
        )}
        <button
          type="button"
          role="menuitem"
          aria-keyshortcuts="Backspace"
          onClick={remove}
          className={`${ITEM} ${DANGER} ${confirming ? "bg-red-500/10" : ""}`}
        >
          <Trash2 size={15} className="shrink-0" />
          <span className="min-w-0 flex-1" aria-live="polite">
            {confirming ? dict.chat.projectConfirmDelete : dict.chat.deleteConversation}
          </span>
        </button>
      </div>
    </>,
    document.body,
  );
}
