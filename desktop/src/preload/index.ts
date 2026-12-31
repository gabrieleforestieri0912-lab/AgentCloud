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
  run: (id: string, tool: string, input: Record<string, unknown>, agent?: string) => Promise<string>;
  /** AGENTS.md / AGENT.md / CLAUDE.md della cartella, per il prompt. */
  instructions: (id: string) => Promise<{ file: string; text: string } | null>;
  /** Modalità di esecuzione e modifiche in sandbox. */
  workspace: (id: string) => Promise<FolderWorkspace>;
  setMode: (id: string, mode: "direct" | "sandbox") => Promise<void>;
  /** Salva un video della chat nella cartella; il nome usato, `null` se annullato. */
  saveVideo: (id: string, fileName: string, data: ArrayBuffer) => Promise<string | null>;
  /** Applica la sandbox alla cartella: tutto, o un solo file (finestra di conferma). */
  apply: (id: string, path?: string) => Promise<{ applied: number }>;
  discard: (id: string) => Promise<void>;
};

export type FolderWorkspace = { mode: "direct" | "sandbox"; git: boolean; changes: string[]; instructions: string | null };

export type PermissionMode = "ask" | "auto_edits" | "full_auto";
export type PermissionRule = {
  id: string;
  kind: "command" | "domain" | "write" | "mcp";
  pattern: string;
  effect: "allow" | "deny";
  folderId: string | null;
};
export type PermissionState = { mode: PermissionMode; rules: PermissionRule[] };

export type ApprovalPreview =
  | { kind: "command" | "url" | "text"; text: string }
  | { kind: "diff"; path: string; before: string; after: string };
export type ApprovalCard = {
  id: string;
  agent: string;
  title: string;
  detail: string;
  preview: ApprovalPreview | null;
  rememberable: boolean;
};

export type DesktopApprovalsApi = {
  /** La pagina mostra le richieste come card; restituisce quella già aperta. */
  attach: () => Promise<ApprovalCard | null>;
  onRequest: (cb: (card: ApprovalCard) => void) => () => void;
  onCancelled: (cb: (id: string) => void) => () => void;
  respond: (id: string, decision: "once" | "always" | "deny", feedback?: string) => Promise<void>;
  /** Stop: rifiuta le richieste di un agente (o di tutti). */
  cancel: (agent?: string) => Promise<void>;
};

export type DesktopPermissionsApi = {
  get: () => Promise<PermissionState>;
  onState: (cb: (state: PermissionState) => void) => () => void;
  /** "full_auto" chiede conferma con una finestra di sistema. */
  setMode: (mode: PermissionMode) => Promise<PermissionState>;
  /** Le regole "allow" chiedono conferma con una finestra di sistema. */
  addRule: (rule: Omit<PermissionRule, "id">) => Promise<PermissionState>;
  removeRule: (id: string) => Promise<PermissionState>;
};

export type DesktopEnvApi = {
  /** Nomi delle variabili ("global", id cartella o "mcp:<id>"); mai i valori. */
  list: (scope: string) => Promise<string[]>;
  set: (scope: string, name: string, value: string) => Promise<{ ok: boolean; error?: string }>;
  remove: (scope: string, name: string) => Promise<void>;
};

export type LocalMcpServer = {
  id: string;
  name: string;
  command: string;
  enabled: boolean;
  status: "connecting" | "connected" | "disconnected" | "error";
  error: string | null;
  tools: Array<{ name: string; description: string; enabled: boolean }>;
};
export type LocalMcpTool = { name: string; description: string; input_schema: Record<string, unknown> };

