import { app, BrowserWindow, shell } from "electron";
import { join } from "node:path";
import { isAuthUrl, isTrustedSender, resolveTargetUrl } from "./target";
import { registerFolderIpc } from "./folders";
import { attachBrowserWindow, registerBrowserIpc } from "./browser";
import { attachTerminalWindow, registerTerminalIpc } from "./terminal";
import { registerApprovalIpc, setApprovalWindow } from "./approvals";
import { registerEnvVaultIpc } from "./env-vault";
import { attachMcpWindow, registerMcpIpc } from "./mcp-local";
import { handleInstallLink, registerAppScheme, startArtifactApps } from "./artifact-manager";
import { registerArtifactIpc } from "./artifact-ipc-handlers";
import { registerUpdateIpc } from "./updater";

/**
 * Processo main: una finestra, navigazione esterna nel browser di sistema,
 * deep-link `agentcloud://` per il ritorno OAuth, single-instance.
 *
 * Niente credenziali qui: la sessione vive nel renderer (Supabase, come una
 * SPA). Il main inoltra solo l'URL di callback OAuth alla finestra.
 *
 * LA FINESTRA CARICA IL WEB APP (di default): il prodotto è il sito, quindi il
 * desktop non ne reimplementa l'interfaccia — la ottiene per costruzione, senza
 * doppia manutenzione. Il renderer nativo resta disponibile come "client
 * leggero" con AGENTCLOUD_DESKTOP_MODE=native.
 */

const PROTOCOL = "agentcloud";
let mainWindow: BrowserWindow | null = null;
/** Deep link arrivato prima che l'app fosse pronta (avviata dal link stesso). */
let earlyLink: string | null = null;
let ready = false;

/** L'URL da caricare: il web app, o null per il renderer nativo. */
function targetUrl(): string | null {
  return resolveTargetUrl({
    mode: process.env.AGENTCLOUD_DESKTOP_MODE,
    webUrl: process.env.AGENTCLOUD_WEB_URL,
    isDev: Boolean(process.env["ELECTRON_RENDERER_URL"]),
  });
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 900,
    minHeight: 620,
    title: "AgentCloud",
    backgroundColor: "#09090b",
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, "../preload/index.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  // Le app degli artefatti possono restare aperte senza la finestra principale.
  mainWindow.on("closed", () => {
    mainWindow = null;
  });

  setApprovalWindow(mainWindow);
  attachBrowserWindow(mainWindow);
  attachTerminalWindow(mainWindow);
  attachMcpWindow(mainWindow);

  // I link esterni (marketplace, integrazioni, documenti) si aprono nel browser
  // di sistema, mai nella finestra.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    void shell.openExternal(url);
    return { action: "deny" };
  });

  // Anche le NAVIGAZIONI verso l'autenticazione vanno nel browser di sistema:
  // Google (e gli altri provider) rifiutano l'OAuth dentro una webview
  // incorporata ("This browser or app may not be secure"). Il ritorno arriva
  // con il deep link agentcloud://auth, che il main inoltra alla finestra.
  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!isAuthUrl(url)) return;
    event.preventDefault();
    void shell.openExternal(url);
  });

  const web = targetUrl();
  if (web) {
    // Il web app: se non si carica (rete assente, sito giù) si apre nel
    // browser di sistema invece di lasciare una finestra vuota.
    mainWindow.webContents.on("did-fail-load", (_event, errorCode, errorDescription) => {
      console.error("Caricamento del web app fallito:", errorCode, errorDescription);
      void shell.openExternal(web);
    });
    void mainWindow.loadURL(web);
  } else if (process.env["ELECTRON_RENDERER_URL"]) {
    void mainWindow.loadURL(process.env["ELECTRON_RENDERER_URL"]);
  } else {
    void mainWindow.loadFile(join(__dirname, "../renderer/index.html"));
  }
}

function showMainWindow(): void {
  if (!mainWindow) return createWindow();
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
}

const deepLinkIn = (argv: string[]) => argv.find((a) => a.startsWith(`${PROTOCOL}://`));

/**
 * agentcloud://install?artifactId=… installa un artefatto (artifact-manager);
 * il resto, cioè agentcloud://auth?... (ritorno OAuth), va al renderer.
 */
function handleDeepLink(url: string): void {
  if (!url.startsWith(`${PROTOCOL}://`)) return;
  if (!ready) {
    earlyLink = url;
    return;
  }
  if (handleInstallLink(url)) return;
  showMainWindow();
  mainWindow?.webContents.send("agentcloud:deep-link", url);
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", (_event, argv) => {
    const url = deepLinkIn(argv);
    if (url) handleDeepLink(url);
    else if (ready) showMainWindow();
  });
  // macOS: protocollo invocato da app già aperto.
  app.on("open-url", (event, url) => {
    event.preventDefault();
    handleDeepLink(url);
  });

  registerAppScheme();
  void app.whenReady().then(async () => {
    // Registra agentcloud:// come protocollo dell'app (login Google).
    if (!app.isDefaultProtocolClient(PROTOCOL)) {
      app.setAsDefaultProtocolClient(PROTOCOL);
    }
    // Cartelle del computer collegate alla chat: solo il web app di
    // AgentCloud (o il renderer locale) può usarle.
    const web = targetUrl();
    const trusted = (url: string) =>
      isTrustedSender(url, { webUrl: web, rendererUrl: process.env["ELECTRON_RENDERER_URL"] });
    registerFolderIpc(trusted);
    // Browser dell'agente nel pannello a destra della chat.
    registerBrowserIpc(trusted);
    // Terminali (PTY) condivisi tra utente e agente.
    registerTerminalIpc(trusted);
    registerApprovalIpc(trusted);
    registerEnvVaultIpc(trusted);
    registerMcpIpc(trusted);
    registerUpdateIpc(trusted);
    // Artefatti installati come app: finestre isolate, permessi e barra di sistema.
    registerArtifactIpc();
    await startArtifactApps({ webUrl: web, showMainWindow }, trusted).catch((error: unknown) =>
      console.error("App degli artefatti non disponibili:", error),
    );
    createWindow();
    ready = true;
    // Windows e Linux: il link che ha avviato l'app è fra gli argomenti.
    const link = earlyLink ?? deepLinkIn(process.argv);
    if (link) handleDeepLink(link);
    app.on("activate", showMainWindow);
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}
