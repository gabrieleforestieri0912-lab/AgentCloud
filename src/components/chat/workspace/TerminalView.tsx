"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, SquareTerminal, X } from "@/components/icons";
import "@xterm/xterm/css/xterm.css";

import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import type { DesktopTerminalBridge, DesktopTerminalSession } from "@/types/desktop";
import { AgentStatusBar, iconBtn } from "./shared";

/**
 * Terminali veri (PTY nell'app desktop) condivisi tra utente e agente:
 * xterm.js disegna l'output con i colori e manda i tasti dell'utente.
 * Quando l'agente lancia un comando la vista passa alla sua sessione.
 */
export default function TerminalView({
  bridge,
  copy,
  folderId,
  onStopAgent,
}: {
  bridge: DesktopTerminalBridge;
  copy: ChatToolsCopy["workspace"];
  /** Cartella collegata: i nuovi terminali partono lì. */
  folderId: string | null;
  onStopAgent: () => void;
}) {
  const [sessions, setSessions] = useState<DesktopTerminalSession[] | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const created = useRef(false);

  const live = (sessions ?? []).filter((s) => !s.exited || s.id === activeId);
  const busy = live.find((s) => s.busy);
  const current = live.find((s) => s.id === activeId) ?? live[0] ?? null;

  useEffect(() => {
    let alive = true;
    bridge.state().then((s) => alive && setSessions(s.sessions)).catch(() => alive && setSessions([]));
    const off = bridge.onState((s) => setSessions(s.sessions));
    return () => {
      alive = false;
      off();
    };
  }, [bridge]);

  // Segue l'agente: la sessione su cui parte un comando diventa quella visibile.
  const busyId = busy?.id ?? null;
  const [followed, setFollowed] = useState<string | null>(null);
  if (busyId !== followed) {
    setFollowed(busyId);
    if (busyId) setActiveId(busyId);
  }

  // Aperto dall'utente senza terminali: ne apre uno, come un terminale vero.
  useEffect(() => {
    if (sessions && sessions.length === 0 && !created.current) {
      created.current = true;
      void bridge.create(folderId).then(setActiveId);
    }
  }, [sessions, bridge, folderId]);

  const currentId = current?.id ?? null;
  useEffect(() => {
    const host = hostRef.current;
    if (!host || !currentId) return;
    let disposed = false;
    let cleanup = () => {};
    void (async () => {
      const [{ Terminal }, { FitAddon }] = await Promise.all([import("@xterm/xterm"), import("@xterm/addon-fit")]);
      if (disposed) return;
      const term = new Terminal({
        fontSize: 13,
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
        cursorBlink: true,
        scrollback: 5000,
        theme: { background: "#0b0b0f" },
      });
      const fit = new FitAddon();
      term.loadAddon(fit);
      term.open(host);
      // IPC ordinato: ciò che arriva prima della risposta di buffer() è già dentro il buffer.
      let ready = false;
      const offData = bridge.onData((id, data) => {
        if (ready && id === currentId) term.write(data);
      });
      const input = term.onData((data) => void bridge.write(currentId, data));
      const resize = () => {
        try {
          fit.fit();
          void bridge.resize(currentId, term.cols, term.rows);
        } catch {
          // host nascosto (altra scheda): nessuna misura valida
        }
      };
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      term.write(await bridge.buffer(currentId));
      ready = true;
      resize();
      term.focus();
      cleanup = () => {
        ro.disconnect();
        offData();
        input.dispose();
        term.dispose();
      };
      if (disposed) cleanup();
    })();
    return () => {
      disposed = true;
      cleanup();
    };
  }, [bridge, currentId]);

  const ownerLabel = (owner: string) => (owner === "user" ? copy.ownerUser : owner === "main" ? copy.ownerAgent : owner);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-9 shrink-0 items-center gap-1 overflow-x-auto border-b border-line px-2" role="tablist">
        {live.map((s) => {
          const selected = s.id === current?.id;
          return (
            <div
              key={s.id}
              className={`flex h-7 min-w-0 max-w-[12rem] shrink items-center gap-1.5 rounded-md ps-2 pe-1 text-xs ${
                selected ? "surface-tint-soft text-[var(--ink)]" : "text-[var(--ink-muted)] hover:surface-tint-soft-hover"
              }`}
            >
              <button type="button" role="tab" aria-selected={selected} onClick={() => setActiveId(s.id)} className="flex min-w-0 flex-1 items-center gap-1.5">
                <SquareTerminal size={13} className="shrink-0" aria-hidden="true" />
                <span className="truncate">{s.title}</span>
                <span className="shrink-0 rounded bg-[var(--ink)]/10 px-1 text-[10px]">{ownerLabel(s.owner)}</span>
                {s.busy && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand)]" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={() => void bridge.close(s.id)}
                aria-label={copy.closeTerminal}
                title={copy.closeTerminal}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded opacity-60 hover:opacity-100 hover:surface-tint-soft-hover"
              >
                <X size={11} />
              </button>
            </div>
          );
        })}
        <button
          type="button"
          onClick={() => void bridge.create(folderId).then(setActiveId)}
          aria-label={copy.newTerminal}
          title={copy.newTerminal}
          className={iconBtn}
        >
          <Plus size={14} />
        </button>
      </div>
      {busy && (
        <AgentStatusBar
          label={copy.agentCommand}
          stopLabel={copy.stopAll}
          onStop={() => {
            void bridge.stop();
            onStopAgent();
          }}
        />
      )}
      <div className="min-h-0 flex-1 bg-[#0b0b0f] p-2">
        <div ref={hostRef} className="h-full w-full" />
      </div>
    </div>
  );
}
