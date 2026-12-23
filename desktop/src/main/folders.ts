import { app, BrowserWindow, dialog, ipcMain, type IpcMainInvokeEvent } from "electron";
import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import { basename, join } from "node:path";
import {
  FolderError,
  applyEdits,
  commitWrite,
  listFiles,
  prepareWrite,
  readFile,
  readForDiff,
  readGitBranch,
  readInstructions,
  resolveInside,
  saveVideo,
  searchFiles,
} from "./folder-fs";
import { decide, deniedMessage } from "./approvals";
import { applyWorktree, discardWorktree, ensureWorktree, isGitRepo, worktreeChanges } from "./sandbox";

/**
 * Cartelle del computer collegate all'app (menu "+" della chat).
 *
 * La pagina (il web app, remoto) non vede mai un percorso: riceve un id opaco
 * e il nome della cartella. Solo il main conosce il percorso, e solo per le
 * cartelle che l'UTENTE ha scelto nel selettore di sistema: la pagina non può
 * aggiungere un percorso da sola.
 *
 * Ogni scrittura passa dal motore dei permessi (card con il diff in chat, o
 * automatica in "approva modifiche"/"autonomo"). In modalità sandbox
 * l'agente lavora in un git worktree separato: la cartella dell'utente
 * cambia solo quando lui applica le modifiche (con una finestra di sistema).
 */

export type ExecutionMode = "direct" | "sandbox";
type StoredFolder = { id: string; path: string; name: string; addedAt: string; mode?: ExecutionMode };

/** Quello che vede la pagina: niente percorso. */
export type PublicFolder = { id: string; name: string; branch: string | null };

const MAX_FOLDERS = 20;
const TOOL_NAMES = new Set([
  "local_folder_list_files",
  "local_folder_read_file",
  "local_folder_search",
  "local_folder_write_file",
  "local_folder_apply_diff",
]);

const worktreePath = (folder: StoredFolder) => join(app.getPath("userData"), "worktrees", folder.id);

/** Dove lavora l'agente: la cartella, o la sua copia in modalità sandbox. */
async function agentRoot(folder: StoredFolder): Promise<string> {
  return folder.mode === "sandbox" ? ensureWorktree(folder.path, worktreePath(folder)) : folder.path;
}

function storePath(): string {
  return join(app.getPath("userData"), "linked-folders.json");
}

async function readStore(): Promise<StoredFolder[]> {
  try {
    const parsed: unknown = JSON.parse(await fs.readFile(storePath(), "utf8"));
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (f): f is StoredFolder =>
        !!f &&
        typeof f === "object" &&
        typeof (f as StoredFolder).id === "string" &&
        typeof (f as StoredFolder).path === "string" &&
        typeof (f as StoredFolder).name === "string",
    );
  } catch {
    return [];
  }
}

async function writeStore(folders: StoredFolder[]): Promise<void> {
  await fs.mkdir(app.getPath("userData"), { recursive: true });
  await fs.writeFile(storePath(), JSON.stringify(folders.slice(0, MAX_FOLDERS), null, 2), "utf8");
}

async function toPublic(folder: StoredFolder): Promise<PublicFolder> {
  return { id: folder.id, name: folder.name, branch: await readGitBranch(folder.path) };
}

async function findFolder(id: unknown): Promise<StoredFolder> {
  const folder = typeof id === "string" ? (await readStore()).find((f) => f.id === id) : undefined;
  if (!folder) throw new FolderError("The linked folder is no longer available. Ask the user to link it again.");
  const stat = await fs.stat(folder.path).catch(() => null);
  if (!stat?.isDirectory()) {
    throw new FolderError(`The folder "${folder.name}" was moved or deleted on the computer.`);
  }
  return folder;
}

const italian = (): boolean => app.getLocale().toLowerCase().startsWith("it");

