"use client";

import { t as fill } from "@/lib/i18n/interpolate";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
 ArrowDownUp,
 Check,
 ChevronLeft,
 Copy,
 Download,
 FileText,
 MoreHorizontal,
 X,
 WrapText,
} from "@/components/icons";
import WidgetCard from "@/components/dashboard/WidgetCard";
import { DATE_LOCALES } from "@/lib/i18n/constants";
import { dashboardWidgetsCopy } from "@/lib/i18n/dashboard-widgets";
import { useLanguage } from "./LanguageProvider";
import { copyToClipboard, downloadTextFile } from "@/lib/chat-files-client";
import {
 byteLength,
 compareCells,
 countLines,
 currentVersion,
 exportFileName,
 formatBytes,
 hardenHtmlDocument,
 parseCsv,
 sanitizeSvg,
 toPlainText,
 type ChatFileRecord,
} from "@/lib/chat-files";
import { highlightCode, loadHighlighter, type Highlighter } from "@/lib/code-highlight";
import ImageView from "./chat/ImageView";
import VideoView from "./chat/VideoView";
import { imageOf, videoDetails, videoOf } from "@/lib/video/artifact";
import MarkdownText from "./MarkdownText";

/**
 * "File generati" in dashboard: elenco dei file prodotti in chat, filtrabile
 * per agente e per data, con anteprima e download. Non dipende dalla
 * cronologia localStorage: legge da /api/chat/files.
 */

type Range = "7" | "30" | "all";

interface Row extends ChatFileRecord {
 agentSlug?: string;
}

function withinRange(iso: string, range: Range): boolean {
 if (range === "all") return true;
 const then = Date.now() - Number(range) * 24 * 60 * 60 * 1000;
 return new Date(iso).getTime() >= then;
}

function CodeBlockView({ language, content, wrap }: { language?: string; content: string; wrap: boolean }) {
 const labels = useLanguage().dict.chat.files;
 const [copied, setCopied] = useState(false);
 const [hljs, setHljs] = useState<Highlighter | null>(null);
 useEffect(() => {
 let alive = true;
 void loadHighlighter().then((h) => {
 if (alive && h) setHljs(h);
 });
 return () => {
 alive = false;
 };
 }, []);
 const html = useMemo(
 () => (hljs ? highlightCode(hljs, language ?? "", content) : null),
 [hljs, language, content],
 );
 const lines = useMemo(() => content.replace(/\n$/, "").split("\n"), [content]);
 return (
 <div className="overflow-hidden rounded-xl border border-line surface-base">
 <div className="flex items-center justify-between border-b border-line surface-tint px-3 py-1.5">
 <span className="text-[11px] font-bold text-[var(--ink-faint)]">
 {language || "code"}
 </span>
 <button
 type="button"
 onClick={() =>
 void copyToClipboard(content).then((ok) => {
 if (!ok) return;
 setCopied(true);
 setTimeout(() => setCopied(false), 2000);
 })
 }
 className="inline-flex items-center gap-1.5 rounded-md border border-line surface-tint px-2 py-1 text-[11px] font-bold text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
 {copied ? labels.copied : labels.copy}
 </button>
 </div>
 <div className="flex overflow-auto">
 <div
 aria-hidden="true"
 className="shrink-0 select-none border-e border-line-hair py-3 pe-2.5 ps-3 text-end font-mono text-xs leading-relaxed text-[var(--ink-faint)] tabular-nums"
 >
 {lines.map((_, i) => (
 <div key={i}>{i + 1}</div>
 ))}
 </div>
 <pre
 className={`min-w-0 flex-1 py-3 pe-3 text-xs leading-relaxed text-brand-100 ${
 wrap ? "whitespace-pre-wrap break-words" : "overflow-x-auto"
 }`}
 >
 {html !== null ? (
 <code className="hljs" dangerouslySetInnerHTML={{ __html: html }} />
 ) : (
 <code>{content}</code>
 )}
 </pre>
 </div>
 </div>
 );
}

