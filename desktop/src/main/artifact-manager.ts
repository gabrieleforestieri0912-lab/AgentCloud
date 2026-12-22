/// <reference types="electron-vite/node" />
import { app, BrowserWindow, dialog, ipcMain, Menu, nativeImage, protocol, session, shell, Tray } from "electron";
import { promises as fs } from "node:fs";
import { join } from "node:path";
import logo from "../renderer/assets/logo.png?asset";
import { italian } from "./approvals";
import {
  APP_CSP,
  APP_SCHEME,
  allows,
  canGrant,
  isAppId,
  lowestTier,
  parseInstallLink,
  parseRegistry,
  parseRemoteApp,
  permissionLines,
  planUpdate,
  sessionTier,
  type Identity,
  type InstalledApp,
  type PermissionTier,
  type RemoteApp,
} from "./artifact-policy";
import { ArtifactStorage } from "./artifact-storage";

/**
 * Artefatti installati come app: installazione (ponte della pagina o
 * `agentcloud://install`), registro locale, aggiornamenti, finestre isolate e
 * menu nella barra di sistema. Cosa può fare un'app aperta lo decidono i
 * gestori in artifact-ipc-handlers.ts.
 *
 * Il contenuto arriva solo dal backend, con la sessione dell'utente: un link
 * `agentcloud://` porta un id, mai codice. E niente si installa senza la
 * finestra di conferma del sistema.
 */

type Host = { webUrl: string | null; showMainWindow: () => void };
type Fetched = { identity: Identity; app: RemoteApp | null };
type Running = { win: BrowserWindow; tier: PermissionTier };

let host: Host = { webUrl: null, showMainWindow: () => undefined };
let registry: InstalledApp[] = [];
let tray: Tray | null = null;
let quitting = false;
/** Finestre aperte, per id dell'app. */
const running = new Map<string, Running>();
const storages = new Map<string, ArtifactStorage>();
/** Installazione o apertura in corso: un doppio clic non ne avvia due. */
const pending = new Map<string, Promise<boolean>>();

const registryPath = () => join(app.getPath("userData"), "apps-registry.json");
const auditPath = () => join(app.getPath("userData"), "artifact-audit.jsonl");
const appDir = (id: string) => join(app.getPath("userData"), "artifact-apps", id);
const partitionOf = (id: string) => session.fromPartition(`persist:artifact-${id}`);

/* ── Registro ─────────────────────────────────────────────────────────── */

async function loadRegistry(): Promise<void> {
  const raw = await fs.readFile(registryPath(), "utf8").catch(() => null);
  if (raw === null) return;
  try {
    registry = parseRegistry(JSON.parse(raw));
  } catch {
    // Illeggibile: si riparte vuoti ma senza sovrascrivere l'originale.
    await fs.rename(registryPath(), `${registryPath()}.corrupt`);
  }
}

let saving: Promise<void> = Promise.resolve();
async function saveRegistry(next: InstalledApp[]): Promise<void> {
  registry = next;
  refreshTray();
  const write = async () => {
    await fs.writeFile(`${registryPath()}.tmp`, JSON.stringify(registry, null, 2), { mode: 0o600 });
    await fs.rename(`${registryPath()}.tmp`, registryPath());
  };
  saving = saving.then(write, write);
  await saving;
}

export const updateApp = (id: string, change: Partial<InstalledApp>): Promise<void> =>
  saveRegistry(registry.map((a) => (a.id === id ? { ...a, ...change } : a)));

/* ── Per i gestori IPC ────────────────────────────────────────────────── */

export type Caller = { app: InstalledApp; win: BrowserWindow; tier: PermissionTier };

/**
 * App a cui appartiene la finestra che chiama. L'id lo dà la finestra stessa,
 * mai un argomento dell'artefatto; il livello è il più basso fra quello
 * approvato nel registro e quello con cui è stata aperta.
 */
