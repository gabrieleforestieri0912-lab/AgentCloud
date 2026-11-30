"use client";

import { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Copy,
  Download,
  FileText,
  FolderInput,
  History,
  Maximize2,
  Menu,
  MessageCircle,
  PanelRight,
  Pencil,
  PenLine,
  Pin,
  Plus,
  RefreshCw,
  Share2,
  Shield,
  Trash2,
  X,
} from "lucide-react";

export type EditMode = "editing" | "suggesting";

export type ArtifactActions = {
  onComments?: () => void;
  onHistory?: () => void;
  onShare?: () => void;
  onExport?: () => void;
  onPin?: () => void;
  onRename?: () => void;
  onDuplicate?: () => void;
  onMove?: () => void;
  onRefresh?: () => void;
  onPermissions?: () => void;
  onCloseTab?: () => void;
  onDelete?: () => void;
  onNew?: () => void;
  onExpand?: () => void;
  onPanel?: () => void;
};

export default function ArtifactHeader({
  title = "Prompt di trasformazione: da Destructor Simulator a software professionale (TypeScript)",
  lastEdited = "Ultima modifica: 40 minuti fa",
  mode,
  onModeChange,
  actions = {},
}: {
  title?: string;
  lastEdited?: string;
  mode: EditMode;
  onModeChange: (mode: EditMode) => void;
  actions?: ArtifactActions;
}) {
  const [titleOpen, setTitleOpen] = useState(false);
  const [modeOpen, setModeOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) {
        setTitleOpen(false);
        setModeOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const iconBtn =
    "inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-quiet)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]";

  const run = (fn?: () => void) => {
    setTitleOpen(false);
    fn?.();
  };

  return (
    <div ref={wrap} className="border-b border-line-hair surface-glass-70 backdrop-blur-xl">
      <div className="flex items-center gap-2 px-3 py-2">
        <FileText size={16} className="shrink-0 text-[var(--ink-faint)]" />
        <div className="relative min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setTitleOpen((v) => !v)}
            className="flex w-full items-center gap-1.5 rounded-md px-1 py-0.5 text-left text-sm font-medium text-[var(--ink)] hover:surface-tint-soft-hover"
            aria-expanded={titleOpen}
          >
            <span className="truncate">{title}</span>
            <ChevronDown size={14} className="shrink-0 text-[var(--ink-faint)]" />
          </button>

          {titleOpen && (
            <div className="absolute left-0 top-full z-50 mt-1 w-[320px] overflow-hidden rounded-xl border border-line-hair surface-glass-90 p-1 text-sm shadow-2xl shadow-black/40 backdrop-blur-xl">
              <div className="px-2.5 py-1.5 text-[11px] text-[var(--ink-faint)]">{lastEdited}</div>
              <MenuItem icon={<MessageCircle size={15} />} label="Mostra tutti i commenti" onClick={() => run(actions.onComments)} />
              <MenuItem icon={<History size={15} />} label="Cronologia versioni" onClick={() => run(actions.onHistory)} />
              <Divider />
              <MenuItem icon={<Share2 size={15} />} label="Condividi" onClick={() => run(actions.onShare)} />
              <MenuItem icon={<Download size={15} />} label="Esporta" onClick={() => run(actions.onExport)} />
              <Divider />
              <MenuItem icon={<Pin size={15} />} label="Fissa" onClick={() => run(actions.onPin)} />
              <MenuItem icon={<Pencil size={15} />} label="Rinomina" onClick={() => run(actions.onRename)} />
              <MenuItem icon={<Copy size={15} />} label="Duplica" onClick={() => run(actions.onDuplicate)} />
              <MenuItem icon={<FolderInput size={15} />} label="Sposta in…" onClick={() => run(actions.onMove)} />
              <MenuItem icon={<RefreshCw size={15} />} label="Aggiorna" onClick={() => run(actions.onRefresh)} />
              <MenuItem icon={<Shield size={15} />} label="Autorizzazioni" onClick={() => run(actions.onPermissions)} />
              <Divider />
              <MenuItem icon={<X size={15} />} label="Chiudi scheda" onClick={() => run(actions.onCloseTab)} />
              <MenuItem icon={<Trash2 size={15} />} label="Elimina" tone="danger" onClick={() => run(actions.onDelete)} />
            </div>
          )}
        </div>

        <button type="button" onClick={actions.onNew} className={iconBtn} aria-label="Nuovo">
          <Plus size={16} />
        </button>
        <button type="button" onClick={actions.onExpand} className={iconBtn} aria-label="Espandi">
          <Maximize2 size={15} />
        </button>
        <button type="button" onClick={actions.onPanel} className={iconBtn} aria-label="Pannello">
          <PanelRight size={15} />
        </button>
        {actions.onCloseTab && (
          <button type="button" onClick={actions.onCloseTab} className={iconBtn} aria-label="Chiudi">
            <X size={16} />
          </button>
        )}
      </div>

      <div className="flex items-center justify-between px-2 pb-2">
        <button type="button" className={iconBtn} aria-label="Menu">
          <Menu size={16} />
        </button>

        <div className="flex items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setModeOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-md border border-line surface-tint px-2.5 py-1 text-sm font-medium text-[var(--ink)]"
              aria-expanded={modeOpen}
            >
              {mode === "editing" ? <Pencil size={13} /> : <PenLine size={13} />}
              {mode === "editing" ? "Modifica" : "Suggerisci"}
              <ChevronDown size={12} className="text-[var(--ink-faint)]" />
            </button>

            {modeOpen && (
              <div className="absolute right-0 top-full z-50 mt-1 w-[260px] overflow-hidden rounded-xl border border-line-hair surface-glass-90 p-1 shadow-2xl shadow-black/40 backdrop-blur-xl">
                <ModeItem
                  active={mode === "editing"}
                  icon={<Pencil size={15} />}
                  title="Editing"
                  subtitle="Change the text directly"
                  onClick={() => {
                    onModeChange("editing");
                    setModeOpen(false);
                  }}
                />
                <ModeItem
                  active={mode === "suggesting"}
                  icon={<PenLine size={15} />}
                  title="Suggesting"
                  subtitle="Your edits become suggestions"
                  onClick={() => {
                    onModeChange("suggesting");
                    setModeOpen(false);
                  }}
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={actions.onShare}
            className="inline-flex items-center gap-1.5 rounded-md border border-line surface-tint px-2.5 py-1 text-sm font-medium text-[var(--ink)] hover:surface-tint-soft-hover"
          >
            <Share2 size={14} />
            Condividi
          </button>
        </div>
      </div>
    </div>
  );
}

function MenuItem({
  icon,
  label,
  tone,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  tone?: "danger";
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm transition-colors hover:surface-tint-soft-hover ${
        tone === "danger" ? "text-red-400" : "text-[var(--ink-quiet)]"
      }`}
    >
      <span className="text-[var(--ink-faint)]">{icon}</span>
      {label}
    </button>
  );
}

function ModeItem({
  icon,
  title,
  subtitle,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-start gap-2.5 rounded-md px-2.5 py-2 text-left hover:surface-tint-soft-hover"
    >
      <span className="mt-0.5 text-[var(--ink-faint)]">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-[var(--ink)]">{title}</span>
        <span className="block text-xs text-[var(--ink-faint)]">{subtitle}</span>
      </span>
      {active && <span className="text-[var(--ink)]">✓</span>}
    </button>
  );
}

function Divider() {
  return <div className="my-1 h-px bg-line" />;
}