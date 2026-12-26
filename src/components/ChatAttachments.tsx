"use client";

/**
 * UI condivisa per gli allegati della chat (usata da tutte le chat del sito).
 *
 * Fornisce:
 * - `useChatAttachments()`: hook di stato — aggiunge/rimuove/svuota allegati,
 * gestisce drag & drop (con contatore di profondità per i drag-enter annidati),
 * l'incolla da clipboard e i messaggi d'errore (troppi file / file troppo grandi).
 * - `AttachPlusButton`: bottone "+" che apre il selettore file.
 * - `AttachmentChips`: chip con anteprima immagine o icona file + rimozione.
 * - `DropHint`: overlay "Rilascia qui..." mostrato durante il trascinamento.
 */
import { useCallback, useRef, useState } from "react";
import { AlertTriangle, Clapperboard, Plus, FileText, X } from "@/components/icons";
import {
 CHAT_ATTACH_ACCEPT,
 CHAT_ATTACH_MAX_FILES,
 type ChatAttachment,
 readDroppedFiles,
 revokeAttachmentPreview,
} from "@/lib/chat-attachments";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { t as fill } from "@/lib/i18n/interpolate";
import { MEDIA_ACCEPT, MEDIA_MAX_BYTES, mediaType, uploadPath } from "@/lib/sandbox/media-types";
import { MediaError, uploadMedia } from "@/lib/workspace/media-client";

/** Video e audio: solo nelle chat che hanno lo studio video. */
export type MediaUploads = {
 conversationId: string;
 /** false: la funzione c'è ma serve un abbonamento. */
 allowed: boolean;
 copy: ChatToolsCopy["video"];
};

export type Labels = {
 attachAria: string;
 dropHint: string;
 removeAttachment: string;
 fileTooLarge: (name: string) => string;
 tooManyFiles: string;
 unsupportedFile: (name: string) => string;
};