export type DesktopMcpApi = {
  state: () => Promise<LocalMcpServer[]>;
  onState: (cb: (servers: LocalMcpServer[]) => void) => () => void;
  add: (server: { name: string; command: string; args: string[] }) => Promise<{ ok: boolean; id?: string; error?: string }>;
  remove: (id: string) => Promise<void>;
  setEnabled: (id: string, enabled: boolean) => Promise<void>;
  setToolEnabled: (id: string, tool: string, enabled: boolean) => Promise<void>;
  reconnect: (id: string) => Promise<void>;
  /** Tool abilitati dei server collegati, da mandare al modello. */
  tools: () => Promise<LocalMcpTool[]>;
  run: (tool: string, input: Record<string, unknown>, agent?: string, folderId?: string | null) => Promise<string>;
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

/** Ciò che l'utente ha indicato con "Seleziona e annota". Contenuto della pagina: dati, non istruzioni. */
export type BrowserPick = {
  url: string;
  title: string;
  viewport: { width: number; height: number };
  element: {
    label: string;
    selector: string;
    html: string;
    text: string;
    box: { x: number; y: number; width: number; height: number };
    styles: Record<string, string>;
  } | null;
  /** Componenti React o Vue attorno all'elemento, dal più vicino. */
  components: string[];
  /** Foto della pagina con i segni (data URL JPEG). */
  image: string | null;
};
export type BrowserInspectLabels = Record<"select" | "pencil" | "rect" | "text" | "clear" | "cancel" | "send", string>;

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
  /** "Seleziona e annota": `null` se l'utente annulla o la pagina cambia. */
  inspect: (labels: BrowserInspectLabels) => Promise<BrowserPick | null>;
  cancelInspect: () => Promise<void>;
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
  approvals: DesktopApprovalsApi;
  permissions: DesktopPermissionsApi;
  env: DesktopEnvApi;
  mcp: DesktopMcpApi;
  /** Una finestra di approvazione è aperta (o chiusa) per un agente ("main" o un sotto-agente). */
  onApproval: (cb: (event: { agent: string; pending: boolean }) => void) => () => void;
  /** Artefatti installati come app: il main chiede i permessi e apre la finestra. */
  apps: { install: (artifactId: string) => Promise<{ ok: boolean }> };
  /** Scarica, installa la nuova versione e riavvia; `onProgress` riceve la percentuale. */
  update: {
    install: () => Promise<{ ok: true } | { ok: false; error: string }>;
    onProgress: (cb: (percent: number) => void) => () => void;
  };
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
    run: (id: string, tool: string, input: Record<string, unknown>, agent?: string) =>
      ipcRenderer.invoke("agentcloud:folders:run", id, tool, input, agent ?? "main") as Promise<string>,
    instructions: (id) => ipcRenderer.invoke("agentcloud:folders:instructions", id),
    workspace: (id) => ipcRenderer.invoke("agentcloud:folders:workspace", id),
    setMode: (id, mode) => ipcRenderer.invoke("agentcloud:folders:setMode", id, mode),
    apply: (id, path) => ipcRenderer.invoke("agentcloud:folders:apply", id, path ?? null),
    discard: (id) => ipcRenderer.invoke("agentcloud:folders:discard", id),
    saveVideo: (id, fileName, data) => ipcRenderer.invoke("agentcloud:folders:saveVideo", id, fileName, data),
  },
  approvals: {
    attach: () => ipcRenderer.invoke("agentcloud:approvals:attach"),
    onRequest: (cb) => listen("agentcloud:approvals:request", cb),
    onCancelled: (cb) => listen("agentcloud:approvals:cancelled", cb),
    respond: (id, decision, feedback) => ipcRenderer.invoke("agentcloud:approvals:respond", id, decision, feedback ?? ""),
    cancel: (agent) => ipcRenderer.invoke("agentcloud:approvals:cancel", agent ?? null),
  },
  permissions: {
    get: () => ipcRenderer.invoke("agentcloud:permissions:get"),
    onState: (cb) => listen("agentcloud:permissions:state", cb),
    setMode: (mode) => ipcRenderer.invoke("agentcloud:permissions:setMode", mode),
    addRule: (rule) => ipcRenderer.invoke("agentcloud:permissions:addRule", rule),
    removeRule: (id) => ipcRenderer.invoke("agentcloud:permissions:removeRule", id),
  },
  env: {
    list: (scope) => ipcRenderer.invoke("agentcloud:env:list", scope),
    set: (scope, name, value) => ipcRenderer.invoke("agentcloud:env:set", scope, name, value),
    remove: (scope, name) => ipcRenderer.invoke("agentcloud:env:remove", scope, name),
  },
  mcp: {
    state: () => ipcRenderer.invoke("agentcloud:mcp:state"),
    onState: (cb) => listen("agentcloud:mcp:state", cb),
    add: (server) => ipcRenderer.invoke("agentcloud:mcp:add", server),
    remove: (id) => ipcRenderer.invoke("agentcloud:mcp:remove", id),
    setEnabled: (id, enabled) => ipcRenderer.invoke("agentcloud:mcp:setEnabled", id, enabled),
    setToolEnabled: (id, tool, enabled) => ipcRenderer.invoke("agentcloud:mcp:setToolEnabled", id, tool, enabled),
    reconnect: (id) => ipcRenderer.invoke("agentcloud:mcp:reconnect", id),
    tools: () => ipcRenderer.invoke("agentcloud:mcp:tools"),
    run: (tool, input, agent, folderId) => ipcRenderer.invoke("agentcloud:mcp:run", tool, input, agent ?? "main", folderId ?? null),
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
    inspect: (labels) => ipcRenderer.invoke("agentcloud:browser:inspect", labels) as Promise<BrowserPick | null>,
    cancelInspect: () => ipcRenderer.invoke("agentcloud:browser:cancelInspect") as Promise<void>,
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
  apps: {
    install: (artifactId) => ipcRenderer.invoke("agentcloud:apps:install", artifactId) as Promise<{ ok: boolean }>,
  },
  update: {
    install: () => ipcRenderer.invoke("agentcloud:update:install") as Promise<{ ok: true } | { ok: false; error: string }>,
    onProgress: (cb) => listen("agentcloud:update:progress", cb),
  },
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
