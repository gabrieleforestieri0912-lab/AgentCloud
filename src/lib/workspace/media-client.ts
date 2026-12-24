"use client";

/** Video e audio della chat dal browser: caricamento a pezzi e lettura dei video consegnati. */

import { useCallback, useEffect, useState } from "react";

import { MEDIA_PART_BYTES } from "@/lib/sandbox/media-types";
import type { ImageArtifact, VideoArtifact } from "@/lib/video/artifact";

export type MediaErrorCode = "plan" | "limit" | "busy" | "gone" | "failed";
export class MediaError extends Error {
  constructor(public code: MediaErrorCode) {
    super(code);
  }
}

async function errorFrom(res: Response): Promise<MediaError> {
  const { error } = (await res.json().catch(() => ({}))) as { error?: string };
  if (error === "gone") return new MediaError("gone");
  if (res.status === 401 || res.status === 403) return new MediaError("plan");
  if (res.status === 429) return new MediaError("limit");
  return new MediaError(error === "busy" ? "busy" : "failed");
}

/** Carica un file a pezzi da 4 MB. Il primo va da solo: è lui ad accendere la sandbox. */
export async function uploadMedia(
  conversationId: string,
  id: string,
  file: File,
  onProgress: (fraction: number) => void,
  signal: AbortSignal,
): Promise<void> {
  const parts = Math.ceil(file.size / MEDIA_PART_BYTES);
  const query = { conversationId, id, name: file.name, size: String(file.size) };
  let sent = 0;

  const post = async (extra: Record<string, string>, body?: Blob) => {
    for (let attempt = 0; ; attempt++) {
      let error: unknown;
      try {
        const res = await fetch(`/api/sandbox/upload?${new URLSearchParams({ ...query, ...extra })}`, { method: "POST", body, signal });
        if (res.ok) return;
        error = await errorFrom(res);
        if (["plan", "limit"].includes((error as MediaError).code)) throw error;
      } catch (e) {
        if (signal.aborted || (e instanceof MediaError && e.code !== "failed" && e.code !== "busy")) throw e;
        error ??= e;
      }
      if (attempt >= 2) throw error;
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
    }
  };
  const sendPart = async (part: number) => {
    await post({ part: String(part) }, file.slice(part * MEDIA_PART_BYTES, (part + 1) * MEDIA_PART_BYTES));
    onProgress((++sent / parts) * 0.98);
  };

  await sendPart(0);
  let next = 1;
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (next < parts) await sendPart(next++);
    }),
  );
  await post({});
  onProgress(1);
}

// ── Video consegnati ─────────────────────────────────────────────────────────

/** Gli ultimi video aperti restano in memoria: riaprirli o salvarli non li riscarica. */
const cache = new Map<string, Blob>();
const CACHED = 3;

export async function fetchMedia(video: VideoArtifact | ImageArtifact, onProgress?: (percent: number) => void): Promise<Blob> {
  const key = `${video.chat}/${video.path}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const res = await fetch(`/api/sandbox/media?${new URLSearchParams({ conversationId: video.chat, path: video.path })}`);
  if (!res.ok || !res.body) throw await errorFrom(res);
  const total = Number(res.headers.get("content-length")) || video.bytes;
  const chunks: BlobPart[] = [];
  let read = 0;
  const reader = res.body.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    read += value.length;
    onProgress?.(Math.min(99, Math.round((read / total) * 100)));
  }
  if (read < total) throw new MediaError("failed");
  const blob = new Blob(chunks, { type: res.headers.get("content-type") ?? "" });
  cache.set(key, blob);
  if (cache.size > CACHED) cache.delete(cache.keys().next().value as string);
  return blob;
}

export type VideoFile =
  | { status: "loading"; percent: number }
  | { status: "ready"; url: string; blob: Blob }
  | { status: "error"; code: MediaErrorCode };

/** Il file di un video o di un'immagine, con avanzamento ed errori. Il componente va montato con `key` per video. */
export function useMediaFile(video: VideoArtifact | ImageArtifact): { file: VideoFile; retry: () => void } {
  const [file, setFile] = useState<VideoFile>({ status: "loading", percent: 0 });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    let url = "";
    fetchMedia(video, (percent) => alive && setFile({ status: "loading", percent }))
      .then((blob) => {
        if (!alive) return;
        url = URL.createObjectURL(blob);
        setFile({ status: "ready", url, blob });
      })
      .catch((e) => alive && setFile({ status: "error", code: e instanceof MediaError ? e.code : "failed" }));
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
    // Il video è identificato dal suo percorso: l'oggetto cambia a ogni render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [video.chat, video.path, attempt]);
  const retry = useCallback(() => {
    setFile({ status: "loading", percent: 0 });
    setAttempt((n) => n + 1);
  }, []);
  return { file, retry };
}
