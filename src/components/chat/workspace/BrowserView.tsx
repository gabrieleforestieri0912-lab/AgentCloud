"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Globe, Lock, LockOpen, MousePointer2, MoreVertical, Plus, RotateCw, X } from "@/components/icons";

import { addressToUrl } from "@/lib/workspace/dev-servers";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import type { DesktopBrowserBridge, DesktopBrowserPick, DesktopBrowserState } from "@/types/desktop";
import type { PAGE_PICK_COPY } from "./page-pick-copy";
import { AgentStatusBar, iconBtn } from "./shared";

/**
 * Browser dell'agente. La pagina vera è una vista nativa dell'app desktop
 * (partizione isolata) disegnata SOPRA il DOM nel rettangolo del contenitore:
 * qui ci sono solo i controlli. Quando qualcosa del DOM deve stare sopra
 * (menu, trascinamento, altra scheda) la vista si nasconde.
 */
export default function BrowserView({
  bridge,
  copy,
  hidden,
  agentRunning,
  onStopAgent,
  renderStart,
  pickCopy,
  onPick,
}: {
  bridge: DesktopBrowserBridge;
  copy: ChatToolsCopy["browser"];
  /** Un'altra scheda è attiva o il pannello si sta ridimensionando. */
  hidden: boolean;
  agentRunning: boolean;
  onStopAgent: () => void;
  /** Pagina iniziale (server del progetto); senza, il browser apre la sua home. */
  renderStart?: (openUrl: (url: string) => void) => React.ReactNode;
  pickCopy: (typeof PAGE_PICK_COPY)["en"];
  /** "Seleziona e annota": ciò che l'utente ha indicato sulla pagina. */
  onPick: (pick: DesktopBrowserPick) => void;
}) {
  const [state, setState] = useState<DesktopBrowserState>({ tabs: [], activeId: null, busy: false });
  const [menuOpen, setMenuOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [editing, setEditing] = useState(false);
  const [picking, setPicking] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // `null` finché il programma non risponde: la home non deve lampeggiare.
  const [loaded, setLoaded] = useState(false);
  const [startOpen, setStartOpen] = useState(false);
  const showStart = Boolean(renderStart) && (startOpen || state.tabs.length === 0);
  const active = showStart ? null : (state.tabs.find((t) => t.id === state.activeId) ?? null);
  const viewHidden = hidden || menuOpen || showStart || !loaded;

  // Il main segna "busy" solo durante la singola azione: il giro dell'agente
  // dura finché la chat genera, se nel frattempo ha toccato il browser.
  const [usedThisRun, setUsedThisRun] = useState(false);
  if (state.busy && !usedThisRun) setUsedThisRun(true);
  // L'agente apre una pagina: si guarda quella, non la pagina iniziale.
  if (state.busy && startOpen) setStartOpen(false);
  if (!agentRunning && !state.busy && usedThisRun) setUsedThisRun(false);
  const agentActive = state.busy || (agentRunning && usedThisRun);

  useEffect(() => {
    let alive = true;
    bridge
      .state()
      .then((s) => alive && setState(s))
      .catch(() => {})
      .finally(() => alive && setLoaded(true));
    const off = bridge.onState(setState);
    return () => {
      alive = false;
      off();
    };
  }, [bridge]);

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
  }, [bridge, viewHidden, agentActive]);

  useEffect(
    () => () => {
      void bridge.cancelInspect?.();
      void bridge.setBounds(null);
    },
    [bridge],
  );

  async function togglePick() {
    if (picking) return void bridge.cancelInspect?.();
    setPicking(true);
    try {
      const pick = await bridge.inspect?.(pickCopy);
      if (pick) onPick(pick);
    } catch {
      // La pagina non si lascia leggere (per esempio un PDF): si torna a prima.
    } finally {
      setPicking(false);
    }
  }

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const url = active?.url ?? "";
  const secure = url.startsWith("https://");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Schede */}
      <div className="flex h-9 shrink-0 items-center gap-1 overflow-x-auto px-2 pt-1" role="tablist">
        {state.tabs.map((tab) => {
          const selected = tab.id === active?.id;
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
                onClick={() => {
                  setStartOpen(false);
                  void bridge.activate(tab.id);
                }}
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
        <button type="button" onClick={() => (renderStart ? setStartOpen(true) : void bridge.newTab())} aria-label={copy.newTab} title={copy.newTab} className={iconBtn}>
          <Plus size={14} />
        </button>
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
            const typed = addressToUrl(draft);
            if (typed) void (startOpen ? bridge.newTab(typed) : bridge.navigate(typed));
            setStartOpen(false);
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
        {bridge.inspect && (
          <button
            type="button"
            onClick={() => void togglePick()}
            disabled={!active || agentActive}
            aria-pressed={picking}
            aria-label={pickCopy.open}
            title={pickCopy.open}
            className={`${iconBtn} ${picking ? "bg-brand-500/15 text-brand-500!" : ""}`}
          >
            <MousePointer2 size={15} />
          </button>
        )}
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
              <div role="menu" className="menu-panel absolute end-0 top-full z-dropdown mt-1 w-56 p-1.5">
                {[
                  { label: copy.newTab, run: () => (renderStart ? setStartOpen(true) : bridge.newTab()) },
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
                    className="menu-row"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {agentActive && (
        <AgentStatusBar
          label={copy.agentActive}
          stopLabel={copy.stop}
          onStop={() => {
            void bridge.stop();
            onStopAgent();
          }}
        />
      )}

      {/* Qui sopra l'app disegna la pagina (vista isolata). */}
      <div ref={contentRef} className={showStart ? "hidden" : "min-h-0 flex-1 bg-white"} />
      {showStart &&
        loaded &&
        renderStart?.((target) => {
          setStartOpen(false);
          void bridge.newTab(target);
        })}
    </div>
  );
}