export function callerOf(sender: Electron.WebContents): Caller {
  for (const [id, { win, tier }] of running) {
    if (win.isDestroyed() || win.webContents !== sender) continue;
    const installed = registry.find((a) => a.id === id);
    if (installed) return { app: installed, win, tier: lowestTier(tier, installed.tier) };
  }
  throw new Error("Unknown app window");
}

export function storageOf(id: string): ArtifactStorage {
  let storage = storages.get(id);
  if (!storage) storages.set(id, (storage = new ArtifactStorage(join(appDir(id), "storage"))));
  return storage;
}

/** Registro attività: una riga JSON per azione sul computer. Se non si scrive, l'azione non parte. */
export function audit(installed: InstalledApp, action: string, detail: string, outcome: string): Promise<void> {
  // shortcut: il file non ruota; aggiungere un tetto se qualcuno supera qualche MB.
  const line = { at: new Date().toISOString(), artifactId: installed.id, app: installed.title, action, detail, outcome };
  return fs.appendFile(auditPath(), `${JSON.stringify(line)}\n`, { mode: 0o600 });
}

/** Richiesta al backend con i cookie della finestra principale: la sessione resta nel main. */
export function backend(path: string, init: RequestInit = {}): Promise<Response> {
  if (!host.webUrl) return Promise.reject(new Error("AgentCloud is not available in native mode"));
  return session.defaultSession.fetch(new URL(path, host.webUrl).href, { ...init, credentials: "include" });
}

type Question = Pick<Electron.MessageBoxOptions, "message" | "detail"> & { buttons: string[]; type?: "warning" | "info" };
const asking = new Set<BrowserWindow | null>();

/** Finestra di sistema; l'ultimo pulsante è sempre "no". Una alla volta per finestra: niente raffiche. */
export async function ask(win: BrowserWindow | null, question: Question): Promise<number> {
  const refuse = question.buttons.length - 1;
  if (asking.has(win)) return refuse;
  asking.add(win);
  try {
    const options = { type: "warning" as const, noLink: true, title: "AgentCloud", defaultId: refuse, cancelId: refuse, ...question };
    const parent = win && !win.isDestroyed() ? win : null;
    if (parent && !parent.isVisible()) parent.show();
    return (parent ? await dialog.showMessageBox(parent, options) : await dialog.showMessageBox(options)).response;
  } finally {
    asking.delete(win);
  }
}

const tell = (message: string, detail = "") => ask(null, { type: "info", message, detail, buttons: ["OK"] });

/* ── Installazione e aggiornamento ────────────────────────────────────── */

async function fetchApp(id: string): Promise<Fetched> {
  const offline: Fetched = { identity: { status: "offline" }, app: null };
  try {
    const res = await backend(`/api/apps/${id}`, { signal: AbortSignal.timeout(6000) });
    if (res.status === 401) return { identity: { status: "signed_out" }, app: null };
    if (res.status !== 200 && res.status !== 404) return offline;
    const data = (await res.json()) as { currentUserId?: unknown };
    if (typeof data.currentUserId !== "string") return offline;
    return { identity: { status: "user", userId: data.currentUserId }, app: parseRemoteApp(data, id) };
  } catch {
    return offline;
  }
}

async function askPermissions(remote: RemoteApp, update: boolean): Promise<boolean> {
  const it = italian();
  const message = update
    ? it ? `«${remote.title}» chiede nuovi permessi` : `“${remote.title}” asks for new permissions`
    : it ? `Installare «${remote.title}»?` : `Install “${remote.title}”?`;
  const detail = [
    it ? "L'app potrà:" : "The app will be able to:",
    ...permissionLines(remote.tier, it).map((line) => `• ${line}`),
    "",
    it ? "È stata creata da un agente AI: approva solo ciò che ti aspetti." : "It was created by an AI agent: approve only what you expect.",
  ].join("\n");
  const buttons = update
    ? it ? ["Approva e aggiorna", "Tieni la versione attuale"] : ["Approve and update", "Keep the current version"]
    : it ? ["Installa", "Annulla"] : ["Install", "Cancel"];
  return (await ask(null, { message, detail, buttons })) === 0;
}

