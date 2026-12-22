import { app, dialog, globalShortcut, ipcMain, Notification, type BrowserWindow } from "electron";
import { exec } from "node:child_process";
import { promises as fs } from "node:fs";
import { homedir } from "node:os";
import { basename } from "node:path";
import { italian, isBlockedByRule } from "./approvals";
import { runAgent } from "./artifact-agents";
import { ask, audit, backend, callerOf, storageOf, updateApp, type Caller } from "./artifact-manager";
import { agentMessages, allows, isShortcutAllowed, type PermissionTier } from "./artifact-policy";
import { commitWrite, isInside, isProtectedFile, normalizeRelPath, prepareWrite, resolveInside } from "./folder-fs";
import { dangerousReason } from "./terminal-policy";

/**
 * Gestori IPC di `window.agentCloud`. Ogni chiamata passa da `handle`, che nel
 * main riconosce l'app dalla finestra e controlla il livello approvato: il
 * preload che nasconde i metodi è comodità, il permesso vero è qui.
 */

const MAX_READ_BYTES = 10 * 1024 * 1024;
const MAX_SHORTCUTS = 5;
const MAX_AGENT_RUNS = 3;
const EXEC_TIMEOUT_MS = 60_000;

function handle(channel: string, needed: PermissionTier, run: (caller: Caller, ...args: unknown[]) => unknown): void {
  ipcMain.handle(`artifact:${channel}`, async (event, ...args) => {
    // Solo il documento dell'app, mai un iframe che ha creato.
    if (event.senderFrame !== event.sender.mainFrame) throw new Error("Unknown app window");
    const caller = callerOf(event.sender);
    if (!allows(caller.tier, needed)) {
      await audit(caller.app, channel, "", "denied: permission not granted");
      throw new Error(`This app does not have the "${needed}" permission`);
    }
    return run(caller, ...args);
  });
}

/** Azione sul computer: riga nel registro PRIMA di agire, poi l'esito. */
async function audited<T>({ app: installed }: Caller, action: string, detail: string, run: () => Promise<T>): Promise<T> {
  await audit(installed, action, detail, "started");
  try {
    const result = await run();
    await audit(installed, action, detail, "done");
    return result;
  } catch (error) {
    await audit(installed, action, detail, `failed: ${error instanceof Error ? error.message : "error"}`);
    throw error;
  }
}

/* ── default: agenti ──────────────────────────────────────────────────── */

const agentRuns = new Map<string, number>();

async function agentsRun({ app: installed, win }: Caller, slug: unknown, payload: unknown) {
  if (typeof slug !== "string" || !/^[a-z0-9-]{1,60}$/.test(slug)) throw new Error("Invalid agent");
  const messages = agentMessages(payload);
  if (!messages) throw new Error("Invalid payload: pass a string or { messages: [{ role, content }] }");
  const active = agentRuns.get(installed.id) ?? 0;
  if (active >= MAX_AGENT_RUNS) throw new Error("Too many agent runs at the same time");
  agentRuns.set(installed.id, active + 1);
  try {
    return await runAgent(
      slug,
      messages,
      (body) =>
        backend("/api/agent/run", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
          signal: AbortSignal.timeout(5 * 60_000),
        }),
      async (tool, input) => {
        const it = italian();
        return (
          (await ask(win, {
            message: it ? `«${installed.title}» vuole eseguire un'azione` : `“${installed.title}” wants to perform an action`,
            detail: `${tool}\n\n${JSON.stringify(input, null, 2)?.slice(0, 1500) ?? ""}`,
            buttons: it ? ["Approva", "Rifiuta"] : ["Approve", "Deny"],
          })) === 0
        );
      },
    );
  } catch (error) {
    console.error("agents.run:", error);
    return { ok: false, text: "", error: "AgentCloud could not be reached" };
  } finally {
    agentRuns.set(installed.id, (agentRuns.get(installed.id) ?? 1) - 1);
  }
}

/* ── app: sistema operativo ───────────────────────────────────────────── */

/** Scorciatoie attive per finestra: si liberano quando la finestra si chiude. */
const shortcuts = new WeakMap<BrowserWindow, Set<string>>();

function registerShortcut({ win }: Caller, accelerator: unknown): boolean {
  if (!isShortcutAllowed(accelerator)) throw new Error("Use at least two modifiers and one letter, number or F key");
  let owned = shortcuts.get(win);
  if (!owned) {
    const own = (owned = new Set<string>());
    shortcuts.set(win, own);
    win.once("closed", () => own.forEach((a) => globalShortcut.unregister(a)));
  }
  if (owned.has(accelerator)) return true;
  if (owned.size >= MAX_SHORTCUTS) throw new Error(`An app can register up to ${MAX_SHORTCUTS} shortcuts`);
  const registered = globalShortcut.register(accelerator, () => win.webContents.send("artifact:os:shortcut", accelerator));
  if (registered) owned.add(accelerator);
  return registered;
}

/* ── full: cartella autorizzata ───────────────────────────────────────── */

async function pickFolder(caller: Caller): Promise<{ name: string } | null> {
  const it = italian();
  const picked = await dialog.showOpenDialog(caller.win, {
    title: it ? `Cartella per «${caller.app.title}»` : `Folder for “${caller.app.title}”`,
    buttonLabel: it ? "Consenti lettura e scrittura" : "Allow read and write",
    properties: ["openDirectory", "createDirectory"],
  });
  if (picked.canceled || !picked.filePaths[0]) return null;
  const folder = await fs.realpath(picked.filePaths[0]);
  // Home, disco intero o dati di AgentCloud: troppo per un'app.
  const own = app.getPath("userData");
  if (isInside(folder, homedir()) || isInside(folder, own) || isInside(own, folder)) {
    throw new Error(it ? "Scegli una cartella più specifica" : "Choose a more specific folder");
  }
  await audited(caller, "fs.pickFolder", folder, () => updateApp(caller.app.id, { folder }));
  return { name: basename(folder) };
}

