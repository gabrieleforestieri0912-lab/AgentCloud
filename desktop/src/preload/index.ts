import { contextBridge, ipcRenderer, shell } from "electron";

declare const __APP_VERSION__: string;

/**
 * Preload: ponte minimo e tipizzato tra la pagina e il main.
 * Niente secret: apertura link esterni, deep-link OAuth in ingresso e le
 * cartelle del computer collegate alla chat.
 *
 * Il ponte è esposto anche quando la finestra carica il WEB APP (non solo il
 * renderer nativo): il login Google del desktop avviene nel browser di
 * sistema e il ritorno arriva con il deep link, che la pagina deve poter
 * ricevere.
 */
/** Una cartella collegata, come la vede la pagina: niente percorso. */
export type LinkedFolder = { id: string; name: string; branch: string | null };

export type DesktopFoldersApi = {
  /** Cartelle collegate (con il branch git attuale, se sono repository). */
  list: () => Promise<LinkedFolder[]>;
  /** Apre il selettore di sistema; `null` se l'utente annulla. */
  pick: () => Promise<LinkedFolder | null>;
  remove: (id: string) => Promise<void>;
  /**
   * Esegue un tool `local_folder_*` chiesto dall'agente e restituisce il
   * testo per il modello. Le scritture chiedono il permesso all'utente con
   * una finestra di sistema.
   */
  run: (id: string, tool: string, input: Record<string, unknown>) => Promise<string>;
};

/** Stato delle schede del browser dell'agente, come lo vede la pagina. */
export type BrowserTabState = {
  id: number;
  title: string;
  url: string;
  favicon: string | null;
  loading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
};
export type BrowserState = { tabs: BrowserTabState[]; activeId: number | null; busy: boolean };
export type BrowserBounds = { x: number; y: number; width: number; height: number };

export type DesktopBrowserApi = {
  state: () => Promise<BrowserState>;
  onState: (cb: (state: BrowserState) => void) => () => void;
  /** Dove disegnare la pagina (coordinate della finestra); `null` la nasconde. */
  setBounds: (rect: BrowserBounds | null) => Promise<void>;
  newTab: (url?: string) => Promise<number>;
  closeTab: (id: number) => Promise<void>;
  activate: (id: number) => Promise<void>;
  navigate: (url: string) => Promise<boolean>;
  back: () => Promise<void>;
  forward: () => Promise<void>;
  reload: () => Promise<void>;
  /** Ferma subito l'azione dell'agente in corso. */
  stop: () => Promise<void>;
  /** Cancella cookie e dati dei siti del browser dell'agente. */
  clearData: () => Promise<void>;
  /** Esegue un tool `browser_*` chiesto dall'agente; testo per il modello. `agent`: chi lo chiede. */
  run: (tool: string, input: Record<string, unknown>, agent?: string) => Promise<string>;
};

export type TerminalSessionState = { id: string; title: string; owner: string; busy: boolean; exited: boolean };
export type TerminalState = { sessions: TerminalSessionState[] };

export type DesktopTerminalApi = {
  state: () => Promise<TerminalState>;
  onState: (cb: (state: TerminalState) => void) => () => void;
  /** Output grezzo (con i colori) di tutte le sessioni, per xterm.js. */
  onData: (cb: (id: string, data: string) => void) => () => void;
  /** Nuova shell, nella cartella collegata se indicata (altrimenti la home). */
  create: (folderId?: string | null) => Promise<string>;
  /** Output già ricevuto, per ridisegnare una sessione aperta prima. */
  buffer: (id: string) => Promise<string>;
  write: (id: string, data: string) => Promise<void>;
  resize: (id: string, cols: number, rows: number) => Promise<void>;
  /** Ctrl+C sul comando dell'agente (una sessione, o tutte senza id). */
  stop: (id?: string) => Promise<void>;
  close: (id: string) => Promise<void>;
  /** Esegue un tool `terminal_*`: i comandi non di sola lettura chiedono il permesso. */
  run: (tool: string, input: Record<string, unknown>, agent?: string, folderId?: string | null) => Promise<string>;
};

export type DesktopApi = {
  /** La pagina gira dentro l'app desktop. */
  isDesktop: true;
  openExternal: (url: string) => Promise<void>;
  onDeepLink: (cb: (url: string) => void) => () => void;
  folders: DesktopFoldersApi;
  browser: DesktopBrowserApi;
  terminal: DesktopTerminalApi;
  /** Una finestra di approvazione è aperta (o chiusa) per un agente ("main" o un sotto-agente). */
  onApproval: (cb: (event: { agent: string; pending: boolean }) => void) => () => void;
  versions: { app: string; electron: string; platform: string };
};

/**
 * Schemi ammessi per l'apertura nel browser di sistema. La pagina (anche
 * remota) non deve poter far aprire schemi arbitrari al sistema.
 */
