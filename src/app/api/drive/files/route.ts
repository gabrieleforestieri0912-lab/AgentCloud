import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import {
  integrationAuth,
  resolveIntegrationToken,
} from "@/lib/integrations/api-proxy";
import {
  DRIVE_EXPORT_MIME,
  DRIVE_LIST_Q,
  classifyDriveContent,
} from "@/lib/drive-attach";

/**
 * Superficie UI di Google Drive per il popup "Carica o aggiungi file".
 *
 * GET  → documenti recenti dell'account (sezione Drive del popup)
 * POST → { fileId } → contenuto pronto come allegato chat
 *
 * Stesso token/refresh di driveApiProxy (tool degli agenti): qui la UI ha
 * bisogno di JSON strutturati, non del testo formattato per il modello.
 */

const DRIVE_API = "https://www.googleapis.com/drive/v3";
// Stesso tetto di CHAT_ATTACH_MAX_BYTES: un allegato più grande non
// passerebbe comunque dal client.
const MAX_BYTES = 8 * 1024 * 1024;
const FILE_ID_RE = /^[A-Za-z0-9_-]{10,}$/;

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  // Non connesso OPPURE refresh fallito: entrambi chiedono di (ri)collegare.
  const resolved = await resolveIntegrationToken(user.id, "google_drive");
  if (!resolved.ok) return NextResponse.json({ error: "not_connected" }, { status: 409 });

  const url = new URL(`${DRIVE_API}/files`);
  url.searchParams.set("q", DRIVE_LIST_Q);
  url.searchParams.set("fields", "files(id,name,mimeType,modifiedTime)");
  url.searchParams.set("pageSize", "8");
  url.searchParams.set("orderBy", "modifiedTime desc");
  // Coroutine: i risultati senza padroni non appaiono e sono quasi sempre
  // ciò che l'utente cerca ("i miei documenti").
  url.searchParams.set("corpora", "user");
  url.searchParams.set("supportsAllDrives", "true");
  url.searchParams.set("includeItemsFromAllDrives", "true");

  const res = await fetch(url, {
    headers: { Authorization: integrationAuth(resolved.token), Accept: "application/json" },
  });
  if (!res.ok) return NextResponse.json({ error: "drive_error" }, { status: 502 });
  const json = (await res.json()) as {
    files?: Array<{ id: string; name: string; mimeType: string; modifiedTime?: string }>;
  };
  return NextResponse.json({ files: json.files ?? [] });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  let body: { fileId?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const fileId = typeof body.fileId === "string" ? body.fileId : "";
  if (!FILE_ID_RE.test(fileId)) {
    return NextResponse.json({ error: "invalid_file_id" }, { status: 400 });
  }

  const resolved = await resolveIntegrationToken(user.id, "google_drive");
  if (!resolved.ok) return NextResponse.json({ error: "not_connected" }, { status: 409 });
  const auth = { Authorization: integrationAuth(resolved.token) };

  // 1. Metadati: servono nome, mime e dimensione prima di scaricare.
  const metaRes = await fetch(
    `${DRIVE_API}/files/${encodeURIComponent(fileId)}?fields=name,mimeType,size`,
    { headers: auth },
  );
  if (!metaRes.ok) return NextResponse.json({ error: "drive_error" }, { status: 502 });
  const meta = (await metaRes.json()) as { name?: string; mimeType?: string; size?: string };
  const mime = meta.mimeType ?? "";
  if (Number(meta.size ?? 0) > MAX_BYTES) {
    return NextResponse.json({ error: "too_large" }, { status: 413 });
  }

  // 2. Contenuto: export per i nativi Google, download diretto per il resto.
  const exportMime = DRIVE_EXPORT_MIME[mime] ?? null;
  if (mime.startsWith("application/vnd.google-apps.") && !exportMime) {
    return NextResponse.json({ error: "unsupported_type" }, { status: 415 });
  }
  const contentUrl = exportMime
    ? `${DRIVE_API}/files/${encodeURIComponent(fileId)}/export?mimeType=${encodeURIComponent(exportMime)}`
    : `${DRIVE_API}/files/${encodeURIComponent(fileId)}?alt=media`;
  const contentRes = await fetch(contentUrl, { headers: auth });
  if (!contentRes.ok) return NextResponse.json({ error: "drive_error" }, { status: 502 });

  const buf = Buffer.from(await contentRes.arrayBuffer());
  if (buf.byteLength > MAX_BYTES) {
    return NextResponse.json({ error: "too_large" }, { status: 413 });
  }
  const { asText, mimeType } = classifyDriveContent(exportMime, contentRes.headers.get("content-type") ?? "");
  const name = meta.name?.trim() || "file";

  if (asText) {
    return NextResponse.json({
      name,
      mimeType,
      content: new TextDecoder("utf-8").decode(buf),
      isDataUrl: false,
    });
  }
  // Binari/immagini come data URL: l'client costruisce il File e
  // readDroppedFiles applica la stessa logica di un file scelto dal disco.
  return NextResponse.json({
    name,
    mimeType,
    content: `data:${mimeType};base64,${buf.toString("base64")}`,
    isDataUrl: true,
  });
}
