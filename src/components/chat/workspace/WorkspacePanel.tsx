"use client";

import { useRef, useState } from "react";
import { LayoutGrid, Maximize2, Minimize2, X } from "@/components/icons";

import type { ChatFileChange } from "@/components/ChatFileChanges";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import type { Locale } from "@/lib/i18n/constants";
import { isSubagentActive, useConversationSubagents } from "@/lib/workspace/subagents";
import type { SandboxChange, SandboxStatus } from "@/lib/workspace/sandbox-client";
import { useSandboxCommands } from "@/lib/workspace/sandbox-terminal";
import type { DesktopBridge, DesktopBrowserBridge, DesktopBrowserPick, DesktopLinkedFolder, DesktopTerminalBridge } from "@/types/desktop";
import BackgroundView, { liveCommands } from "./BackgroundView";
import BrowserView from "./BrowserView";
import ChangesView, { changeTotals, type SandboxChangesState } from "./ChangesView";
import DevServers from "./DevServers";
import EnvironmentView, { PermissionModeSelect } from "./EnvironmentView";
import FilesView from "./FilesView";
import Launcher, { type LauncherItem } from "./Launcher";
import OutputsView from "./OutputsView";
import SandboxTerminalView from "./SandboxTerminalView";
import TerminalView from "./TerminalView";
import { PAGE_PICK_COPY } from "./page-pick-copy";
import { iconBtn } from "./shared";
import { useIsMac, useLayoutKey } from "./shortcuts";

export type WorkspaceTab = "launcher" | "changes" | "browser" | "files" | "terminal" | "background" | "environment";

export type WorkspaceSandbox = {
  status: SandboxStatus | null;
  changes: SandboxChange[];
  changesState: SandboxChangesState;
};

const MIN_WIDTH = 320;

/**
 * Pannello a destra della chat. Si apre sul launcher (Modifiche, Browser,
 * File, Terminale, Chat laterale, Attività in background); ogni pannello ha
 * il ritorno al launcher. Ridimensionabile (minimo 320px), a schermo intero
 * o chiuso. Browser e terminale PTY esistono solo nell'app desktop; sul web
 * il Terminale è quello della sandbox della conversazione. Sotto i 640px non
 * c'è spazio accanto alla chat: il pannello copre lo schermo e si chiude con X.
 */