const SAFE_EXTERNAL_PROTOCOLS = new Set(["http:", "https:"]);

function isSafeExternal(url: string): boolean {
  try {
    return SAFE_EXTERNAL_PROTOCOLS.has(new URL(url).protocol);
  } catch {
    return false;
  }
}

/** Ascolta un canale del main; restituisce la funzione per smettere. */
function listen<A extends unknown[]>(channel: string, cb: (...args: A) => void): () => void {
  const listener = (_event: unknown, ...args: unknown[]) => cb(...(args as A));
  ipcRenderer.on(channel, listener as never);
  return () => ipcRenderer.removeListener(channel, listener as never);
}

const api: DesktopApi = {
  isDesktop: true,
  openExternal: (url: string) => {
    if (!isSafeExternal(url)) return Promise.resolve();
    return shell.openExternal(url).then(() => undefined);
  },
  onDeepLink: (cb: (url: string) => void) => {
    const listener = (_event: unknown, url: string) => cb(url);
    ipcRenderer.on("agentcloud:deep-link", listener as never);
    return () => ipcRenderer.removeListener("agentcloud:deep-link", listener as never);
  },
  folders: {
    list: () => ipcRenderer.invoke("agentcloud:folders:list") as Promise<LinkedFolder[]>,
    pick: () => ipcRenderer.invoke("agentcloud:folders:pick") as Promise<LinkedFolder | null>,
    remove: (id: string) => ipcRenderer.invoke("agentcloud:folders:remove", id) as Promise<void>,
    run: (id: string, tool: string, input: Record<string, unknown>) =>
      ipcRenderer.invoke("agentcloud:folders:run", id, tool, input) as Promise<string>,
  },
  browser: {
    state: () => ipcRenderer.invoke("agentcloud:browser:state") as Promise<BrowserState>,
    onState: (cb: (state: BrowserState) => void) => {
      const listener = (_event: unknown, state: BrowserState) => cb(state);
      ipcRenderer.on("agentcloud:browser:state", listener as never);
      return () => ipcRenderer.removeListener("agentcloud:browser:state", listener as never);
    },
    setBounds: (rect) => ipcRenderer.invoke("agentcloud:browser:setBounds", rect) as Promise<void>,
    newTab: (url) => ipcRenderer.invoke("agentcloud:browser:newTab", url) as Promise<number>,
    closeTab: (id) => ipcRenderer.invoke("agentcloud:browser:closeTab", id) as Promise<void>,
    activate: (id) => ipcRenderer.invoke("agentcloud:browser:activate", id) as Promise<void>,
    navigate: (url) => ipcRenderer.invoke("agentcloud:browser:navigate", url) as Promise<boolean>,
    back: () => ipcRenderer.invoke("agentcloud:browser:back") as Promise<void>,
    forward: () => ipcRenderer.invoke("agentcloud:browser:forward") as Promise<void>,
    reload: () => ipcRenderer.invoke("agentcloud:browser:reload") as Promise<void>,
    stop: () => ipcRenderer.invoke("agentcloud:browser:stop") as Promise<void>,
    clearData: () => ipcRenderer.invoke("agentcloud:browser:clearData") as Promise<void>,
    run: (tool, input, agent) => ipcRenderer.invoke("agentcloud:browser:run", tool, input, agent) as Promise<string>,
  },
  terminal: {
    state: () => ipcRenderer.invoke("agentcloud:terminal:state") as Promise<TerminalState>,
    onState: (cb) => listen("agentcloud:terminal:state", cb),
    onData: (cb) => listen("agentcloud:terminal:data", cb),
    create: (folderId) => ipcRenderer.invoke("agentcloud:terminal:create", folderId ?? null) as Promise<string>,
    buffer: (id) => ipcRenderer.invoke("agentcloud:terminal:buffer", id) as Promise<string>,
    write: (id, data) => ipcRenderer.invoke("agentcloud:terminal:write", id, data) as Promise<void>,
    resize: (id, cols, rows) => ipcRenderer.invoke("agentcloud:terminal:resize", id, cols, rows) as Promise<void>,
    stop: (id) => ipcRenderer.invoke("agentcloud:terminal:stop", id ?? null) as Promise<void>,
    close: (id) => ipcRenderer.invoke("agentcloud:terminal:close", id) as Promise<void>,
    run: (tool, input, agent, folderId) =>
      ipcRenderer.invoke("agentcloud:terminal:run", tool, input, agent, folderId ?? null) as Promise<string>,
  },
  onApproval: (cb) => listen("agentcloud:approval", cb),
  versions: {
    app: __APP_VERSION__,
    electron: process.versions.electron ?? "",
    platform: process.platform,
  },
};

contextBridge.exposeInMainWorld("agentcloud", api);

declare global {
  interface Window {
    agentcloud: DesktopApi;
  }
}
