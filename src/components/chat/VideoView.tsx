"use client";

import { useState } from "react";
import { AlertTriangle, Check, Download, FolderInput, Loader2, RefreshCw } from "@/components/icons";

import { useLanguage } from "@/components/LanguageProvider";
import { triggerBlobDownload } from "@/lib/chat-files-client";
import { chatToolsCopy } from "@/lib/i18n/chat-tools";
import { t as fill } from "@/lib/i18n/interpolate";
import type { VideoArtifact } from "@/lib/video/artifact";
import { useMediaFile } from "@/lib/workspace/media-client";

/** Cartella del computer collegata alla chat (app desktop che sa salvare i video). */
export type VideoFolder = {
  name: string;
  /** Il nome del file salvato, `null` se l'utente ha annullato. */
  save: (fileName: string, data: ArrayBuffer) => Promise<string | null>;
};

/** Un video consegnato dall'agente: si guarda, si scarica, si salva nella cartella. */
export default function VideoView({ video, folder }: { video: VideoArtifact; folder?: VideoFolder | null }) {
  const { locale } = useLanguage();
  const copy = chatToolsCopy(locale).video;
  const { file, retry } = useMediaFile(video);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<{ ok: boolean; text: string } | null>(null);
  const fileName = video.path.split("/").pop() as string;

  async function saveToFolder() {
    if (file.status !== "ready" || !folder) return;
    setSaving(true);
    setSaved(null);
    try {
      const name = await folder.save(fileName, await file.blob.arrayBuffer());
      if (name) setSaved({ ok: true, text: fill(copy.saved, { folder: folder.name, name }) });
    } catch {
      setSaved({ ok: false, text: copy.saveFailed });
    } finally {
      setSaving(false);
    }
  }

  const button =
    "inline-flex min-h-10 min-w-0 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors disabled:cursor-default disabled:opacity-50";

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center gap-4">
      <div
        className="relative flex max-h-[65dvh] max-w-full items-center justify-center overflow-hidden rounded-xl border border-line surface-tint-soft"
        // La cornice ha già la forma del video: niente salti quando arriva.
        style={{ aspectRatio: `${video.width} / ${video.height}`, width: `min(100%, calc(65dvh * ${video.width / video.height}))` }}
      >
        {file.status === "ready" ? (
          <video src={file.url} controls playsInline className="h-full w-full" />
        ) : file.status === "loading" ? (
          <p role="status" className="flex flex-col items-center gap-2 px-4 text-center text-xs text-[var(--ink-quiet)]">
            <Loader2 size={18} className="animate-spin motion-reduce:animate-none" />
            {fill(copy.loading, { n: file.percent })}
          </p>
        ) : (
          <div role="alert" className="flex flex-col items-center gap-3 px-6 text-center text-sm text-[var(--ink)]">
            <AlertTriangle size={18} className="text-amber-400" />
            {copy.errors[file.code]}
            {(file.code === "failed" || file.code === "busy") && (
              <button type="button" onClick={retry} className={`${button} surface-tint-soft text-[var(--ink-emphasis)] hover:surface-tint-bold-hover`}>
                <RefreshCw size={14} />
                {copy.retry}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="flex max-w-full flex-wrap justify-center gap-2">
        <button
          type="button"
          disabled={file.status !== "ready"}
          onClick={() => file.status === "ready" && triggerBlobDownload(file.blob, fileName)}
          className={`${button} bg-brand-500 text-white hover:bg-brand-400`}
        >
          <Download size={15} />
          {copy.download}
        </button>
        {folder && (
          <button
            type="button"
            disabled={file.status !== "ready" || saving}
            onClick={() => void saveToFolder()}
            className={`${button} surface-tint-soft text-[var(--ink-emphasis)] hover:surface-tint-bold-hover`}
          >
            {saving ? <Loader2 size={15} className="animate-spin motion-reduce:animate-none" /> : <FolderInput size={15} />}
            <span className="truncate">{fill(copy.saveTo, { folder: folder.name })}</span>
          </button>
        )}
      </div>
      {saved && (
        <p role="status" className={`flex items-center gap-1.5 text-center text-xs ${saved.ok ? "text-[var(--ink-emphasis)]" : "text-amber-400"}`}>
          {saved.ok && <Check size={13} className="shrink-0 text-emerald-400" />}
          {saved.text}
        </p>
      )}
      <p className="text-center text-xs text-[var(--ink-faint)]">{copy.keep}</p>
    </div>
  );
}
