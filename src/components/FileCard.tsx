"use client";

import { t as fill } from "@/lib/i18n/interpolate";
import { memo, useMemo, useState } from "react";
import {
 AlertTriangle,
 Check,
 Clapperboard,
 Download,
 FileCode2,
 FileSpreadsheet,
 FileText,
 GitFork,
 Globe,
 Image as ImageIcon,
 Loader2,
 RefreshCw,
 Shapes,
} from "@/components/icons";
import InstallAppButton from "./InstallAppButton";
import { useLanguage } from "./LanguageProvider";
import { isInstallable } from "@/lib/artifact-apps-client";
import { downloadTextFile, triggerBlobDownload } from "@/lib/chat-files-client";
import { imageOf, videoDetails, videoOf } from "@/lib/video/artifact";
import { fetchMedia } from "@/lib/workspace/media-client";
import {
 MAX_FILE_BYTES,
 byteLength,
 countLines,
 formatBytes,
 type ChatFileRecord,
 type ChatFileType,
} from "@/lib/chat-files";

/**
 * Card file in fondo al messaggio.
 *
 * Click sulla card (fuori da "Scarica") apre il pannello di anteprima; il
 * bottone scarica direttamente il file senza aprire nulla. La card è
 * focusabile e si apre con Invio/Spazio.
 */

const ICONS: Record<ChatFileType, typeof FileText> = {
 markdown: FileText,
 html: Globe,
 code: FileCode2,
 csv: FileSpreadsheet,
 svg: ImageIcon,
 mermaid: GitFork,
 video: Clapperboard,
 image: ImageIcon,
 text: FileText,
 board: Shapes,
};

const TYPE_LABEL: Record<ChatFileType, string> = {
 markdown: "Markdown",
 html: "HTML",
 code: "Codice",
 csv: "CSV",
 svg: "SVG",
 mermaid: "Diagramma",
 video: "Video",
 image: "Immagine",
 text: "Testo",
 board: "Lavagna",
};

export interface FileCardProps {
 record: ChatFileRecord;
 /** true mentre il modello sta ancora scrivendo il contenuto. */
 streaming?: boolean;
 onOpen?: (slug: string) => void;
 /** Riprova: chiede al modello di rigenerare il file interrotto. */
 onRetry?: (record: ChatFileRecord) => void;
 disabled?: boolean;
 /** Chiave dell'app installabile; assente = niente "Installa come App". */
 appKey?: string;
}