async function writeContent(remote: RemoteApp): Promise<void> {
  await fs.mkdir(appDir(remote.id), { recursive: true });
  const file = join(appDir(remote.id), "index.html");
  await fs.writeFile(`${file}.tmp`, remote.content, "utf8");
  await fs.rename(`${file}.tmp`, file);
}

async function installNew(id: string): Promise<boolean> {
  const it = italian();
  const { identity, app: remote } = await fetchApp(id);
  if (identity.status === "signed_out") {
    host.showMainWindow();
    await tell(
      it ? "Accedi ad AgentCloud per installare l'app" : "Sign in to AgentCloud to install the app",
      it ? "Poi premi di nuovo «Installa come App»." : "Then press “Install as App” again.",
    );
    return false;
  }
  if (identity.status === "offline") {
    await tell(it ? "Non riesco a scaricare l'app" : "Couldn't download the app", it ? "Controlla la connessione e riprova." : "Check your connection and try again.");
    return false;
  }
  if (!remote) {
    await tell(it ? "App non trovata" : "App not found", it ? "Potrebbe essere di un altro account." : "It may belong to another account.");
    return false;
  }
  if (!canGrant(remote.tier, remote.authorId, identity.userId)) {
    await tell(
      it ? "Questa app chiede l'accesso al computer" : "This app asks for computer access",
      it ? "È consentito solo agli artefatti creati da te." : "It is only allowed for artifacts you created.",
    );
    return false;
  }
  if (!(await askPermissions(remote, false))) return false;
  await writeContent(remote);
  await saveRegistry([
    ...registry,
    {
      id,
      title: remote.title,
      version: remote.version,
      tier: remote.tier,
      authorId: remote.authorId,
      userId: identity.userId,
      installedAt: new Date().toISOString(),
      commands: [],
    },
  ]);
  if (allows(remote.tier, "full")) await audit(registry.at(-1)!, "install", remote.tier, "approved");
  await openWindow(id, remote.tier);
  return true;
}

async function openInstalled(installed: InstalledApp): Promise<boolean> {
  const it = italian();
  const { id } = installed;
  const { identity, app: remote } = await fetchApp(id);
  if (sessionTier(installed, identity) === null) {
    running.get(id)?.win.destroy();
    await tell(
      it ? `«${installed.title}» è di un altro account` : `“${installed.title}” belongs to another account`,
      it ? "Accedi con l'account che l'ha installata." : "Sign in with the account that installed it.",
    );
    return false;
  }
  const plan = remote ? planUpdate(installed, remote) : "none";
  if (remote && plan !== "none") {
    const accepted = canGrant(remote.tier, remote.authorId, installed.userId) && (plan === "silent" || (await askPermissions(remote, true)));
    if (accepted) {
      await writeContent(remote);
      // Se l'artefatto ora chiede meno, il permesso si riduce con lui.
      await updateApp(id, { title: remote.title, version: remote.version, tier: remote.tier, declinedVersion: undefined });
      if (plan === "approve") await audit(installed, "update", `${installed.tier} → ${remote.tier}`, "approved");
      running.get(id)?.win.destroy();
    } else {
      await updateApp(id, { declinedVersion: remote.version });
    }
  }
  const current = registry.find((a) => a.id === id);
  if (!current) return false;
  await openWindow(id, sessionTier(current, identity) ?? "default");
  return true;
}

