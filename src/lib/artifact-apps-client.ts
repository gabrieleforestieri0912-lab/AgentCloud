import { APP_TYPES, MAX_APP_TITLE, appDocument, isAppType } from "@/lib/artifact-apps";
import { currentVersion, type ChatFileRecord } from "@/lib/chat-files";

/** Chiamate a /api/apps dalla chat: installazione e aggiornamento degli artefatti. */

export const isInstallable = (record: ChatFileRecord) =>
  (APP_TYPES as readonly string[]).includes(record.type) && Boolean(currentVersion(record)?.content.trim());

async function send(method: "POST" | "PATCH", sourceKey: string, record: ChatFileRecord): Promise<{ id: string | null }> {
  if (!isAppType(record.type)) throw new Error("invalid_type");
  const title = (record.title || record.name).trim().slice(0, MAX_APP_TITLE);
  let content = currentVersion(record).content;
  if (record.type === "mermaid") {
    const { default: mermaid } = await import("mermaid");
    mermaid.initialize({ startOnLoad: false, theme: "default", securityLevel: "strict" });
    content = (await mermaid.render(`app-${Date.now()}`, content)).svg;
  }
  const res = await fetch("/api/apps", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sourceKey, title, content: appDocument(record.type, title, content) }),
  });
  const data = (await res.json().catch(() => ({}))) as { id?: string | null; error?: string };
  if (!res.ok) throw new Error(data.error ?? "generic");
  return { id: data.id ?? null };
}

/** Salva l'artefatto come app installabile e restituisce il suo id. */
export async function saveApp(sourceKey: string, record: ChatFileRecord): Promise<string> {
  const { id } = await send("POST", sourceKey, record);
  if (!id) throw new Error("generic");
  return id;
}

/** Porta una modifica fatta in chat nell'app, se l'artefatto era stato installato. */
export async function updateSavedApp(sourceKey: string, record: ChatFileRecord): Promise<void> {
  await send("PATCH", sourceKey, record);
}
