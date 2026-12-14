"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Bot, FileStack, Globe, Maximize2, Minimize2, Settings2, SquareTerminal, X } from "lucide-react";

import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { useSubagents } from "@/lib/workspace/subagents";
import { useArtifacts } from "@/lib/workspace/artifacts";
import type { DesktopBridge, DesktopBrowserBridge, DesktopLinkedFolder, DesktopTerminalBridge } from "@/types/desktop";
import BrowserView from "./BrowserView";
import EnvironmentView, { PermissionModeSelect } from "./EnvironmentView";
import OutputsView from "./OutputsView";
import SessionsView from "./SessionsView";
import TerminalView from "./TerminalView";
import { iconBtn } from "./shared";

export type WorkspaceTab = "browser" | "terminal" | "sessions" | "environment" | "outputs";

const MIN_WIDTH = 320;

/**
 * Pannello a destra della chat: Browser, Terminale, Sessioni (sotto-agenti),
 * Ambiente & Connettori e Output in schede. Ridimensionabile (minimo 320px),
 * a schermo intero o chiuso. Browser e Terminale esistono solo nell'app
 * desktop; le altre schede ovunque. Nell'intestazione, la modalità dei permessi.
 */
export default function WorkspacePanel({
  tab,
  onTab,
  browser,
  terminal,
  desktop,
  folder,
  isAuthenticated,
  copy,
  agentRunning,
  onStopAgent,
  onAsk,
  onClose,
}: {
  tab: WorkspaceTab;
  onTab: (tab: WorkspaceTab) => void;
  browser: DesktopBrowserBridge | null;
  terminal: DesktopTerminalBridge | null;
  desktop: DesktopBridge | null;
  folder: DesktopLinkedFolder | null;
  isAuthenticated: boolean;
  copy: ChatToolsCopy;
  agentRunning: boolean;
  onStopAgent: () => void;
  /** "Chiedi modifica" dagli Output: testo da mettere nel composer. */
  onAsk: (text: string) => void;
  onClose: () => void;
}) {
  const folderId = folder?.id ?? null;
  const outputs = useArtifacts().length;
  const [width, setWidth] = useState<number | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [browserBusy, setBrowserBusy] = useState(false);
  const [terminalBusy, setTerminalBusy] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const subagentsActive = useSubagents().filter((s) => s.status === "running" || s.status === "waiting_approval").length;
  const w = copy.workspace;

  useEffect(() => browser?.onState((s) => setBrowserBusy(s.busy)), [browser]);
  useEffect(() => terminal?.onState((s) => setTerminalBusy(s.sessions.some((x) => x.busy))), [terminal]);

  // Larghezza iniziale: metà dello spazio disponibile.
  useLayoutEffect(() => {
    const parent = panelRef.current?.parentElement;
    if (parent && width === null) setWidth(Math.max(MIN_WIDTH, Math.round(parent.clientWidth / 2)));
  }, [width]);

  function startResize(e: React.PointerEvent<HTMLDivElement>) {
    const parent = panelRef.current?.parentElement;
    if (!parent) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    const right = parent.getBoundingClientRect().right;
    const max = Math.max(MIN_WIDTH, parent.clientWidth - MIN_WIDTH);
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
    const parent = panelRef.current?.parentElement;
    const max = parent ? Math.max(MIN_WIDTH, parent.clientWidth - MIN_WIDTH) : Infinity;
    setWidth((v) => Math.min(max, Math.max(MIN_WIDTH, (v ?? MIN_WIDTH) + step)));
  }

  const tabs: Array<{ id: WorkspaceTab; label: string; icon: typeof Globe; busy: boolean }> = [
    ...(browser ? [{ id: "browser" as const, label: w.tabBrowser, icon: Globe, busy: browserBusy }] : []),
    ...(terminal ? [{ id: "terminal" as const, label: w.tabTerminal, icon: SquareTerminal, busy: terminalBusy }] : []),
    { id: "sessions", label: w.tabSessions, icon: Bot, busy: subagentsActive > 0 },
    { id: "environment", label: copy.env.tabEnvironment, icon: Settings2, busy: false },
    { id: "outputs", label: copy.env.tabOutputs, icon: FileStack, busy: false },
  ];
  const current = tabs.some((t) => t.id === tab) ? tab : "sessions";

  return (
    <aside
      ref={panelRef}
      aria-label={w.open}
      style={fullscreen ? undefined : { width: width ?? "50%" }}
      className={`flex min-h-0 flex-col border-s border-line surface-raised ${
        // pt-16: l'header della chat è sovrapposto a tutta la colonna (h ~60px).
        fullscreen ? "fixed inset-0 z-modal" : "relative shrink-0 pt-16"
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
          className="absolute -start-1.5 top-0 z-content h-full w-3 cursor-col-resize outline-none after:absolute after:inset-y-0 after:start-1/2 after:w-px after:bg-transparent hover:after:bg-[var(--brand)] focus-visible:after:bg-[var(--brand)]"
        />
      )}

      <div className="flex h-10 shrink-0 items-center gap-1 overflow-x-auto border-b border-line px-2" role="tablist" aria-label={w.open}>
        {tabs.map(({ id, label, icon: Icon, busy }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={current === id}
            onClick={() => onTab(id)}
            className={`relative flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-semibold transition-colors ${
              current === id ? "surface-tint-soft text-[var(--ink)]" : "text-[var(--ink-muted)] hover:surface-tint-soft-hover"
            }`}
          >
            <Icon size={13} aria-hidden="true" />
            {label}
            {id === "sessions" && subagentsActive > 0 && <span className="tabular-nums">{subagentsActive}</span>}
            {id === "outputs" && outputs > 0 && <span className="tabular-nums text-[var(--ink-muted)]">{outputs}</span>}
            {busy && <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand)]" aria-hidden="true" />}
          </button>
        ))}
        <div className="ms-auto flex shrink-0 items-center gap-0.5">
          {desktop?.permissions && <PermissionModeSelect bridge={desktop.permissions} copy={copy.env} compact />}
          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            aria-label={fullscreen ? copy.browser.exitFullscreen : copy.browser.fullscreen}
            title={fullscreen ? copy.browser.exitFullscreen : copy.browser.fullscreen}
            className={iconBtn}
          >
            {fullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
          <button type="button" onClick={onClose} aria-label={copy.sideChat.close} title={copy.sideChat.close} className={iconBtn}>
            <X size={14} />
          </button>
        </div>
      </div>

      {current === "browser" && browser && (
        <BrowserView bridge={browser} copy={copy.browser} hidden={dragging} agentRunning={agentRunning} onStopAgent={onStopAgent} />
      )}
      {current === "terminal" && terminal && (
        <TerminalView bridge={terminal} copy={w} folderId={folderId} onStopAgent={onStopAgent} />
      )}
      {current === "sessions" && <SessionsView copy={w} stopLabel={copy.browser.stop} />}
      {current === "environment" && (
        <EnvironmentView desktop={desktop} folder={folder} isAuthenticated={isAuthenticated} copy={copy.env} />
      )}
      {current === "outputs" && <OutputsView copy={{ ...copy.env, back: copy.workspace.back }} folders={desktop?.folders ?? null} onAsk={onAsk} />}
    </aside>
  );
}
