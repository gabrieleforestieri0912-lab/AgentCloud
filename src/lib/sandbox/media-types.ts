/** Formati e limiti di video e audio in chat: usati anche dal browser. */

export const MEDIA_MAX_BYTES = 200 * 1024 * 1024;
/** Le funzioni Vercel accettano corpi fino a 4,5 MB: ogni pezzo resta sotto. */
export const MEDIA_PART_BYTES = 4 * 1024 * 1024;

const MEDIA_TYPES: Record<string, string> = {
  mp4: "video/mp4",
  m4v: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  aac: "audio/aac",
  wav: "audio/wav",
  ogg: "audio/ogg",
};
export const MEDIA_ACCEPT = Object.keys(MEDIA_TYPES).map((ext) => `.${ext}`).join(",");

export function mediaType(name: string): string | null {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  return Object.hasOwn(MEDIA_TYPES, ext) ? MEDIA_TYPES[ext] : null;
}

/** Immagini consegnate in chat: si aprono, ma non passano dal caricamento a pezzi. */
export function imageType(name: string): string | null {
  const ext = name.match(/\.(png|jpg|webp|gif)$/)?.[1];
  return ext ? `image/${ext === "jpg" ? "jpeg" : ext}` : null;
}

export function slugify(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/, "");
}

/** Dove finisce un file caricato: nome sicuro più l'id, così due "video.mov" non si sovrascrivono. */
export function uploadPath(name: string, id: string): string {
  const dot = name.lastIndexOf(".");
  return `uploads/${slugify(name.slice(0, dot)) || "media"}-${id}.${name.slice(dot + 1).toLowerCase()}`;
}
