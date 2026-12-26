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

import { isClientTool, isLocalMcpTool } from "@/lib/agents/local-folder-tools";
import { isSessionTool } from "@/lib/agents/session-tools";
import { recordArtifact } from "@/lib/workspace/artifacts";
import type {
  DesktopBrowserBridge,
  DesktopFoldersBridge,
  DesktopLinkedFolder,
  DesktopMcpBridge,
  DesktopTerminalBridge,
} from "@/types/desktop";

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

/** I terminali dell'app desktop, se la versione li supporta. */
export function desktopTerminal(): DesktopTerminalBridge | null {
  if (typeof window === "undefined") return null;
  const terminal = window.agentcloud?.terminal;
  return terminal && typeof terminal.run === "function" ? terminal : null;
}

/** I server MCP locali dell'app desktop, se la versione li supporta. */
export function desktopMcp(): DesktopMcpBridge | null {
  if (typeof window === "undefined") return null;
  const mcp = window.agentcloud?.mcp;
  return mcp && typeof mcp.run === "function" ? mcp : null;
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
    if (!isClientTool(u.name)) continue;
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
export type ClientToolContext = {
  folders?: DesktopFoldersBridge | null;
  folder?: LinkedFolder | null;
  browser?: DesktopBrowserBridge | null;
  terminal?: DesktopTerminalBridge | null;
  mcp?: DesktopMcpBridge | null;
  /** Esegue `spawn_subagent` / `subagent_wait` (l'orchestratore della pagina). */
  subagents?: ((name: string, input: Record<string, unknown>) => Promise<string>) | null;
  /** Esegue `sessions_*`: le altre chat dell'utente, che vivono nella pagina. */
  sessions?: ((name: string, input: Record<string, unknown>) => Promise<string>) | null;
  /** Chi chiede: "main" o l'id di un sotto-agente (compare nelle approvazioni). */
  agent?: string;
  shouldStop?: () => boolean;
};

const UNAVAILABLE = {
  browser: "The browser panel is not available (the user closed it or is not using the desktop app).",
  terminal: "The terminal is not available (only in the desktop app).",
  subagents: "Sub-agents are not available here.",
  sessions: "Other chats are not available here.",
  folder: "No local folder is linked anymore (the user unlinked it or is not using the desktop app).",
  mcp: "Local MCP servers are only available in the desktop app.",
};

const FILE_CHANGED = /^File (created|updated): /;

/** Un file scritto dall'agente diventa (o aggiorna) un artefatto nella scheda Output. */
async function recordFileArtifact(use: ClientToolUse, result: string, ctx: ClientToolContext): Promise<void> {
  if (!ctx.folders || !ctx.folder || !FILE_CHANGED.test(result)) return;
  const path = typeof use.input.path === "string" ? use.input.path.replace(/^\.?\/+/, "") : "";
  if (!path) return;
  const content =
    use.name === "local_folder_write_file" && typeof use.input.content === "string"
      ? use.input.content
      : await ctx.folders.run(ctx.folder.id, "local_folder_read_file", { path }, ctx.agent ?? "main");
  recordArtifact({
    key: `file:${ctx.folder.id}:${path}`,
    kind: "file",
    title: path,
    content,
    agent: ctx.agent,
    path,
    folderId: ctx.folder.id,
    sandbox: result.includes("in the sandbox copy"),
  });
}

async function runOne(use: ClientToolUse, ctx: ClientToolContext): Promise<string> {
  const agent = ctx.agent ?? "main";
  if (use.name.startsWith("browser_")) {
    return ctx.browser ? ctx.browser.run(use.name, use.input, agent) : UNAVAILABLE.browser;
  }
  if (use.name.startsWith("terminal_")) {
    return ctx.terminal ? ctx.terminal.run(use.name, use.input, agent, ctx.folder?.id ?? null) : UNAVAILABLE.terminal;
  }
  if (use.name === "spawn_subagent" || use.name === "subagent_wait") {
    return ctx.subagents ? ctx.subagents(use.name, use.input) : UNAVAILABLE.subagents;
  }
  if (isSessionTool(use.name)) {
    return ctx.sessions ? ctx.sessions(use.name, use.input) : UNAVAILABLE.sessions;
  }
  if (isLocalMcpTool(use.name)) {
    return ctx.mcp ? ctx.mcp.run(use.name, use.input, agent, ctx.folder?.id ?? null) : UNAVAILABLE.mcp;
  }
  if (!ctx.folders || !ctx.folder) return UNAVAILABLE.folder;
  const result = await ctx.folders.run(ctx.folder.id, use.name, use.input, agent);
  if (use.name === "local_folder_write_file" || use.name === "local_folder_apply_diff") {
    await recordFileArtifact(use, result, ctx).catch(() => undefined);
  }
  return result;
}

export async function runClientTools(
  uses: ClientToolUse[],
  ctx: ClientToolContext,
): Promise<Array<{ id: string; content: string }>> {
  const results: Array<{ id: string; content: string }> = [];
  for (const use of uses) {
    if (ctx.shouldStop?.()) {
      results.push({ id: use.id, content: "Stopped by the user before this step." });
      continue;
    }
    try {
      const content = await runOne(use, ctx);
      results.push({ id: use.id, content: typeof content === "string" ? content : "" });
    } catch {
      results.push({ id: use.id, content: "Error: the desktop app could not run this operation." });
    }
  }
  return results;
}