/** Scrittura (nuovo contenuto completo): permesso con il diff, poi su disco. */
async function writeWithApproval(
  folder: StoredFolder,
  root: string,
  rawPath: unknown,
  content: unknown,
  agent: string,
): Promise<string> {
  const prepared = await prepareWrite(root, rawPath, content);
  const it = italian();
  const sandbox = folder.mode === "sandbox";
  const result = await decide({ kind: "write", folderId: folder.id, path: prepared.relPath }, agent, {
    title: it
      ? `${prepared.exists ? "Modificare" : "Creare"} ${prepared.relPath}?`
      : `${prepared.exists ? "Edit" : "Create"} ${prepared.relPath}?`,
    detail: `${it ? "Cartella" : "Folder"}: ${folder.name}${sandbox ? (it ? " (sandbox)" : " (sandbox)") : ""} · ${prepared.bytes} byte`,
    preview: {
      kind: "diff",
      path: prepared.relPath,
      before: prepared.exists ? await readForDiff(prepared.target) : "",
      after: prepared.content,
    },
  });
  if (!result.allowed) return deniedMessage(`write ${prepared.relPath}: the file was NOT changed`, result.feedback);
  await commitWrite(prepared);
  return `File ${prepared.exists ? "updated" : "created"}: ${prepared.relPath} (${prepared.bytes} bytes)${sandbox ? " in the sandbox copy (the user applies it to the folder)" : ""}.`;
}

/** Esegue un tool `local_folder_*` e restituisce il testo per il modello. */
async function runTool(id: unknown, name: unknown, rawInput: unknown, agent: string): Promise<string> {
  if (typeof name !== "string" || !TOOL_NAMES.has(name)) return `Unknown local folder tool: ${String(name)}.`;
  const input = (rawInput && typeof rawInput === "object" ? rawInput : {}) as Record<string, unknown>;
  try {
    const folder = await findFolder(id);
    const root = await agentRoot(folder);
    switch (name) {
      case "local_folder_list_files":
        return await listFiles(root, input.path, input.recursive === true || input.recursive === "true");
      case "local_folder_read_file":
        return await readFile(root, input.path);
      case "local_folder_search":
        return await searchFiles(root, input.query, input.path);
      case "local_folder_write_file":
        return await writeWithApproval(folder, root, input.path, input.content, agent);
      case "local_folder_apply_diff": {
        const current = await readFile(root, input.path);
        if (current.endsWith("…[truncated]")) throw new FolderError("The file is too large to edit with apply_diff.");
        const next = applyEdits(current, input.edits);
        return await writeWithApproval(folder, root, input.path, next, agent);
      }
    }
  } catch (error) {
    if (error instanceof FolderError) return `Error: ${error.message}`;
    const code = (error as NodeJS.ErrnoException)?.code;
    if (!code && error instanceof Error) return `Error: ${error.message}`;
    return `Error: the operation failed on the computer${code ? ` (${code})` : ""}.`;
  }
  return `Unknown local folder tool: ${name}.`;
}

async function confirmNative(win: BrowserWindow | null, message: string, detail: string): Promise<boolean> {
  const it = italian();
  const options = {
    type: "question" as const,
    buttons: it ? ["Conferma", "Annulla"] : ["Confirm", "Cancel"],
    defaultId: 1,
    cancelId: 1,
    noLink: true,
    title: "AgentCloud",
    message,
    detail,
  };
  const result = win ? await dialog.showMessageBox(win, options) : await dialog.showMessageBox(options);
  return result.response === 0;
}

/** Dove lavora l'agente per una cartella (la copia, in sandbox). Solo per il main. */
export async function linkedFolderPath(id: unknown): Promise<string | null> {
  try {
    return await agentRoot(await findFolder(id));
  } catch {
    return null;
  }
}

/**
 * Registra gli handler IPC. `isTrustedSender` decide quali pagine possono
 * usare le cartelle: solo il web app di AgentCloud o il renderer locale, mai
 * una pagina esterna finita nella finestra.
 */
