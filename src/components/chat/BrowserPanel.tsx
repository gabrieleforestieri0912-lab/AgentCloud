"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Globe,
  Lock,
  LockOpen,
  Maximize2,
  Minimize2,
  MoreVertical,
  Plus,
  RotateCw,
  Square,
  X,
} from "lucide-react";

import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import type { DesktopBrowserBridge, DesktopBrowserState } from "@/types/desktop";

const MIN_WIDTH = 320;

const iconBtn =
  "flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--ink-muted)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] disabled:opacity-35 disabled:hover:bg-transparent";

/**
 * Pannello del browser dell'agente, a destra della chat. La pagina vera è
 * una vista nativa dell'app desktop (partizione isolata) disegnata SOPRA il
 * DOM nel rettangolo del contenitore: qui ci sono solo i controlli. Per questo
 * menu e trascinamento nascondono la vista, altrimenti la coprirebbe.
 */
export default function BrowserPanel({
  bridge,
  copy,
  onClose,
  onStopAgent,
  agentRunning,
}: {
  bridge: DesktopBrowserBridge;
  copy: ChatToolsCopy["browser"];
  onClose: () => void;
  /** Ferma anche il giro dell'agente nella chat, non solo l'azione in corso. */
  onStopAgent: () => void;
  /** La chat sta generando: tra un'azione e l'altra il badge resta acceso. */
  agentRunning: boolean;
}) {
  const [state, setState] = useState<DesktopBrowserState>({ tabs: [], activeId: null, busy: false });
  const [width, setWidth] = useState<number | null>(null);
  const [fullscreen, setFullscreen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  const active = state.tabs.find((t) => t.id === state.activeId) ?? null;
  const viewHidden = menuOpen || dragging;

  // Il main segna "busy" solo durante la singola azione: il giro dell'agente
  // dura finché la chat genera, se nel frattempo ha toccato il browser.
  const [usedThisRun, setUsedThisRun] = useState(false);
  if (state.busy && !usedThisRun) setUsedThisRun(true);
  if (!agentRunning && !state.busy && usedThisRun) setUsedThisRun(false);
  const agentActive = state.busy || (agentRunning && usedThisRun);

  useEffect(() => {
    let alive = true;
    bridge.state().then((s) => alive && setState(s)).catch(() => {});
    const off = bridge.onState(setState);
    return () => {
      alive = false;
      off();
    };
  }, [bridge]);

  // Larghezza iniziale: metà dello spazio disponibile.
  useLayoutEffect(() => {
    const parent = panelRef.current?.parentElement;
    if (parent && width === null) setWidth(Math.max(MIN_WIDTH, Math.round(parent.clientWidth / 2)));
  }, [width]);

  // La vista nativa segue il rettangolo del contenitore.
  useLayoutEffect(() => {
    const el = contentRef.current;
    if (!el) return;
    const report = () => {
      if (viewHidden) {
        void bridge.setBounds(null);
        return;
      }
      const r = el.getBoundingClientRect();
      void bridge.setBounds({ x: r.left, y: r.top, width: r.width, height: r.height });
    };
    report();
    const ro = new ResizeObserver(report);
    ro.observe(el);
    window.addEventListener("resize", report);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", report);
    };
  }, [bridge, viewHidden, fullscreen, width]);

  useEffect(() => () => void bridge.setBounds(null), [bridge]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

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
    setWidth((w) => Math.min(max, Math.max(MIN_WIDTH, (w ?? MIN_WIDTH) + step)));
  }

  const url = active?.url ?? "";
  const secure = url.startsWith("https://");

  return (
    <aside
      ref={panelRef}
      aria-label={copy.open}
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
          aria-label={copy.resize}
          tabIndex={0}
          onPointerDown={startResize}
          onKeyDown={resizeByKey}
          className="absolute -start-1.5 top-0 z-content h-full w-3 cursor-col-resize outline-none after:absolute after:inset-y-0 after:start-1/2 after:w-px after:bg-transparent hover:after:bg-[var(--brand)] focus-visible:after:bg-[var(--brand)]"
        />
      )}

      {/* Schede */}
      <div className="flex h-9 shrink-0 items-center gap-1 overflow-x-auto px-2 pt-1.5" role="tablist">
        {state.tabs.map((tab) => {
          const selected = tab.id === state.activeId;
          return (
            <div
              key={tab.id}
              className={`group flex h-7 min-w-0 max-w-[11rem] shrink items-center gap-1.5 rounded-md ps-2 pe-1 text-xs ${
                selected ? "surface-tint-soft text-[var(--ink)]" : "text-[var(--ink-muted)] hover:surface-tint-soft-hover"
              }`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => void bridge.activate(tab.id)}
                title={tab.title || tab.url}
                className="flex min-w-0 flex-1 items-center gap-1.5"
              >
                {tab.favicon ? (
                  // eslint-disable-next-line @next/next/no-img-element -- favicon di siti terzi, dimensione fissa
                  <img src={tab.favicon} alt="" width={14} height={14} className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <Globe size={13} className="shrink-0" aria-hidden="true" />
                )}
                <span className="truncate">{tab.loading && !tab.title ? "…" : tab.title || tab.url}</span>
              </button>
              <button
                type="button"
                onClick={() => void bridge.closeTab(tab.id)}
                aria-label={copy.closeTab}
                title={copy.closeTab}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded opacity-60 hover:opacity-100 hover:surface-tint-soft-hover"
              >
                <X size={11} />
              </button>
            </div>
          );
        })}
        <button type="button" onClick={() => void bridge.newTab()} aria-label={copy.newTab} title={copy.newTab} className={iconBtn}>
          <Plus size={14} />
        </button>
        <div className="ms-auto flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            aria-label={fullscreen ? copy.exitFullscreen : copy.fullscreen}
            title={fullscreen ? copy.exitFullscreen : copy.fullscreen}
            className={iconBtn}
          >
            {fullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
          </button>
          <button type="button" onClick={onClose} aria-label={copy.close} title={copy.close} className={iconBtn}>
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Navigazione */}
      <div className="flex h-10 shrink-0 items-center gap-1 border-b border-line px-2">
        <button type="button" onClick={() => void bridge.back()} disabled={!active?.canGoBack} aria-label={copy.back} title={copy.back} className={iconBtn}>
          <ArrowLeft size={15} />
        </button>
        <button type="button" onClick={() => void bridge.forward()} disabled={!active?.canGoForward} aria-label={copy.forward} title={copy.forward} className={iconBtn}>
          <ArrowRight size={15} />
        </button>
        <button type="button" onClick={() => void bridge.reload()} disabled={!active} aria-label={copy.reload} title={copy.reload} className={iconBtn}>
          <RotateCw size={14} className={active?.loading ? "animate-spin" : undefined} />
        </button>
        <form
          className="flex h-7 min-w-0 flex-1 items-center gap-1.5 rounded-full border border-line px-2.5 focus-within:border-[var(--brand)]"
          onSubmit={(e) => {
            e.preventDefault();
            if (draft.trim()) void bridge.navigate(draft.trim());
            setEditing(false);
            (document.activeElement as HTMLElement | null)?.blur();
          }}
        >
          {url && (
            <span title={secure ? copy.secure : copy.insecure} className={secure ? "text-[var(--ink-faint)]" : "text-amber-500"}>
              {secure ? <Lock size={12} aria-label={copy.secure} /> : <LockOpen size={12} aria-label={copy.insecure} />}
            </span>
          )}
          <input
            value={editing ? draft : url}
            onChange={(e) => setDraft(e.target.value)}
            onFocus={(e) => {
              setDraft(url);
              setEditing(true);
              e.currentTarget.select();
            }}
            onBlur={() => setEditing(false)}
            aria-label={copy.address}
            placeholder={copy.address}
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-xs text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)]"
          />
        </form>
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={copy.options}
            title={copy.options}
            aria-expanded={menuOpen}
            className={iconBtn}
          >
            <MoreVertical size={15} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-dropdown" onClick={() => setMenuOpen(false)} aria-hidden="true" />
              <div role="menu" className="menu-panel absolute end-0 top-full z-dropdown mt-1 w-56 p-1">
                {[
                  { label: copy.newTab, run: () => bridge.newTab() },
                  { label: copy.clearData, run: () => bridge.clearData() },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      void item.run();
                    }}
                    className="flex w-full items-center rounded-md px-2.5 py-2 text-start text-sm text-[var(--ink)] hover:surface-tint-soft-hover"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Stato dell'agente: Stop sempre a portata quando sta agendo. */}
      {agentActive && (
        <div role="status" className="flex shrink-0 items-center gap-2 border-b border-line bg-[var(--brand)]/10 px-3 py-1.5 text-xs font-semibold text-[var(--ink)]">
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--brand)] opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--brand)]" />
          </span>
          {copy.agentActive}
          <button
            type="button"
            onClick={() => {
              void bridge.stop();
              onStopAgent();
            }}
            className="ms-auto flex h-6 items-center gap-1 rounded-full bg-red-600 px-2.5 text-[11px] font-bold text-white hover:bg-red-700"
          >
            <Square size={9} fill="currentColor" aria-hidden="true" />
            {copy.stop}
          </button>
        </div>
      )}

      {/* Qui sopra l'app disegna la pagina (vista isolata). */}
      <div ref={contentRef} className="min-h-0 flex-1 bg-white" />
    </aside>
  );
}
