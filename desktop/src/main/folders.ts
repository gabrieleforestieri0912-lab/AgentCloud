import { app, BrowserWindow, dialog, ipcMain, type IpcMainInvokeEvent } from "electron";
import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import { basename, join } from "node:path";
import {
  FolderError,
  commitWrite,
  listFiles,
  prepareWrite,
  readFile,
  readGitBranch,
  searchFiles,
} from "./folder-fs";

/**
 * Cartelle del computer collegate all'app (menu "+" della chat).
 *
 * La pagina (il web app, remoto) non vede mai un percorso: riceve un id opaco
 * e il nome della cartella. Solo il main conosce il percorso, e solo per le
 * cartelle che l'UTENTE ha scelto nel selettore di sistema: la pagina non può
 * aggiungere un percorso da sola.
 *
 * Ogni scrittura chiede il permesso con una finestra di sistema, mostrata dal
 * main: nemmeno una pagina compromessa può scrivere sul disco senza un clic
 * dell'utente.
 */

type StoredFolder = { id: string; path: string; name: string; addedAt: string };

/** Quello che vede la pagina: niente percorso. */
export type PublicFolder = { id: string; name: string; branch: string | null };

const MAX_FOLDERS = 20;
const TOOL_NAMES = new Set([
  "local_folder_list_files",
  "local_folder_read_file",
  "local_folder_search",
  "local_folder_write_file",
]);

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

/** Chiede il permesso di scrivere un file. Default: rifiuta. */
async function confirmWrite(
  win: BrowserWindow | null,
  folder: StoredFolder,
  relPath: string,
  exists: boolean,
  bytes: number,
): Promise<boolean> {
  const it = italian();
  const options = {
    type: "question" as const,
    buttons: it ? ["Consenti", "Rifiuta"] : ["Allow", "Deny"],
    defaultId: 1,
    cancelId: 1,
    noLink: true,
    title: "AgentCloud",
    message: it
      ? `Consentire all'agente di ${exists ? "modificare" : "creare"} "${relPath}"?`
      : `Allow the agent to ${exists ? "overwrite" : "create"} "${relPath}"?`,
    detail: it
      ? `Cartella: ${folder.name}\n${exists ? "Il contenuto attuale del file verrà sostituito." : "Verrà creato un nuovo file."} (${bytes} byte)`
      : `Folder: ${folder.name}\n${exists ? "The current content of the file will be replaced." : "A new file will be created."} (${bytes} bytes)`,
  };
  const result = win ? await dialog.showMessageBox(win, options) : await dialog.showMessageBox(options);
  return result.response === 0;
}

/** Esegue un tool `local_folder_*` e restituisce il testo per il modello. */
async function runTool(
  win: BrowserWindow | null,
  id: unknown,
  name: unknown,
  rawInput: unknown,
): Promise<string> {
  if (typeof name !== "string" || !TOOL_NAMES.has(name)) return `Unknown local folder tool: ${String(name)}.`;
  const input = (rawInput && typeof rawInput === "object" ? rawInput : {}) as Record<string, unknown>;
  try {
    const folder = await findFolder(id);
    switch (name) {
      case "local_folder_list_files":
        return await listFiles(folder.path, input.path, input.recursive === true || input.recursive === "true");
      case "local_folder_read_file":
        return await readFile(folder.path, input.path);
      case "local_folder_search":
        return await searchFiles(folder.path, input.query, input.path);
      case "local_folder_write_file": {
        const prepared = await prepareWrite(folder.path, input.path, input.content);
        const allowed = await confirmWrite(win, folder, prepared.relPath, prepared.exists, prepared.bytes);
        if (!allowed) {
          return `The user denied writing ${prepared.relPath}: the file was NOT changed.`;
        }
        await commitWrite(prepared);
        return `File ${prepared.exists ? "updated" : "created"}: ${prepared.relPath} (${prepared.bytes} bytes).`;
      }
    }
  } catch (error) {
    if (error instanceof FolderError) return `Error: ${error.message}`;
    const code = (error as NodeJS.ErrnoException)?.code;
    return `Error: the operation failed on the computer${code ? ` (${code})` : ""}.`;
  }
  return `Unknown local folder tool: ${name}.`;
}

/** Percorso di una cartella collegata (solo per il main: la pagina non lo vede mai). */
export async function linkedFolderPath(id: unknown): Promise<string | null> {
  return findFolder(id).then((f) => f.path, () => null);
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

  ipcMain.handle("agentcloud:folders:run", async (event, id: unknown, name: unknown, input: unknown) => {
    const win = guard(event);
    return runTool(win, id, name, input);
  });
}
