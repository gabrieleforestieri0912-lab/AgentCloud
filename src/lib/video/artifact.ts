/**
 * Un video consegnato è un artefatto di tipo `video`: il contenuto è questa
 * scheda JSON, il file MP4 resta nella sandbox della conversazione.
 */

import { currentVersion, type ChatFileRecord } from "@/lib/chat-files";
import { isValidConversationId } from "@/lib/sandbox/conversation-id";

export type VideoArtifact = {
  /** Conversazione che possiede la sandbox con il file. */
  chat: string;
  path: string;
  version: number;
  seconds: number;
  width: number;
  height: number;
  bytes: number;
};

/** L'evento `file` che crea l'artefatto (o la sua versione successiva) in chat. */
export function videoFileEvent(video: VideoArtifact, title: string) {
  const name = video.path.split("/").pop() as string;
  return {
    type: "file" as const,
    filename: name,
    content: JSON.stringify(video),
    artifact: { id: `video-${name.replace(/-v\d+\.mp4$/, "")}`, fileType: "video", title },
  };
}

export function parseVideoArtifact(content: string): VideoArtifact | null {
  try {
    const d = JSON.parse(content) as Record<string, unknown>;
    const numbers = [d.version, d.seconds, d.width, d.height, d.bytes].every((n) => typeof n === "number" && Number.isFinite(n) && n > 0);
    if (!numbers || !isValidConversationId(d.chat)) return null;
    return typeof d.path === "string" && /^videos\/[a-z0-9-]+\.mp4$/.test(d.path) ? (d as VideoArtifact) : null;
  } catch {
    return null;
  }
}

/** Un'immagine consegnata: stessa idea del video, il file resta nella sandbox. */
export type ImageArtifact = { chat: string; path: string; bytes: number };

export function imageFileEvent(image: ImageArtifact, title: string) {
  const name = image.path.split("/").pop() as string;
  return {
    type: "file" as const,
    filename: name,
    content: JSON.stringify(image),
    artifact: { id: `image-${name.replace(/\.\w+$/, "")}`, fileType: "image", title },
  };
}

function parseImageArtifact(content: string): ImageArtifact | null {
  try {
    const d = JSON.parse(content) as Record<string, unknown>;
    if (typeof d.bytes !== "number" || !(d.bytes > 0) || !isValidConversationId(d.chat)) return null;
    return typeof d.path === "string" && /^uploads\/[a-z0-9-]+\.(png|jpg|webp)$/.test(d.path) ? (d as ImageArtifact) : null;
  } catch {
    return null;
  }
}

export function imageOf(record: ChatFileRecord, version?: number): ImageArtifact | null {
  return record.type === "image" ? parseImageArtifact(currentVersion(record, version)?.content ?? "") : null;
}

/** File che sta nella sandbox: il contenuto in chat è solo una scheda, non un testo da leggere o riscrivere. */
export const isMediaFile = (type: string): boolean => type === "video" || type === "image";

/** "0:15 · 1080×1920 · 3.2 MB" */
export function videoDetails(v: VideoArtifact): string {
  const s = Math.max(1, Math.round(v.seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")} · ${v.width}×${v.height} · ${(v.bytes / 1e6).toFixed(1)} MB`;
}

/**
 * Ogni messaggio porta solo la versione che ha consegnato: qui tornano insieme,
 * così il pannello può mostrare anche quelle precedenti.
 */
export function withAllVideoVersions(record: ChatFileRecord, all: ChatFileRecord[]): ChatFileRecord {
  if (record.type !== "video") return record;
  const byVersion = new Map(
    all
      .filter((r) => r.slug === record.slug)
      .flatMap((r) => r.versions)
      .flatMap((v) => {
        const video = parseVideoArtifact(v.content);
        return video ? [[video.version, { ...v, version: video.version }] as const] : [];
      }),
  );
  const versions = [...byVersion.values()].sort((a, b) => a.version - b.version);
  return versions.length ? { ...record, versions, currentVersion: versions[versions.length - 1].version } : record;
}

export function videoOf(record: ChatFileRecord, version?: number): VideoArtifact | null {
  return record.type === "video" ? parseVideoArtifact(currentVersion(record, version)?.content ?? "") : null;
}
