"use client";

import { AlertTriangle, Download, Loader2, RefreshCw } from "@/components/icons";

import { useLanguage } from "@/components/LanguageProvider";
import { triggerBlobDownload } from "@/lib/chat-files-client";
import { chatToolsCopy } from "@/lib/i18n/chat-tools";
import type { ImageArtifact } from "@/lib/video/artifact";
import { useMediaFile } from "@/lib/workspace/media-client";

/** Un'immagine consegnata dall'agente: si guarda e si scarica. */
export default function ImageView({ image, title }: { image: ImageArtifact; title: string }) {
  const { locale } = useLanguage();
  const copy = chatToolsCopy(locale).video;
  const { file, retry } = useMediaFile(image);
  const button = "inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm font-bold transition-colors";

  if (file.status === "loading") {
    return (
      <p role="status" className="flex min-h-40 flex-col items-center justify-center gap-2 text-xs text-[var(--ink-quiet)]">
        <Loader2 size={18} className="animate-spin motion-reduce:animate-none" />
        {file.percent}%
      </p>
    );
  }
  if (file.status === "error") {
    return (
      <div role="alert" className="flex min-h-40 flex-col items-center justify-center gap-3 px-6 text-center text-sm text-[var(--ink)]">
        <AlertTriangle size={18} className="text-amber-400" />
        {copy.imageFailed}
        <button type="button" onClick={retry} className={`${button} surface-tint-soft text-[var(--ink-emphasis)] hover:surface-tint-bold-hover`}>
          <RefreshCw size={14} />
          {copy.retry}
        </button>
      </div>
    );
  }
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center gap-4">
      {/* eslint-disable-next-line @next/next/no-img-element -- blob locale: niente da ottimizzare */}
      <img src={file.url} alt={title} className="max-h-[65dvh] max-w-full rounded-xl border border-line object-contain" />
      <button
        type="button"
        onClick={() => triggerBlobDownload(file.blob, image.path.split("/").pop() as string)}
        className={`${button} bg-brand-500 text-white hover:bg-brand-400`}
      >
        <Download size={15} />
        {copy.download}
      </button>
      <p className="text-center text-xs text-[var(--ink-faint)]">{copy.keep}</p>
    </div>
  );
}