export default function WorkspacePanel({
  tab,
  onTab,
  browser,
  terminal,
  desktop,
  folder,
  folderLabel,
  onPickFolder,
  isAuthenticated,
  conversationId,
  chatId,
  locale,
  sandbox,
  chatChanges,
  copy,
  agentRunning,
  onStopAgent,
  onAsk,
  onPick,
  onOpenSideChat,
  onClose,
}: {
  tab: WorkspaceTab;
  onTab: (tab: WorkspaceTab) => void;
  browser: DesktopBrowserBridge | null;
  terminal: DesktopTerminalBridge | null;
  desktop: DesktopBridge | null;
  folder: DesktopLinkedFolder | null;
  /** "Collega una cartella…", per la pagina iniziale del browser. */
  folderLabel: string;
  onPickFolder: () => void;
  isAuthenticated: boolean;
  conversationId: string | null;
  /** Conversazione aperta (anche Ghost e desktop): i subagenti sono i suoi. */
  chatId: string | null;
  locale: Locale;
  sandbox: WorkspaceSandbox;
  chatChanges: ChatFileChange[];
  copy: ChatToolsCopy;
  agentRunning: boolean;
  onStopAgent: () => void;
  /** "Chiedi modifica" dagli Output: testo da mettere nel composer. */
  onAsk: (text: string) => void;
  /** "Seleziona e annota" nel browser: da allegare al messaggio. */
  onPick: (pick: DesktopBrowserPick) => void;
  onOpenSideChat: () => void;
  onClose: () => void;
}) {
  const folderId = folder?.id ?? null;
  const folders = desktop?.folders;
  const [width, setWidth] = useState<number | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const isMac = useIsMac();
  const layoutKey = useLayoutKey("Semicolon");
  const panelRef = useRef<HTMLElement>(null);
  const subagentsActive = useConversationSubagents(chatId).filter(isSubagentActive).length;
  const backgroundCount = subagentsActive + liveCommands(useSandboxCommands(conversationId)).length;
  const sandboxAllowed = Boolean(sandbox.status?.allowed);
  const totals = changeTotals(sandbox.changes, chatChanges);

  /** Pannello e chat si dividono lo spazio: la chat non scende sotto il minimo. */
  function maxWidth(panel: HTMLElement) {
    const chat = panel.previousElementSibling as HTMLElement | null;
    return Math.max(MIN_WIDTH, panel.offsetWidth + (chat?.offsetWidth ?? 0) - MIN_WIDTH);
  }

  function startResize(e: React.PointerEvent<HTMLDivElement>) {
    const panel = panelRef.current;
    if (!panel) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    const right = panel.getBoundingClientRect().right;
    const max = maxWidth(panel);
    const move = (ev: PointerEvent) => setWidth(Math.min(max, Math.max(MIN_WIDTH, right - ev.clientX)));
    const up = () => {
      setDragging(false);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  function resizeByKey(e: React.KeyboardEvent<HTMLDivElement>) {
    const step = e.key === "ArrowLeft" ? 40 : e.key === "ArrowRight" ? -40 : 0;
    if (!step) return;
    e.preventDefault();
    const panel = panelRef.current;
    if (!panel) return;
    setWidth(Math.min(maxWidth(panel), Math.max(MIN_WIDTH, panel.offsetWidth + step)));
  }

  function openItem(id: LauncherItem) {
    if (id === "sideChat") onOpenSideChat();
    else onTab(id);
  }

  // Il Browser senza app desktop non esiste: si torna al launcher.
  const current: WorkspaceTab = tab === "browser" && !browser ? "launcher" : tab;
  const titles: Record<WorkspaceTab, string> = {
    launcher: copy.launcher.title,
    changes: copy.launcher.changes,
    browser: copy.launcher.browser,
    files: copy.launcher.files,
    terminal: copy.launcher.terminal,
    background: copy.launcher.background,
    environment: copy.summary.environment,
  };

  return (
    <aside
      ref={panelRef}
      aria-label={copy.workspace.open}
      style={fullscreen || width === null ? undefined : { width }}
      className={`flex min-h-0 flex-col border-s border-line surface-raised ${
        // pt-16: l'header della chat è sovrapposto a tutta la colonna (h ~60px).
        // Sotto sm il pannello copre lo schermo (la larghezza in linea non vale).
        fullscreen
          ? "fixed inset-0 z-modal"
          : `relative w-1/2 min-w-80 shrink-0 pt-16 max-sm:fixed max-sm:inset-0 max-sm:z-50 max-sm:!w-auto max-sm:border-s-0 max-sm:min-w-0 max-sm:pt-0`
      }`}
    >
      {!fullscreen && (
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={copy.browser.resize}
          tabIndex={0}
          onPointerDown={startResize}
          onKeyDown={resizeByKey}
          className="absolute -start-1.5 top-0 z-content h-full w-3 cursor-col-resize outline-none max-sm:hidden after:absolute after:inset-y-0 after:start-1/2 after:w-px after:bg-transparent hover:after:bg-[var(--brand)] focus-visible:after:bg-[var(--brand)]"
        />
      )}

      <div className="flex h-10 shrink-0 items-center gap-1 border-b border-line px-2">
        {current !== "launcher" && (
          <button type="button" onClick={() => onTab("launcher")} aria-label={copy.launcher.back} title={copy.launcher.back} className={iconBtn}>
            <LayoutGrid size={14} />
          </button>
        )}
        <h2 className={`min-w-0 truncate text-xs font-semibold text-[var(--ink)] ${current === "launcher" ? "ps-2" : ""}`}>{titles[current]}</h2>
        {current === "changes" && totals.files > 0 && (
          <span className="flex shrink-0 items-center gap-1.5 font-mono text-[11px] font-semibold tabular-nums">
            <span className="text-emerald-400">+{totals.added}</span>
            <span className="text-red-400">−{totals.removed}</span>
          </span>
        )}
        <div className="ms-auto flex shrink-0 items-center gap-0.5">
          {desktop?.permissions && <PermissionModeSelect bridge={desktop.permissions} copy={copy.env} compact />}
          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            aria-label={fullscreen ? copy.launcher.exitFullscreen : copy.launcher.fullscreen}
            title={fullscreen ? copy.launcher.exitFullscreen : copy.launcher.fullscreen}
            className={`${iconBtn} max-sm:hidden`}
          >
            {fullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
          <button type="button" onClick={onClose} aria-label={copy.sideChat.close} title={copy.sideChat.close} className={iconBtn}>
            <X size={14} />
          </button>
        </div>
      </div>

      {current === "launcher" && (
        <Launcher
          copy={copy.launcher}
          isMac={isMac}
          layoutKey={layoutKey}
          added={totals.added}
          browserAvailable={Boolean(browser)}
          backgroundCount={backgroundCount}
          onOpen={openItem}
        />
      )}
      {current === "browser" && browser && (
        <BrowserView
          bridge={browser}
          copy={copy.browser}
          hidden={dragging}
          agentRunning={agentRunning}
          onStopAgent={onStopAgent}
          pickCopy={PAGE_PICK_COPY[locale]}
          onPick={onPick}
          renderStart={
            terminal && desktop && folders
              ? (onOpenUrl) => (
                  <DevServers
                    key={folderId}
                    folders={folders}
                    terminal={terminal}
                    windows={desktop.versions.platform === "win32"}
                    folder={folder}
                    folderLabel={folderLabel}
                    onPickFolder={onPickFolder}
                    locale={locale}
                    onOpenUrl={onOpenUrl}
                    stopLabel={copy.browser.stop}
                  />
                )
              : undefined
          }
        />
      )}
      {current === "terminal" &&
        (terminal ? (
          <TerminalView bridge={terminal} copy={copy.workspace} folderId={folderId} onStopAgent={onStopAgent} />
        ) : (
          <SandboxTerminalView conversationId={conversationId} isAuthenticated={isAuthenticated} copy={copy.sandbox} />
        ))}
      {current === "changes" && (
        <ChangesView
          conversationId={conversationId}
          sandboxEnabled={sandboxAllowed}
          sandboxChanges={sandbox.changes}
          sandboxState={sandbox.changesState}
          chatChanges={chatChanges}
          copy={copy.changes}
        />
      )}
      {current === "files" && (
        <FilesView
          key={folderId}
          conversationId={conversationId}
          sandboxEnabled={sandboxAllowed}
          folders={desktop?.folders ?? null}
          folder={folder}
          agentRunning={agentRunning}
          copy={copy.files}
        >
          <OutputsView copy={{ ...copy.env, back: copy.workspace.back }} folders={desktop?.folders ?? null} onAsk={onAsk} />
        </FilesView>
      )}
      {current === "background" && (
        <BackgroundView conversationId={conversationId} chatId={chatId} locale={locale} copy={copy} onOpenTerminal={() => onTab("terminal")} />
      )}
      {current === "environment" && <EnvironmentView desktop={desktop} folder={folder} isAuthenticated={isAuthenticated} copy={copy.env} />}
    </aside>
  );
}