function FileCard({ record, streaming = false, onOpen, onRetry, disabled, appKey }: FileCardProps) {
 const { dict } = useLanguage();
 const labels = dict.chat.files;
 const [downloaded, setDownloaded] = useState(false);

 const content = record.versions[record.versions.length - 1]?.content ?? "";
 const video = videoOf(record);
 const image = imageOf(record);
 const media = video ?? image;
 const [fetching, setFetching] = useState(false);
 const shownVersion = video?.version ?? record.currentVersion;
 const lines = useMemo(() => countLines(content), [content]);
 const tooLarge = byteLength(content) > MAX_FILE_BYTES;
 const Icon = ICONS[record.type] ?? FileText;
 const incomplete = tooLarge || record.versions.length === 0;

 const handleDownload = (event: React.MouseEvent) => {
 event.stopPropagation();
 if (tooLarge) return;
 if (media) {
 if (fetching) return;
 setFetching(true);
 fetchMedia(media)
 .then((blob) => triggerBlobDownload(blob, record.name))
 // Il pannello spiega perché il video non si apre.
 .catch(() => onOpen?.(record.slug))
 .finally(() => setFetching(false));
 return;
 }
 downloadTextFile(record.name, content, record.type);
 setDownloaded(true);
 setTimeout(() => setDownloaded(false), 2000);
 };

 return (
 <div className="mt-3 max-w-[480px]">
 <div
 role={onOpen && !incomplete ? "button" : undefined}
 tabIndex={onOpen && !incomplete ? 0 : undefined}
 aria-label={`${labels.open}: ${record.title || record.name}`}
 aria-disabled={incomplete || undefined}
 onClick={() => {
 if (onOpen && !incomplete) onOpen(record.slug);
 }}
 onKeyDown={(e) => {
 if (!onOpen || incomplete) return;
 if (e.key === "Enter" || e.key === " ") {
 e.preventDefault();
 onOpen(record.slug);
 }
 }}
 className={`group flex w-full items-center gap-3 rounded-xl border border-line surface-glass-70 p-3 text-start transition-colors ${
 incomplete ? "border-amber-500/30" : "hover:border-line-strong-hover hover:surface-hover-sunken-glass"
 } ${onOpen && !incomplete ? "cursor-pointer" : ""} ${
 disabled ? "pointer-events-none opacity-60" : ""
 } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/60`}
 >
 <span
 className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line ${
 incomplete ? "bg-amber-500/10 text-amber-400" : "bg-brand-500/10 text-brand-300"
 }`}
 >
 <Icon size={16} />
 </span>

 <span className="min-w-0 flex-1">
 <span className="flex items-center gap-2">
 <span className="truncate text-sm font-semibold text-[var(--ink)]">
 {record.title || record.name}
 </span>
 {shownVersion > 1 && (
 <span className="shrink-0 rounded-full bg-purple-500/15 px-1.5 py-0.5 text-[10px] font-bold text-purple-300">
 v{shownVersion}
 </span>
 )}
 </span>
 <span className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-[var(--ink-faint)]">
 <span className="truncate">{record.name}</span>
 {video ? (
 <>
 <span aria-hidden="true">·</span>
 <span>{videoDetails(video)}</span>
 </>
 ) : !image && lines > 0 && (
 <>
 <span aria-hidden="true">·</span>
 <span>
 {fill(labels.lines, { n: lines })}
 </span>
 </>
 )}
 {!video && (
 <>
 <span aria-hidden="true">·</span>
 <span>{TYPE_LABEL[record.type] ?? record.type}</span>
 </>
 )}
 {content && !video && (
 <>
 <span aria-hidden="true">·</span>
 <span>{formatBytes(image?.bytes ?? byteLength(content))}</span>
 </>
 )}
 </span>
 <span className="mt-1 flex items-center gap-1.5 text-[11px]">
 {streaming ? (
 <span className="inline-flex items-center gap-1 text-brand-300">
 <Loader2 size={10} className="animate-spin" />
 {labels.creating}
 </span>
 ) : tooLarge ? (
 <span className="inline-flex items-center gap-1 text-amber-400">
 <AlertTriangle size={10} />
 {labels.tooLarge}
 </span>
 ) : record.updated ? (
 <span className="inline-flex items-center gap-1 text-purple-300">
 <Check size={10} />
 {labels.updated} · v{record.currentVersion}
 </span>
 ) : (
 <span className="inline-flex items-center gap-1 text-emerald-400">
 <Check size={10} />
 {labels.ready}
 </span>
 )}
 </span>
 </span>

 {tooLarge ? (
 onRetry && (
 <button
 type="button"
 onClick={(e) => {
 e.stopPropagation();
 onRetry(record);
 }}
 className="shrink-0 inline-flex items-center gap-1 rounded-full border border-line surface-tint px-2.5 py-1 text-[11px] font-bold text-[var(--ink-emphasis)] transition-colors hover:surface-tint-soft-hover"
 >
 <RefreshCw size={11} />
 {labels.retry}
 </button>
 )
 ) : (
 <button
 type="button"
 onClick={handleDownload}
 disabled={streaming}
 aria-label={`${labels.download}: ${record.name}`}
 className="shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-full border border-line surface-tint text-[var(--ink-quiet)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] disabled:opacity-40"
 >
 {fetching ? (
 <Loader2 size={14} className="animate-spin motion-reduce:animate-none" />
 ) : downloaded ? (
 <Check size={14} className="text-emerald-400" />
 ) : (
 <Download size={14} />
 )}
 </button>
 )}
 </div>
 {appKey && !streaming && !incomplete && isInstallable(record) && (
 <InstallAppButton sourceKey={appKey} record={record} />
 )}
 </div>
 );
}

export default memo(FileCard);