/** Installa l'artefatto, o lo apre (cercando aggiornamenti) se c'è già. */
export function openApp(id: string): Promise<boolean> {
  const current = pending.get(id);
  if (current) return current;
  const installed = registry.find((a) => a.id === id);
  const task = (installed ? openInstalled(installed) : installNew(id))
    .catch(async (error: unknown) => {
      console.error("App dell'artefatto:", error);
      await tell(italian() ? "Non riesco ad aprire l'app" : "Couldn't open the app", error instanceof Error ? error.message : "");
      return false;
    })
    .finally(() => pending.delete(id));
  pending.set(id, task);
  return task;
}

/** True se il deep link era un'installazione (gestita qui). */
export function handleInstallLink(url: string): boolean {
  const id = parseInstallLink(url);
  if (id) void openApp(id);
  return id !== null;
}

async function uninstall(installed: InstalledApp): Promise<void> {
  const it = italian();
  const answer = await ask(null, {
    message: it ? `Disinstallare «${installed.title}»?` : `Uninstall “${installed.title}”?`,
    detail: it
      ? "I dati salvati dall'app su questo computer vengono eliminati. L'artefatto resta nella chat."
      : "The data the app saved on this computer is deleted. The artifact stays in the chat.",
    buttons: it ? ["Disinstalla", "Annulla"] : ["Uninstall", "Cancel"],
  });
  if (answer !== 0) return;
  running.get(installed.id)?.win.destroy();
  await saveRegistry(registry.filter((a) => a.id !== installed.id));
  storages.delete(installed.id);
  await partitionOf(installed.id).clearStorageData();
  await fs.rm(appDir(installed.id), { recursive: true, force: true });
  // shortcut: libera il posto nell'account; su un altro computer l'app resta ma non si aggiorna più.
  await backend(`/api/apps/${installed.id}`, { method: "DELETE" }).catch(() => undefined);
}

/* ── Finestra isolata ─────────────────────────────────────────────────── */

function prepareSession(id: string): Electron.Session {
  const ses = partitionOf(id);
  if (ses.protocol.isProtocolHandled(APP_SCHEME)) return ses;
  ses.protocol.handle(APP_SCHEME, async (request) => {
    const url = new URL(request.url);
    if (url.hostname !== id || url.pathname !== "/") return new Response(null, { status: 404 });
    return new Response(await fs.readFile(join(appDir(id), "index.html")), {
      headers: { "Content-Type": "text/html; charset=utf-8", "Content-Security-Policy": APP_CSP, "X-Content-Type-Options": "nosniff" },
    });
  });
  // Seconda barriera oltre alla CSP: dalla partizione non esce nessuna richiesta di rete.
  ses.webRequest.onBeforeRequest((details, callback) =>
    callback({ cancel: !/^(agentcloud-app|data|blob|devtools):/.test(details.url) }),
  );
  // Fotocamera, posizione, notifiche web…: le funzioni di sistema passano solo da window.agentCloud.
  ses.setPermissionRequestHandler((_wc, permission, callback) => callback(permission === "clipboard-sanitized-write"));
  ses.setPermissionCheckHandler((_wc, permission) => permission === "clipboard-sanitized-write");
  return ses;
}