export function registerFolderIpc(isTrustedSender: (url: string) => boolean): void {
  const guard = (event: IpcMainInvokeEvent): BrowserWindow | null => {
    const url = event.senderFrame?.url ?? "";
    if (!isTrustedSender(url)) throw new Error("Untrusted page");
    return BrowserWindow.fromWebContents(event.sender);
  };

  ipcMain.handle("agentcloud:folders:list", async (event) => {
    guard(event);
    return Promise.all((await readStore()).map(toPublic));
  });

  ipcMain.handle("agentcloud:folders:pick", async (event): Promise<PublicFolder | null> => {
    const win = guard(event);
    const it = italian();
    const options = {
      title: it ? "Collega una cartella" : "Link a folder",
      buttonLabel: it ? "Collega" : "Link",
      properties: ["openDirectory", "createDirectory"] as Array<"openDirectory" | "createDirectory">,
    };
    const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options);
    const chosen = result.canceled ? undefined : result.filePaths[0];
    if (!chosen) return null;

    const folders = await readStore();
    const existing = folders.find((f) => f.path === chosen);
    if (existing) return toPublic(existing);
    const folder: StoredFolder = {
      id: randomBytes(12).toString("base64url"),
      path: chosen,
      name: basename(chosen) || chosen,
      addedAt: new Date().toISOString(),
    };
    await writeStore([folder, ...folders]);
    return toPublic(folder);
  });

  ipcMain.handle("agentcloud:folders:remove", async (event, id: unknown) => {
    guard(event);
    const folders = await readStore();
    await writeStore(folders.filter((f) => f.id !== id));
  });

  ipcMain.handle("agentcloud:folders:run", async (event, id: unknown, name: unknown, input: unknown, agent: unknown) => {
    guard(event);
    return runTool(id, name, input, typeof agent === "string" && agent ? agent.slice(0, 60) : "main");
  });

  /** Istruzioni del progetto (AGENTS.md…) per il prompt: dalla cartella dell'utente. */
  ipcMain.handle("agentcloud:folders:instructions", async (event, id: unknown) => {
    guard(event);
    const folder = await findFolder(id).catch(() => null);
    return folder ? readInstructions(folder.path) : null;
  });

  /** Stato dell'ambiente di lavoro di una cartella. */
  ipcMain.handle("agentcloud:folders:workspace", async (event, id: unknown) => {
    guard(event);
    const folder = await findFolder(id);
    return {
      mode: folder.mode ?? "direct",
      git: await isGitRepo(folder.path),
      changes: await worktreeChanges(worktreePath(folder)),
      instructions: (await readInstructions(folder.path))?.file ?? null,
    };
  });

  ipcMain.handle("agentcloud:folders:setMode", async (event, id: unknown, mode: unknown) => {
    guard(event);
    const folder = await findFolder(id);
    if (mode !== "direct" && mode !== "sandbox") return;
    if (mode === "sandbox" && !(await isGitRepo(folder.path))) throw new Error("Sandbox mode needs a git repository.");
    const folders = await readStore();
    await writeStore(folders.map((f) => (f.id === folder.id ? { ...f, mode } : f)));
  });

  /** Applica le modifiche della sandbox: tutte, o un solo file. Conferma di sistema. */
  ipcMain.handle("agentcloud:folders:apply", async (event, id: unknown, relPath: unknown) => {
    const win = guard(event);
    const folder = await findFolder(id);
    const worktree = worktreePath(folder);
    const changes = await worktreeChanges(worktree);
    if (changes.length === 0) return { applied: 0 };
    const it = italian();
    if (typeof relPath === "string" && relPath) {
      const source = await resolveInside(worktree, relPath);
      const target = await resolveInside(folder.path, relPath);
      const ok = await confirmNative(win, it ? `Applicare ${relPath} alla cartella?` : `Apply ${relPath} to the folder?`, folder.name);
      if (!ok) return { applied: 0 };
      await fs.mkdir(join(target, ".."), { recursive: true });
      await fs.copyFile(source, target);
      return { applied: 1 };
    }
    const ok = await confirmNative(
      win,
      it ? `Applicare ${changes.length} modifiche alla cartella?` : `Apply ${changes.length} changes to the folder?`,
      `${folder.name}\n\n${changes.slice(0, 20).join("\n")}`,
    );
    if (!ok) return { applied: 0 };
    return { applied: await applyWorktree(folder.path, worktree) };
  });

  /**
   * Un video fatto in chat, salvato dall'utente con il suo pulsante: va nella
   * cartella vera (non nella copia sandbox). Conferma di sistema, come `apply`.
   */
  ipcMain.handle("agentcloud:folders:saveVideo", async (event, id: unknown, fileName: unknown, data: unknown) => {
    const win = guard(event);
    if (!(data instanceof ArrayBuffer)) throw new Error("Invalid video.");
    const folder = await findFolder(id);
    const it = italian();
    const ok = await confirmNative(
      win,
      it ? `Salvare il video in ${folder.name}?` : `Save the video to ${folder.name}?`,
      `${String(fileName).slice(0, 120)} · ${(data.byteLength / 1e6).toFixed(1)} MB`,
    );
    return ok ? saveVideo(folder.path, fileName, new Uint8Array(data)) : null;
  });

  ipcMain.handle("agentcloud:folders:discard", async (event, id: unknown) => {
    const win = guard(event);
    const folder = await findFolder(id);
    const it = italian();
    const ok = await confirmNative(win, it ? "Scartare le modifiche della sandbox?" : "Discard the sandbox changes?", folder.name);
    if (ok) await discardWorktree(folder.path, worktreePath(folder));
  });
}