function CsvBlock({ content }: { content: string }) {
 const table = useMemo(() => parseCsv(content), [content]);
 const [sort, setSort] = useState<{ col: number; asc: boolean } | null>(null);
 const rows = useMemo(() => {
 if (!sort) return table.rows;
 const copy = [...table.rows];
 copy.sort((a, b) => {
 const res = compareCells(a[sort.col] ?? "", b[sort.col] ?? "");
 return sort.asc ? res : -res;
 });
 return copy;
 }, [table.rows, sort]);
 if (!table.headers.length) return <p className="p-4 text-sm text-[var(--ink-faint)]">—</p>;
 return (
 <div className="max-h-full overflow-auto rounded-xl border border-line">
 <table className="w-full border-collapse text-start text-xs">
 <thead className="sticky top-0 z-content surface-raised">
 <tr>
 {table.headers.map((h, i) => (
 <th
 key={`${h}-${i}`}
 scope="col"
 aria-sort={sort?.col === i ? (sort.asc ? "ascending" : "descending") : "none"}
 >
 <button
 type="button"
 onClick={() =>
 setSort((s) => (s?.col === i ? { col: i, asc: !s.asc } : { col: i, asc: true }))
 }
 className="flex w-full items-center gap-1 border-b border-line px-3 py-2 font-bold text-[var(--ink-quiet)] hover:surface-tint-hover hover:text-[var(--ink)]"
 >
 <span className="truncate">{h}</span>
 <ArrowDownUp size={10} className={sort?.col === i ? "text-brand-300" : "text-[var(--ink-faint)]"} />
 </button>
 </th>
 ))}
 </tr>
 </thead>
 <tbody>
 {rows.map((row, r) => (
 <tr key={r} className="border-b border-line-hair last:border-0 hover:surface-tint-quiet-hover">
 {row.map((cell, c) => (
 <td key={c} className="px-3 py-1.5 align-top text-[var(--ink-quiet)]">
 {cell}
 </td>
 ))}
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 );
}

/** Dettaglio + anteprima del file. Montato con key={slug}: stato nuovo a ogni file. */
function FileDetail({ row, onClose }: { row: Row; onClose: () => void }) {
 const { dict } = useLanguage();
 const labels = dict.chat.files;
 const [tab, setTab] = useState<"preview" | "code">("preview");
 const [menuOpen, setMenuOpen] = useState(false);
 const [wrap, setWrap] = useState(false);
 const content = currentVersion(row).content;
 const video = videoOf(row);
 const image = imageOf(row);

 useEffect(() => {
 const onKey = (e: KeyboardEvent) => {
 if (e.key === "Escape") onClose();
 };
 window.addEventListener("keydown", onKey);
 return () => window.removeEventListener("keydown", onKey);
 }, [onClose]);

 const codeLanguage =
 row.type === "markdown" ? "markdown" : row.type === "html" ? "xml" : row.language;

 return (
 <div className="mt-4 rounded-xl border border-line surface-base">
 <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
 <button
 type="button"
 onClick={onClose}
 aria-label={labels.back}
 className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line surface-tint text-[var(--ink-quiet)] hover:text-[var(--ink)]"
 >
 <ChevronLeft size={15} />
 </button>
 <span className="min-w-0 flex-1 truncate text-sm font-bold text-[var(--ink)]">
 {row.title || row.name}
 </span>
 {!video && !image && (
 <>
 <div className="flex rounded-full border border-line surface-tint p-0.5">
 <button
 type="button"
 onClick={() => setTab("preview")}
 aria-pressed={tab === "preview"}
 className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
 tab === "preview" ? "bg-[var(--ink)] text-[var(--card)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
 }`}
 >
 {labels.preview}
 </button>
 <button
 type="button"
 onClick={() => setTab("code")}
 aria-pressed={tab === "code"}
 className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
 tab === "code" ? "bg-[var(--ink)] text-[var(--card)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
 }`}
 >
 {labels.code}
 </button>
 </div>
 <button
 type="button"
 onClick={() => void copyToClipboard(content)}
 aria-label={labels.copy}
 className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line surface-tint text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <Copy size={14} />
 </button>
 <button
 type="button"
 onClick={() => downloadTextFile(row.name, content, row.type)}
 aria-label={labels.download}
 className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line surface-tint text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <Download size={14} />
 </button>
 <div className="relative">
 <button
 type="button"
 onClick={() => setMenuOpen((v) => !v)}
 aria-label={labels.downloadAs}
 aria-expanded={menuOpen}
 className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line surface-tint text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <MoreHorizontal size={14} />
 </button>
 {menuOpen && (
 <>
 <button
 type="button"
 tabIndex={-1}
 aria-label={labels.close}
 onClick={() => setMenuOpen(false)}
 className="fixed inset-0 z-content cursor-default"
 />
 <div className="menu-panel absolute end-0 top-9 z-sticky w-56 p-1.5">
 {(["md", "html", "txt"] as const).map((format) => (
 <button
 key={format}
 type="button"
 onClick={() => {
 downloadTextFile(
 exportFileName(row, format),
 format === "txt" ? toPlainText(row, content) : content,
 format,
 );
 setMenuOpen(false);
 }}
 className="menu-row"
 >
 <Download />
 <span className="truncate">{exportFileName(row, format)}</span>
 </button>
 ))}
 </div>
 </>
 )}
 </div>
 </>
 )}
 <button
 type="button"
 onClick={onClose}
 aria-label={labels.close}
 className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-line surface-tint text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <X size={14} />
 </button>
 </div>

 <div className="max-h-[420px] overflow-auto p-3">
 {video ? (
 <VideoView key={video.path} video={video} />
 ) : image ? (
 <ImageView key={image.path} image={image} title={row.title || row.name} />
 ) : !content.trim() ? (
 <p className="p-4 text-sm text-[var(--ink-faint)]">{labels.empty}</p>
 ) : tab === "code" ? (
 <CodeBlockView language={codeLanguage} content={content} wrap={wrap} />
 ) : row.type === "markdown" ? (
 <div className="text-sm leading-relaxed text-[var(--ink)]">
 <MarkdownText text={content} />
 </div>
 ) : row.type === "html" ? (
 <iframe
 title={labels.preview}
 srcDoc={hardenHtmlDocument(content)}
 sandbox="allow-scripts"
 referrerPolicy="no-referrer"
 className="h-[420px] w-full rounded-xl border border-line bg-white"
 />
 ) : row.type === "csv" ? (
 <CsvBlock content={content} />
 ) : row.type === "svg" ? (
 <div
 className="overflow-auto rounded-xl border border-line surface-tint-panel p-4"
 dangerouslySetInnerHTML={{ __html: sanitizeSvg(content) }}
 />
 ) : row.type === "text" ? (
 <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-[var(--ink)]">
 {content}
 </pre>
 ) : (
 <CodeBlockView language={row.language} content={content} wrap={wrap} />
 )}
 </div>

 {row.type === "code" && (
 <div className="border-t border-line px-3 py-2">
 <button
 type="button"
 onClick={() => setWrap((v) => !v)}
 aria-pressed={wrap}
 className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold ${
 wrap
 ? "border-brand-500/40 bg-brand-500/10 text-brand-200"
 : "border-line surface-tint text-[var(--ink-muted)] hover:text-[var(--ink)]"
 }`}
 >
 <WrapText size={11} />
 Wrap
 </button>
 </div>
 )}
 </div>
 );
}

export interface GeneratedFilesPanelProps {
 /** Slug dell'agente: mostra solo i file di quell'agente. */
 agentSlug?: string;
}

export default function GeneratedFilesPanel({ agentSlug }: GeneratedFilesPanelProps) {
 const { dict, locale } = useLanguage();
 const labels = dict.chat.files;
 const copy = dashboardWidgetsCopy(locale);
 const days = new Intl.NumberFormat(DATE_LOCALES[locale], { style: "unit", unit: "day", unitDisplay: "long" });
 const [rows, setRows] = useState<Row[] | null>(null);
 const [failed, setFailed] = useState(false);
 const [range, setRange] = useState<Range>("30");
 const [open, setOpen] = useState<string | null>(null);

 const load = useCallback(async () => {
 setFailed(false);
 try {
 const query = agentSlug ? `?agent=${encodeURIComponent(agentSlug)}` : "";
 const res = await fetch(`/api/chat/files${query}`);
 if (!res.ok) throw new Error(String(res.status));
 const data = (await res.json()) as { files?: Row[] };
 setRows(data.files ?? []);
 } catch {
 setFailed(true);
 }
 }, [agentSlug]);

 useEffect(() => {
 // Init in microtask: niente setState sincrono dentro l'effetto.
 queueMicrotask(() => {
 void load();
 });
 }, [load]);

 const visible = useMemo(() => (rows ?? []).filter((r) => withinRange(r.created_at, range)), [rows, range]);
 const selected = useMemo(() => visible.find((r) => r.slug === open) ?? null, [visible, open]);

 return (
 <WidgetCard
 title={copy.files}
 action={
 <div className="flex rounded-full border border-line surface-tint p-0.5 text-xs font-semibold">
 {(["7", "30", "all"] as Range[]).map((r) => (
 <button
 key={r}
 type="button"
 onClick={() => setRange(r)}
 aria-pressed={range === r}
 className={`rounded-full px-2.5 py-1 transition-colors ${
 range === r ? "bg-[var(--ink)] text-[var(--card)]" : "text-[var(--ink-muted)] hover:text-[var(--ink)]"
 }`}
 >
 {r === "all" ? copy.allTime : days.format(Number(r))}
 </button>
 ))}
 </div>
 }
 >
 {failed ? (
 <p role="alert" className="text-sm text-[var(--ink-muted)]">
 {copy.filesError}{" "}
 <button type="button" onClick={() => void load()} className="font-semibold text-[var(--ink)] underline underline-offset-2">
 {labels.retry}
 </button>
 </p>
 ) : rows === null ? (
 <div className="space-y-2" aria-hidden="true">
 {[0, 1, 2].map((i) => (
 <div key={i} className="h-12 animate-pulse rounded-lg surface-tint" />
 ))}
 </div>
 ) : visible.length === 0 ? (
 <p className="text-sm text-[var(--ink-muted)]">{labels.noFiles}</p>
 ) : (
 <ul className="max-h-96 divide-y divide-[var(--line)] overflow-y-auto">
 {visible.map((row) => {
 const video = videoOf(row);
 return (
 <li
 key={row.slug}
 className="flex items-center gap-3 py-2.5"
 >
 <FileText size={14} className="shrink-0 text-[var(--ink-faint)]" />
 <button
 type="button"
 onClick={() => setOpen(row.slug === open ? null : row.slug)}
 className="min-w-0 flex-1 text-start"
 >
 <span className="block truncate text-sm font-semibold text-[var(--ink)]">
 {row.title || row.name}
 </span>
 <span className="block truncate text-xs text-[var(--ink-muted)]">
 {row.name} ·{" "}
 {video
 ? videoDetails(video)
 : `${fill(labels.lines, { n: countLines(currentVersion(row).content) })} · ${formatBytes(byteLength(currentVersion(row).content))}`}
 </span>
 </button>
 {row.currentVersion > 1 && (
 <span className="shrink-0 rounded-full surface-tint-soft px-1.5 py-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
 v{row.currentVersion}
 </span>
 )}
 {/* Un video si scarica dal suo lettore, aprendo la riga. */}
 {!video && (
 <button
 type="button"
 onClick={() => downloadTextFile(row.name, currentVersion(row).content, row.type)}
 aria-label={`${labels.download}: ${row.name}`}
 className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-line surface-tint text-[var(--ink-quiet)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <Download size={14} />
 </button>
 )}
 </li>
 );
 })}
 </ul>
 )}

 {selected && <FileDetail key={selected.slug} row={selected} onClose={() => setOpen(null)} />}
 </WidgetCard>
 );
}