async function openWindow(id: string, tier: PermissionTier): Promise<void> {
  const open = running.get(id);
  if (open && open.tier === tier) {
    if (open.win.isMinimized()) open.win.restore();
    open.win.show();
    open.win.focus();
    return;
  }
  // Livello diverso da prima (es. sessione scaduta): il preload va ricostruito.
  open?.win.destroy();

  const installed = registry.find((a) => a.id === id);
  if (!installed) return;
  const win = new BrowserWindow({
    width: 960,
    height: 680,
    minWidth: 320,
    minHeight: 240,
    title: installed.title,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, "../preload/artifact.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      session: prepareSession(id),
      additionalArguments: [`--artifact-id=${id}`, `--approved-permissions=${tier}`],
    },
  });
  running.set(id, { win, tier });
  refreshTray();

  // Il titolo resta quello approvato: la pagina non può spacciarsi per un'altra app.
  win.on("page-title-updated", (event) => event.preventDefault());
  win.webContents.setWebRTCIPHandlingPolicy("disable_non_proxied_udp");
  // La finestra mostra solo il suo artefatto: i link escono nel browser, previa conferma
  // (l'indirizzo può contenere dati dell'app).
  const external = async (url: string) => {
    if (!/^https?:\/\//i.test(url)) return;
    const it = italian();
    const answer = await ask(win, {
      message: it ? "Aprire questo link nel browser?" : "Open this link in the browser?",
      detail: url.slice(0, 500),
      buttons: it ? ["Apri", "Annulla"] : ["Open", "Cancel"],
    });
    if (answer === 0) await shell.openExternal(url);
  };
  win.webContents.setWindowOpenHandler(({ url }) => {
    void external(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    event.preventDefault();
    void external(url);
  });
  // Dal livello `app` in su chiudere la finestra lascia l'app attiva nella barra di sistema.
  win.on("close", (event) => {
    if (quitting || !allows(tier, "app") || !tray) return;
    event.preventDefault();
    win.hide();
  });
  win.on("closed", () => {
    if (running.get(id)?.win === win) running.delete(id);
    refreshTray();
  });
  await win.loadURL(`${APP_SCHEME}://${id}/`);
}

/* ── Barra di sistema ─────────────────────────────────────────────────── */

function refreshTray(): void {
  if (registry.length === 0) {
    tray?.destroy();
    tray = null;
    return;
  }
  if (!tray) {
    const size = process.platform === "darwin" ? 18 : 16;
    try {
      tray = new Tray(nativeImage.createFromPath(logo).resize({ width: size, height: size }));
    } catch (error) {
      // Desktop senza area di notifica: le app si aprono comunque dalla chat.
      console.error("Tray non disponibile:", error);
      return;
    }
    tray.setToolTip("AgentCloud");
  }
  const it = italian();
  // `&` nelle voci di menu è l'acceleratore: raddoppiato resta un carattere.
  const label = (title: string) => title.replace(/&/g, "&&");
  tray.setContextMenu(
    Menu.buildFromTemplate([
      { label: it ? "Apri AgentCloud" : "Open AgentCloud", click: () => host.showMainWindow() },
      { type: "separator" },
      ...registry.map((installed) => {
        const open = running.has(installed.id);
        return {
          label: `${label(installed.title)}${open ? "  •" : ""}`,
          submenu: [
            { label: it ? "Apri" : "Open", click: () => void openApp(installed.id) },
            { label: it ? "Chiudi" : "Quit", enabled: open, click: () => running.get(installed.id)?.win.destroy() },
            { type: "separator" as const },
            { label: it ? "Disinstalla…" : "Uninstall…", click: () => void uninstall(installed) },
          ],
        };
      }),
      { type: "separator" },
      ...(registry.some((a) => a.tier === "full")
        ? [{ label: it ? "Registro attività" : "Activity log", click: () => shell.showItemInFolder(auditPath()) }]
        : []),
      { label: it ? "Esci" : "Quit AgentCloud", click: () => app.quit() },
    ]),
  );
}

/* ── Avvio ────────────────────────────────────────────────────────────── */

/** Da chiamare prima di `app.whenReady()`: gli schemi si registrano una volta sola. */
export function registerAppScheme(): void {
  protocol.registerSchemesAsPrivileged([{ scheme: APP_SCHEME, privileges: { standard: true, secure: true } }]);
}

export async function startArtifactApps(options: Host, isTrustedSender: (url: string) => boolean): Promise<void> {
  host = options;
  app.on("before-quit", () => {
    quitting = true;
  });
  ipcMain.handle("agentcloud:apps:install", async (event, id: unknown) => {
    if (!isTrustedSender(event.senderFrame?.url ?? "")) throw new Error("Untrusted page");
    return { ok: isAppId(id) && (await openApp(id)) };
  });
  await loadRegistry();
  refreshTray();
}
