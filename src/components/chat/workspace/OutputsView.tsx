"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, Copy, Download, FileCode2, FileText, FolderInput, MessageSquarePlus } from "@/components/icons";

import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { highlightCode, loadHighlighter, type Highlighter } from "@/lib/code-highlight";
import { languageForPath, markApplied, useArtifacts, type Artifact } from "@/lib/workspace/artifacts";
import { lineDiff } from "@/lib/workspace/line-diff";
import type { DesktopFoldersBridge } from "@/types/desktop";
import { iconBtn } from "./shared";

type Copy = ChatToolsCopy["env"] & { back: string };

function timeLabel(ms: number): string {
  return new Date(ms).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function SideBySide({ before, after }: { before: string; after: string }) {
  const rows = useMemo(() => lineDiff(before, after), [before, after]);
  const cell = "whitespace-pre-wrap break-all px-2 align-top";
  const num = "w-8 select-none pe-1 text-end align-top text-[var(--ink-faint)]";
  return (
    <table className="w-full table-fixed border-collapse font-mono text-[11px] leading-5">
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            <td className={num}>{r.leftNo ?? ""}</td>
            <td className={`${cell} ${r.type === "change" && r.left !== null ? "bg-red-500/10 text-red-700 dark:text-red-300" : "text-[var(--ink-muted)]"}`}>
              {r.left ?? ""}
            </td>
            <td className={num}>{r.rightNo ?? ""}</td>
            <td className={`${cell} ${r.type === "change" && r.right !== null ? "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300" : "text-[var(--ink-muted)]"}`}>
              {r.right ?? ""}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Detail({
  artifact,
  copy,
  folders,
  onAsk,
  onBack,
}: {
  artifact: Artifact;
  copy: Copy;
  folders: DesktopFoldersBridge | null;
  onAsk: (text: string) => void;
  onBack: () => void;
}) {
  const [selected, setSelected] = useState(artifact.versions.length - 1);
  const [mode, setMode] = useState<"view" | "diff">("view");
  const [copied, setCopied] = useState(false);
  const [selection, setSelection] = useState("");
  const [hljs, setHljs] = useState<Highlighter | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const index = Math.min(selected, artifact.versions.length - 1);
  const version = artifact.versions[index];
  const previous = index > 0 ? artifact.versions[index - 1] : null;
  const language = artifact.kind === "file" ? languageForPath(artifact.path) : "markdown";

  useEffect(() => {
    void loadHighlighter().then(setHljs);
  }, []);
  const html = useMemo(() => (hljs && language ? highlightCode(hljs, language, version.content) : null), [hljs, language, version.content]);

  // Selezione dentro il contenuto: diventa la citazione della richiesta di modifica.
  useEffect(() => {
    const onSelect = () => {
      const sel = window.getSelection();
      const inside = sel && contentRef.current && sel.anchorNode && contentRef.current.contains(sel.anchorNode);
      setSelection(inside ? sel.toString().trim().slice(0, 4000) : "");
    };
    document.addEventListener("selectionchange", onSelect);
    return () => document.removeEventListener("selectionchange", onSelect);
  }, []);

  const fileName = artifact.path?.split("/").pop() || `${artifact.title.slice(0, 40) || "output"}.md`;
  function download() {
    const url = URL.createObjectURL(new Blob([version.content], { type: "text/plain;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: fileName });
    a.click();
    URL.revokeObjectURL(url);
  }
  async function copyText() {
    await navigator.clipboard.writeText(version.content).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  async function apply() {
    if (!folders?.apply || !artifact.folderId || !artifact.path) return;
    const result = await folders.apply(artifact.folderId, artifact.path).catch(() => ({ applied: 0 }));
    if (result.applied > 0) markApplied(artifact.folderId, artifact.path);
  }
  function ask() {
    const where = artifact.path ? ` (${artifact.path}, v${version.version})` : ` (v${version.version})`;
    onAsk(`> ${selection.split("\n").join("\n> ")}\n\n${where.trim()}: `);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center gap-1 border-b border-line px-2 py-1.5">
        <button type="button" onClick={onBack} aria-label={copy.view} className={iconBtn}>
          <ArrowLeft size={14} />
        </button>
        <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[var(--ink)]" title={artifact.title}>
          {artifact.title}
        </span>
        <button type="button" onClick={() => void copyText()} aria-label={copy.copy} title={copy.copy} className={iconBtn}>
          {copied ? <Check size={13} /> : <Copy size={13} />}
        </button>
        <button type="button" onClick={download} aria-label={copy.download} title={copy.download} className={iconBtn}>
          <Download size={13} />
        </button>
        {artifact.sandbox && folders?.apply && (
          <button
            type="button"
            onClick={() => void apply()}
            className="flex h-7 items-center gap-1 rounded-md bg-emerald-600 px-2 text-[11px] font-bold text-white hover:bg-emerald-500"
          >
            <FolderInput size={12} aria-hidden="true" />
            {copy.applyToFolder}
          </button>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-1 border-b border-line px-2 py-1">
        {artifact.versions.map((v, i) => (
          <button
            key={v.version}
            type="button"
            onClick={() => setSelected(i)}
            aria-pressed={i === index}
            title={`${timeLabel(v.createdAt)} · ${v.agent}`}
            className={`h-6 rounded px-1.5 text-[11px] font-semibold ${i === index ? "surface-tint-soft text-[var(--ink)]" : "text-[var(--ink-muted)]"}`}
          >
            v{v.version}
          </button>
        ))}
        <div className="ms-auto flex gap-1" role="tablist">
          {(["view", "diff"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => setMode(m)}
              className={`h-6 rounded px-2 text-[11px] font-semibold ${mode === m ? "surface-tint-soft text-[var(--ink)]" : "text-[var(--ink-muted)]"}`}
            >
              {m === "view" ? copy.view : copy.diff}
            </button>
          ))}
        </div>
      </div>
      <div ref={contentRef} className="min-h-0 flex-1 overflow-auto">
        {mode === "diff" ? (
          previous ? (
            <SideBySide before={previous.content} after={version.content} />
          ) : (
            <p className="p-3 text-xs text-[var(--ink-muted)]">{copy.firstVersion}</p>
          )
        ) : html ? (
          <pre className="p-3 font-mono text-xs leading-5">
            <code className="hljs" dangerouslySetInnerHTML={{ __html: html }} />
          </pre>
        ) : (
          <pre className="whitespace-pre-wrap p-3 font-mono text-xs leading-5 text-[var(--ink)]">{version.content}</pre>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2 border-t border-line px-3 py-1.5">
        <span className="min-w-0 flex-1 truncate text-[11px] text-[var(--ink-faint)]">{selection ? `“${selection.slice(0, 80)}”` : copy.selectHint}</span>
        <button
          type="button"
          onClick={ask}
          disabled={!selection}
          className="flex h-7 shrink-0 items-center gap-1 rounded-md border border-line px-2 text-[11px] font-semibold text-[var(--ink)] hover:surface-tint-soft-hover disabled:opacity-40"
        >
          <MessageSquarePlus size={12} aria-hidden="true" />
          {copy.askEdit}
        </button>
      </div>
    </div>
  );
}

/**
 * Scheda "Output": file scritti dall'agente e report dei sotto-agenti,
 * versionati. Dettaglio con evidenziazione, diff affiancato rispetto alla
 * versione precedente, Applica alla cartella (se scritto in sandbox), Copia,
 * Scarica e richiesta di modifica sulla parte selezionata.
 */
export default function OutputsView({
  copy,
  folders,
  onAsk,
}: {
  copy: Copy;
  folders: DesktopFoldersBridge | null;
  onAsk: (text: string) => void;
}) {
  const artifacts = useArtifacts();
  const [openKey, setOpenKey] = useState<string | null>(null);
  const open = artifacts.find((a) => a.key === openKey);

  if (open) {
    return <Detail key={open.key} artifact={open} copy={copy} folders={folders} onAsk={onAsk} onBack={() => setOpenKey(null)} />;
  }
  if (artifacts.length === 0) {
    return <p className="p-4 text-sm text-[var(--ink-muted)]">{copy.outputsEmpty}</p>;
  }
  return (
    <ul className="min-h-0 flex-1 overflow-y-auto p-2">
      {artifacts.map((a) => {
        const last = a.versions.at(-1)!;
        const Icon = a.kind === "file" ? FileCode2 : FileText;
        return (
          <li key={a.key}>
            <button
              type="button"
              onClick={() => setOpenKey(a.key)}
              className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-start hover:surface-tint-soft-hover"
            >
              <Icon size={15} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-[var(--ink)]">{a.title}</span>
                <span className="block text-[11px] text-[var(--ink-muted)]">
                  {a.kind === "report" ? copy.report : a.path} · v{last.version} · {timeLabel(last.createdAt)}
                  {a.sandbox ? ` · ${copy.inSandbox}` : ""}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
