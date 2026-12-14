/**
 * Cartella del computer collegata alla chat (solo nell'app desktop).
 *
 * Il desktop conosce il percorso; la pagina conosce solo id, nome e branch
 * git. L'id della cartella attiva vive nel localStorage come il repository
 * GitHub attivo, così resta scelto tra una chat e l'altra.
 *
 * Il server non vede il disco: quando l'agente chiama un tool
 * `local_folder_*`, la run si ferma con l'evento `client_tool`, la chat
 * esegue le operazioni con il ponte del desktop e riprende la run con i
 * risultati (vedi `src/lib/agents/local-folder-tools.ts`).
 */

import type { DesktopBrowserBridge, DesktopFoldersBridge, DesktopLinkedFolder } from "@/types/desktop";

export type LinkedFolder = DesktopLinkedFolder;

const ACTIVE_KEY = "agentcloud_local_active_folder_v1";

/**
 * Giri consecutivi "agente → computer → agente" per un messaggio. Ogni giro
 * è una nuova richiesta al server: il tetto evita un ciclo senza fine se il
 * modello continua a chiedere file.
 */
// Una navigazione fa un passo per clic: 12 bastavano ai file, non alle pagine.
export const MAX_CLIENT_TOOL_ROUNDS = 25;

/** Il ponte delle cartelle, solo dentro un'app desktop che lo supporta. */
export function desktopFolders(): DesktopFoldersBridge | null {
  if (typeof window === "undefined") return null;
  const folders = window.agentcloud?.folders;
  return folders && typeof folders.run === "function" ? folders : null;
}

/** Il browser dell'agente, solo in un'app desktop che lo supporta. */
export function desktopBrowser(): DesktopBrowserBridge | null {
  if (typeof window === "undefined") return null;
  const browser = window.agentcloud?.browser;
  return browser && typeof browser.run === "function" ? browser : null;
}

export function readActiveFolderId(): string | null {
  try {
    return window.localStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
}

export function persistActiveFolderId(id: string | null): void {
  try {
    if (id) window.localStorage.setItem(ACTIVE_KEY, id);
    else window.localStorage.removeItem(ACTIVE_KEY);
  } catch {
    // Storage non disponibile: la scelta resta in memoria.
  }
}

/** Il body della richiesta: id opaco, nome e branch. */
export function localFolderPayload(
  folder: LinkedFolder | null,
): { id: string; name: string; branch?: string } | undefined {
  if (!folder) return undefined;
  return { id: folder.id, name: folder.name, ...(folder.branch ? { branch: folder.branch } : {}) };
}

export type ClientToolUse = { id: string; name: string; input: Record<string, unknown> };
export type ClientToolRequest = { token: string; uses: ClientToolUse[] };

/** Legge un evento SSE `client_tool`; `null` se non ha la forma attesa. */
export function parseClientToolEvent(event: unknown): ClientToolRequest | null {
  if (!event || typeof event !== "object") return null;
  const e = event as { type?: unknown; token?: unknown; uses?: unknown };
  if (e.type !== "client_tool" || typeof e.token !== "string" || !e.token) return null;
  if (!Array.isArray(e.uses)) return null;
  const uses: ClientToolUse[] = [];
  for (const raw of e.uses) {
    if (!raw || typeof raw !== "object") continue;
    const u = raw as { id?: unknown; name?: unknown; input?: unknown };
    if (typeof u.id !== "string" || typeof u.name !== "string") continue;
    if (!u.name.startsWith("local_folder_") && !u.name.startsWith("browser_")) continue;
    uses.push({
      id: u.id,
      name: u.name,
      input: u.input && typeof u.input === "object" ? (u.input as Record<string, unknown>) : {},
    });
  }
  return uses.length ? { token: e.token, uses } : null;
}

/**
 * Esegue le operazioni sulla cartella, una alla volta (le scritture aprono
 * una finestra di permesso: in parallelo si accavallerebbero). Un errore del
 * ponte diventa un risultato per il modello, mai un'eccezione: la run deve
 * poter riprendere e spiegare cosa non è andato.
 */
export async function runClientTools(
  bridge: DesktopFoldersBridge | null,
  folder: LinkedFolder | null,
  uses: ClientToolUse[],
  browser: DesktopBrowserBridge | null = null,
  shouldStop: () => boolean = () => false,
): Promise<Array<{ id: string; content: string }>> {
  const results: Array<{ id: string; content: string }> = [];
  for (const use of uses) {
    if (shouldStop()) {
      results.push({ id: use.id, content: "Stopped by the user before this step." });
      continue;
    }
    if (use.name.startsWith("browser_")) {
      if (!browser) {
        results.push({ id: use.id, content: "The browser panel is not available (the user closed it or is not using the desktop app)." });
        continue;
      }
      try {
        const content = await browser.run(use.name, use.input);
        results.push({ id: use.id, content: typeof content === "string" ? content : "" });
      } catch {
        results.push({ id: use.id, content: "Error: the desktop app could not run this browser action." });
      }
      continue;
    }
    if (!bridge || !folder) {
      results.push({
        id: use.id,
        content: "No local folder is linked anymore (the user unlinked it or is not using the desktop app).",
      });
      continue;
    }
    try {
      const content = await bridge.run(folder.id, use.name, use.input);
      results.push({ id: use.id, content: typeof content === "string" ? content : "" });
    } catch {
      results.push({ id: use.id, content: "Error: the desktop app could not run this operation." });
    }
  }
  return results;
}