export function useChatAttachments(media?: MediaUploads | null) {
 // Caricamenti in corso per id: da 0 a 1; `null` se non è riuscito.
 const [uploads, setUploads] = useState<Record<string, number | null>>({});
 const uploadStops = useRef(new Map<string, AbortController>());
 const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
 const [dragOver, setDragOver] = useState(false);
 const [notice, setNotice] = useState<string | null>(null);
 const dragDepth = useRef(0);
 const attachmentsRef = useRef<ChatAttachment[]>([]);
 // eslint-disable-next-line react-hooks/refs
 attachmentsRef.current = attachments;

 /** Avvia il caricamento dei video e degli audio; torna l'avviso da mostrare. */
 const addMedia = (files: File[], { conversationId, allowed, copy }: MediaUploads, labels: Labels): string | null => {
 if (!allowed) return copy.needsPlan;
 let warning: string | null = null;
 for (const file of files) {
 if (attachmentsRef.current.length >= CHAT_ATTACH_MAX_FILES) return labels.tooManyFiles;
 if (file.size > MEDIA_MAX_BYTES || file.size === 0) {
 warning = file.size ? fill(copy.tooLarge, { name: file.name }) : labels.unsupportedFile(file.name);
 continue;
 }
 const id = crypto.randomUUID().slice(0, 8);
 const stop = new AbortController();
 uploadStops.current.set(id, stop);
 attachmentsRef.current = [
 ...attachmentsRef.current,
 {
 id,
 name: file.name,
 kind: "file",
 mime: mediaType(file.name) as string,
 size: file.size,
 content: `[${mediaType(file.name)?.split("/")[0]} file "${file.name.replace(/["\n]/g, "")}" saved as ${uploadPath(file.name, id)}: only the video_* tools can open it, start with video_open]`,
 },
 ];
 setAttachments(attachmentsRef.current);
 setUploads((u) => ({ ...u, [id]: 0 }));
 uploadMedia(conversationId, id, file, (n) => setUploads((u) => ({ ...u, [id]: n })), stop.signal).catch((e) => {
 if (stop.signal.aborted) return;
 setUploads((u) => ({ ...u, [id]: null }));
 const code = e instanceof MediaError ? e.code : "failed";
 setNotice(code === "limit" || code === "busy" ? copy.errors[code] : code === "plan" ? copy.needsPlan : `${copy.uploadFailed}: ${file.name}`);
 });
 }
 return warning;
 };

 const addFiles = async (all: FileList | File[] | null, labels: Labels) => {
 if (!all || all.length === 0) return;
 const clips = media ? Array.from(all).filter((f) => mediaType(f.name)) : [];
 const list = clips.length ? Array.from(all).filter((f) => !mediaType(f.name)) : all;
 const { attachments: next, errors } = await readDroppedFiles(
 list,
 attachmentsRef.current.length,
 );
 if (errors.some((e) => e === "tooMany")) setNotice(labels.tooManyFiles);
 else if (errors.some((e) => e.startsWith("tooLarge:"))) {
 const name = errors
 .find((e) => e.startsWith("tooLarge:"))!
 .slice("tooLarge:".length);
 setNotice(labels.fileTooLarge(name));
 } else if (errors.length) {
 const failed = errors.find((e) => e.startsWith("failed:"));
 setNotice(
 failed
 ? labels.unsupportedFile(failed.slice("failed:".length))
 : labels.tooManyFiles,
 );
 } else {
 setNotice(null);
 }
 if (next.length) {
 attachmentsRef.current = [...attachmentsRef.current, ...next];
 setAttachments(attachmentsRef.current);
 }
 const warning = media && clips.length ? addMedia(clips, media, labels) : null;
 if (warning) setNotice(warning);
 };

 const remove = useCallback((id: string) => {
 const item = attachmentsRef.current.find((a) => a.id === id);
 if (item) revokeAttachmentPreview(item);
 uploadStops.current.get(id)?.abort();
 attachmentsRef.current = attachmentsRef.current.filter((a) => a.id !== id);
 setAttachments(attachmentsRef.current);
 }, []);

 const clear = useCallback(() => {
 attachmentsRef.current.forEach(revokeAttachmentPreview);
 attachmentsRef.current = [];
 setAttachments([]);
 setNotice(null);
 }, []);

 const take = useCallback((): ChatAttachment[] => {
 const snapshot = attachmentsRef.current;
 attachmentsRef.current = [];
 setAttachments([]);
 setNotice(null);
 return snapshot;
 }, []);

 // Ripristina una lista di allegati precedentemente rimossa con take(): serve
 // quando l'utente cambia conversazione e poi torna indietro — ogni chat deve
 // ritrovare i propri allegati invece di ereditare quelli di un'altra.
 const restore = useCallback((items: ChatAttachment[]) => {
 attachmentsRef.current = items;
 setAttachments(items);
 setNotice(null);
 }, []);

 const onDragEnter = useCallback((e: React.DragEvent) => {
 e.preventDefault();
 e.stopPropagation();
 dragDepth.current += 1;
 if (e.dataTransfer.types.includes("Files")) setDragOver(true);
 }, []);

 const onDragOver = useCallback((e: React.DragEvent) => {
 e.preventDefault();
 e.stopPropagation();
 e.dataTransfer.dropEffect = "copy";
 }, []);

 const onDragLeave = useCallback((e: React.DragEvent) => {
 e.preventDefault();
 e.stopPropagation();
 dragDepth.current = Math.max(0, dragDepth.current - 1);
 if (dragDepth.current === 0) setDragOver(false);
 }, []);

 const makeDrop =
 (labels: Labels) =>
 async (e: React.DragEvent) => {
 e.preventDefault();
 e.stopPropagation();
 dragDepth.current = 0;
 setDragOver(false);
 const files = e.dataTransfer.files;
 if (files?.length) await addFiles(files, labels);
 };

 const makePaste =
 (labels: Labels) =>
 async (e: React.ClipboardEvent) => {
 const files = Array.from(e.clipboardData?.files || []);
 if (files.length > 0) {
 e.preventDefault();
 await addFiles(files, labels);
 return;
 }
 // Testo incollato molto lungo / con molte righe: lo convertiamo in un
 // allegato testo invece di riempire l'input, così l'UI mostra un chip.
 const text = e.clipboardData?.getData("text/plain") ?? "";
 const lines = text.split(/\n/);
 const isLong = text.length > 500 || lines.length > 5;
 if (isLong && text.trim()) {
 e.preventDefault();
 const file = new File([text], "pasted-text.txt", { type: "text/plain" });
 await addFiles([file], labels);
 }
 };

 return {
 attachments,
 uploads,
 /** Finché un file non è arrivato il messaggio non parte. */
 uploading: attachments.some((a) => a.id in uploads && uploads[a.id] !== 1),
 accept: media ? `${CHAT_ATTACH_ACCEPT},${MEDIA_ACCEPT}` : CHAT_ATTACH_ACCEPT,
 dragOver,
 notice,
 addFiles,
 remove,
 clear,
 take,
 restore,
 onDragEnter,
 onDragOver,
 onDragLeave,
 makeDrop,
 makePaste,
 };
}

