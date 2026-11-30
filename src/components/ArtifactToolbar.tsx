"use client";

import { useEffect, useRef, useState } from "react";
import {
  Calendar,
  Circle,
  Code,
  Image as ImageIcon,
  List,
  ListChecks,
  ListOrdered,
  ListTree,
  Minus,
  MoveHorizontal,
  MoreHorizontal,
  Quote,
  SquareCheck,
  Table,
  Type,
} from "lucide-react";

export type ArtifactInsert =
  | "bulleted"
  | "numbered"
  | "quote"
  | "code"
  | "divider"
  | "toc"
  | "date"
  | "wide";

export default function ArtifactToolbar({
  words = 3158,
  chars = 22_809,
  onText,
  onTable,
  onImage,
  onChecklist,
  onTask,
  onChat,
  onInsert,
  chatLabel = "Chat",
}: {
  words?: number;
  chars?: number;
  onText?: () => void;
  onTable?: () => void;
  onImage?: () => void;
  onChecklist?: () => void;
  onTask?: () => void;
  onChat?: () => void;
  onInsert?: (kind: ArtifactInsert) => void;
  chatLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const iconBtn =
    "inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-quiet)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]";

  const insert = (kind: ArtifactInsert) => {
    setOpen(false);
    onInsert?.(kind);
  };

  return (
    <div ref={wrap} className="relative inline-flex">
      <div
        role="toolbar"
        aria-label="Strumenti artefatto"
        className="inline-flex items-center gap-0.5 rounded-full border border-line-hair surface-glass-60 px-1.5 py-1 shadow-xl shadow-black/30 backdrop-blur-xl"
      >
        <button type="button" onClick={onText} className={iconBtn} aria-label="Testo">
          <Type size={16} strokeWidth={1.75} />
        </button>

        <span className="mx-1 h-5 w-px bg-line" aria-hidden />

        <button type="button" onClick={onTable} className={iconBtn} aria-label="Tabella">
          <Table size={16} strokeWidth={1.75} />
        </button>
        <button type="button" onClick={onImage} className={iconBtn} aria-label="Immagine">
          <ImageIcon size={16} strokeWidth={1.75} />
        </button>
        <button type="button" onClick={onChecklist} className={iconBtn} aria-label="Checklist">
          <ListChecks size={16} strokeWidth={1.75} />
        </button>
        <button type="button" onClick={onTask} className={iconBtn} aria-label="Attività">
          <SquareCheck size={16} strokeWidth={1.75} />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className={`${iconBtn} ${open ? "surface-tint-soft-hover text-[var(--ink)]" : ""}`}
            aria-label="Altro"
            aria-expanded={open}
          >
            <MoreHorizontal size={16} strokeWidth={1.75} />
          </button>

          {open && (
            <div className="absolute bottom-full left-1/2 z-50 mb-2 w-[260px] -translate-x-1/2 overflow-hidden rounded-xl border border-line-hair surface-glass-90 p-1 text-sm shadow-2xl shadow-black/40 backdrop-blur-xl">
              <div className="px-2.5 pb-2 pt-1.5 text-[11px] leading-4 text-[var(--ink-faint)]">
                {words.toLocaleString("it-IT")} parole in
                <br />
                questa scheda
                <br />
                {chars.toLocaleString("it-IT")} caratteri
              </div>
              <Divider />
              <MenuRow icon={<List size={15} />} label="Elenco puntato" onClick={() => insert("bulleted")} />
              <MenuRow icon={<ListOrdered size={15} />} label="Elenco numerato" onClick={() => insert("numbered")} />
              <Divider />
              <MenuRow icon={<Quote size={15} />} label="Citazione" onClick={() => insert("quote")} />
              <MenuRow icon={<Code size={15} />} label="Blocco di codice" onClick={() => insert("code")} />
              <MenuRow icon={<Minus size={15} />} label="Divisore" onClick={() => insert("divider")} />
              <MenuRow icon={<ListTree size={15} />} label="Sommario" onClick={() => insert("toc")} />
              <Divider />
              <MenuRow icon={<Calendar size={15} />} label="Data" onClick={() => insert("date")} />
              <Divider />
              <MenuRow icon={<MoveHorizontal size={15} />} label="Allarga pagina" onClick={() => insert("wide")} />
            </div>
          )}
        </div>

        <span className="mx-1 h-5 w-px bg-line" aria-hidden />

        <button type="button" onClick={onChat} className={iconBtn} aria-label={chatLabel}>
          <Circle size={16} strokeWidth={1.75} fill="currentColor" />
        </button>
        <span className="pe-2 ps-1 text-sm font-medium text-[var(--ink-faint)]">{chatLabel}</span>
      </div>
    </div>
  );
}

function MenuRow({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm text-[var(--ink-quiet)] transition-colors hover:surface-tint-soft-hover"
    >
      <span className="text-[var(--ink-faint)]">{icon}</span>
      {label}
    </button>
  );
}

function Divider() {
  return <div className="my-1 h-px bg-line" />;
}