function folderOf({ app: installed }: Caller): string {
  if (!installed.folder) throw new Error("No folder: call fs.pickFolder() first");
  return installed.folder;
}

const list = (caller: Caller, path: unknown) =>
  audited(caller, "fs.list", String(path ?? ""), async () => {
    const target = await resolveInside(folderOf(caller), normalizeRelPath(path));
    const entries = await fs.readdir(target, { withFileTypes: true });
    return entries
      .filter((e) => (e.isFile() || e.isDirectory()) && !isProtectedFile(e.name))
      .map((e) => ({ name: e.name, type: e.isDirectory() ? "folder" : "file" }));
  });

const read = (caller: Caller, path: unknown) =>
  audited(caller, "fs.read", String(path), async () => {
    const relPath = normalizeRelPath(path);
    const target = await fs.realpath(await resolveInside(folderOf(caller), relPath));
    // Anche il nome vero: un link `note.txt → .env` non deve scavalcare la protezione.
    if (isProtectedFile(relPath) || isProtectedFile(target)) throw new Error("This file may contain secrets");
    if ((await fs.stat(target)).size > MAX_READ_BYTES) throw new Error("File too large (max 10 MB)");
    return fs.readFile(target, "utf8");
  });

const write = (caller: Caller, path: unknown, content: unknown) =>
  audited(caller, "fs.write", `${String(path)} (${typeof content === "string" ? Buffer.byteLength(content) : 0} bytes)`, async () => {
    await commitWrite(await prepareWrite(folderOf(caller), path, content));
  });

/* ── full: comandi ────────────────────────────────────────────────────── */

async function execCommand(caller: Caller, raw: unknown): Promise<{ code: number; stdout: string; stderr: string }> {
  const { app: installed, win } = caller;
  const command = typeof raw === "string" ? raw.trim() : "";
  if (!command || command.length > 4000 || /[\r\n]/.test(command)) throw new Error("Send one command line (max 4000 characters)");
  const danger = dangerousReason(command);
  const deny = async (reason: string): Promise<never> => {
    await audit(installed, "os.exec", command, `denied: ${reason}`);
    throw new Error(`Command not run: ${reason}`);
  };
  // I "Blocca sempre" dell'utente valgono anche per le app.
  if (await isBlockedByRule({ kind: "command", folderId: null, command, readOnly: false, danger })) await deny("blocked by a user rule");
  if (danger || !installed.commands.includes(command)) {
    const it = italian();
    const buttons = it ? ["Esegui", "Blocca"] : ["Run", "Block"];
    // I comandi distruttivi si chiedono ogni volta.
    if (!danger) buttons.splice(1, 0, it ? "Consenti sempre questo comando" : "Always allow this command");
    const answer = await ask(win, {
      message: it ? `«${installed.title}» vuole eseguire un comando` : `“${installed.title}” wants to run a command`,
      detail: [command, danger].filter(Boolean).join("\n\n"),
      buttons,
    });
    if (answer === buttons.length - 1) await deny("the user blocked it");
    if (answer === 1) await updateApp(installed.id, { commands: [...installed.commands, command] });
  }
  await audit(installed, "os.exec", command, "started");
  const result = await new Promise<{ code: number; stdout: string; stderr: string }>((resolve) => {
    exec(
      command,
      { cwd: installed.folder ?? homedir(), timeout: EXEC_TIMEOUT_MS, maxBuffer: 1024 * 1024, windowsHide: true },
      (error, stdout, stderr) =>
        resolve({ code: error ? (typeof error.code === "number" ? error.code : -1) : 0, stdout, stderr: stderr || (typeof error?.code === "number" ? "" : (error?.message ?? "")) }),
    );
  });
  await audit(installed, "os.exec", command, `exit ${result.code}`);
  return result;
}

/* ── Registrazione ────────────────────────────────────────────────────── */

export function registerArtifactIpc(): void {
  handle("storage:get", "default", ({ app: a }, key) => storageOf(a.id).get(key));
  handle("storage:set", "default", ({ app: a }, key, value) => storageOf(a.id).set(key, value));
  handle("storage:delete", "default", ({ app: a }, key) => storageOf(a.id).delete(key));
  handle("storage:keys", "default", ({ app: a }) => storageOf(a.id).keys());
  handle("agents:run", "default", agentsRun);

  handle("os:notify", "app", ({ app: a, win }, raw) => {
    const { title, body } = (raw ?? {}) as { title?: unknown; body?: unknown };
    if (typeof title !== "string" || !title.trim()) throw new Error("A notification needs a title");
    // Il nome dell'app c'è sempre: una notifica non può fingersi di sistema.
    const notification = new Notification({
      title: `${a.title}: ${title.slice(0, 120)}`,
      body: typeof body === "string" ? body.slice(0, 500) : "",
    });
    notification.on("click", () => !win.isDestroyed() && win.show());
    notification.show();
  });
  handle("os:always-on-top", "app", ({ win }, on) => win.setAlwaysOnTop(on === true));
  handle("os:shortcut:register", "app", registerShortcut);
  handle("os:shortcut:unregister", "app", ({ win }, accelerator) => {
    if (shortcuts.get(win)?.delete(accelerator as string)) globalShortcut.unregister(accelerator as string);
  });

  handle("fs:pick-folder", "full", pickFolder);
  handle("fs:list", "full", list);
  handle("fs:read", "full", read);
  handle("fs:write", "full", write);
  handle("os:exec", "full", execCommand);
}