export function AttachPlusButton({
 labels,
 onPick,
 disabled,
}: {
 labels: Labels;
 onPick: (files: FileList | null) => void;
 disabled?: boolean;
}) {
 const inputRef = useRef<HTMLInputElement>(null);

 return (
 <>
 <input
 ref={inputRef}
 type="file"
 multiple
 accept={CHAT_ATTACH_ACCEPT}
 className="hidden"
 onChange={(e) => {
 onPick(e.target.files);
 e.target.value = "";
 }}
 />
 <button
 type="button"
 disabled={disabled}
 onClick={() => inputRef.current?.click()}
 aria-label={labels.attachAria}
 title={labels.attachAria}
 className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--ink-muted)] hover:text-[var(--ink)] hover:surface-hover-chip disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
 >
 <Plus size={16} strokeWidth={2.25} />
 </button>
 </>
 );
}

export function AttachmentChips({
 items,
 uploads,
 uploadCopy,
 onRemove,
 removeLabel,
 imageAlt,
}: {
 items: ChatAttachment[];
 /** Avanzamento di video e audio (vedi `useChatAttachments`). */
 uploads?: Record<string, number | null>;
 uploadCopy?: ChatToolsCopy["video"];
 onRemove: (id: string) => void;
 removeLabel: (name: string) => string;
 imageAlt: string;
}) {
 if (items.length === 0) return null;

 return (
 <div className="flex flex-wrap gap-2 px-1 pb-2">
 {items.map((item) => (
 <span
 key={item.id}
 className="inline-flex items-center gap-1.5 max-w-55 rounded-xl border border-line surface-glass-80 ps-1 pe-1.5 py-1 text-xs text-[var(--ink-emphasis)]"
 >
 {item.kind === "image" && item.previewUrl ? (
 // eslint-disable-next-line @next/next/no-img-element
 <img
 src={item.previewUrl}
 alt={item.name || imageAlt}
 className="h-8 w-8 rounded-lg object-cover shrink-0 border border-line"
 />
 ) : (
 <span className="flex h-8 w-8 items-center justify-center rounded-lg surface-sunken text-brand-400 shrink-0">
 {uploads?.[item.id] === null ? (
 <AlertTriangle size={14} className="text-amber-400" />
 ) : mediaType(item.name) ? (
 <Clapperboard size={14} />
 ) : (
 <FileText size={14} />
 )}
 </span>
 )}
 <span className="min-w-0">
 <span className="block truncate">{item.name}</span>
 {uploadCopy && uploads && item.id in uploads && uploads[item.id] !== 1 && (
 <span className={`block text-[10px] tabular-nums ${uploads[item.id] === null ? "text-amber-400" : "text-[var(--ink-faint)]"}`}>
 {uploads[item.id] === null ? uploadCopy.uploadFailed : fill(uploadCopy.uploading, { n: Math.round((uploads[item.id] ?? 0) * 100) })}
 </span>
 )}
 </span>
 <button
 type="button"
 onClick={() => onRemove(item.id)}
 aria-label={removeLabel(item.name)}
 className="rounded-md p-0.5 text-[var(--ink-faint)] hover:text-red-400"
 >
 <X size={12} />
 </button>
 </span>
 ))}
 </div>
 );
}

export function DropHint({ visible, text }: { visible: boolean; text: string }) {
 if (!visible) return null;
 return (
 <div className="pointer-events-none absolute inset-0 z-content flex items-center justify-center rounded-2xl border-2 border-dashed border-brand-400 bg-brand-500/15 backdrop-blur-[1px]">
 <p className="text-sm font-semibold text-[var(--ink)] px-4 text-center">{text}</p>
 </div>
 );
}

export function chatAttachLabels(dict: {
 chat: {
 attachAria: string;
 dropHint: string;
 removeAttachment: string;
 fileTooLarge: string;
 tooManyFiles: string;
 unsupportedFile: string;
 };
}): Labels {
 const c = dict.chat;
 return {
 attachAria: c.attachAria,
 dropHint: c.dropHint,
 removeAttachment: c.removeAttachment,
 fileTooLarge: (name) => c.fileTooLarge.replace("{name}", name).replace("{max}", "8 MB"),
 tooManyFiles: c.tooManyFiles.replace("{n}", "6"),
 unsupportedFile: (name) => c.unsupportedFile.replace("{name}", name),
 };
}
