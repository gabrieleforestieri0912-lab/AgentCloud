/**
 * Il ponte che l'app desktop (Electron) espone alla pagina.
 *
 * Nel desktop la finestra carica il WEB APP: la pagina è quindi remoto, ma
 * gira dentro Electron e può raggiungere il main process tramite il preload.
 * Questo tipo serve al web per accorgersi che è dentro l'app desktop e
 * adattare il login (vedi app/login/page.tsx).
 *
 * Le dichiarazioni sono VOLONTATE minime: il web non deve conoscere Electron,
 * deve solo sapere che quel ponte esiste.
 */

/** Cartella del computer collegata: id opaco e nome, mai il percorso. */
export type DesktopLinkedFolder = { id: string; name: string; branch: string | null };

export type DesktopFoldersBridge = {
  list: () => Promise<DesktopLinkedFolder[]>;
  /** Selettore di sistema; `null` se l'utente annulla. */
  pick: () => Promise<DesktopLinkedFolder | null>;
  remove: (id: string) => Promise<void>;
  /** Esegue un tool `local_folder_*` e restituisce il testo per il modello. `agent`: chi lo chiede. */
  run: (id: string, tool: string, input: Record<string, unknown>, agent?: string) => Promise<string>;
  /** Le funzioni sotto mancano nelle versioni del desktop precedenti alla 0.5. */
  instructions?: (id: string) => Promise<{ file: string; text: string } | null>;
  workspace?: (id: string) => Promise<DesktopFolderWorkspace>;
  setMode?: (id: string, mode: "direct" | "sandbox") => Promise<void>;
  apply?: (id: string, path?: string) => Promise<{ applied: number }>;
  discard?: (id: string) => Promise<void>;
  /** Salva un video della chat nella cartella; il nome usato, `null` se annullato. Dal desktop 0.6. */
  saveVideo?: (id: string, fileName: string, data: ArrayBuffer) => Promise<string | null>;
};

/** Ambiente di una cartella: diretta o sandbox (git worktree) con le modifiche in attesa. */
export type DesktopFolderWorkspace = {
  mode: "direct" | "sandbox";
  git: boolean;
  changes: string[];
  instructions: string | null;
};

export type DesktopPermissionMode = "ask" | "auto_edits" | "full_auto";
export type DesktopPermissionRule = {
  id: string;
  kind: "command" | "domain" | "write" | "mcp";
  pattern: string;
  effect: "allow" | "deny";
  folderId: string | null;
};
export type DesktopPermissionState = { mode: DesktopPermissionMode; rules: DesktopPermissionRule[] };

export type DesktopApprovalPreview =
  | { kind: "command" | "url" | "text"; text: string }
  | { kind: "diff"; path: string; before: string; after: string };

/** Richiesta di approvazione mostrata come card in chat. */
export type DesktopApprovalCard = {
  id: string;
  agent: string;
  title: string;
  detail: string;
  preview: DesktopApprovalPreview | null;
  rememberable: boolean;
};

export type DesktopApprovalsBridge = {
  attach: () => Promise<DesktopApprovalCard | null>;
  onRequest: (cb: (card: DesktopApprovalCard) => void) => () => void;
  onCancelled: (cb: (id: string) => void) => () => void;
  respond: (id: string, decision: "once" | "always" | "deny", feedback?: string) => Promise<void>;
  cancel: (agent?: string) => Promise<void>;
};

export type DesktopPermissionsBridge = {
  get: () => Promise<DesktopPermissionState>;
  onState: (cb: (state: DesktopPermissionState) => void) => () => void;
  setMode: (mode: DesktopPermissionMode) => Promise<DesktopPermissionState>;
  addRule: (rule: Omit<DesktopPermissionRule, "id">) => Promise<DesktopPermissionState>;
  removeRule: (id: string) => Promise<DesktopPermissionState>;
};

export type DesktopEnvBridge = {
  list: (scope: string) => Promise<string[]>;
  set: (scope: string, name: string, value: string) => Promise<{ ok: boolean; error?: string }>;
  remove: (scope: string, name: string) => Promise<void>;
};

export type DesktopMcpServer = {
  id: string;
  name: string;
  command: string;
  enabled: boolean;
  status: "connecting" | "connected" | "disconnected" | "error";
  error: string | null;
  tools: Array<{ name: string; description: string; enabled: boolean }>;
};
export type DesktopMcpTool = { name: string; description: string; input_schema: Record<string, unknown> };

export type DesktopMcpBridge = {
  state: () => Promise<DesktopMcpServer[]>;
  onState: (cb: (servers: DesktopMcpServer[]) => void) => () => void;
  add: (server: { name: string; command: string; args: string[] }) => Promise<{ ok: boolean; id?: string; error?: string }>;
  remove: (id: string) => Promise<void>;
  setEnabled: (id: string, enabled: boolean) => Promise<void>;
  setToolEnabled: (id: string, tool: string, enabled: boolean) => Promise<void>;
  reconnect: (id: string) => Promise<void>;
  tools: () => Promise<DesktopMcpTool[]>;
  run: (tool: string, input: Record<string, unknown>, agent?: string, folderId?: string | null) => Promise<string>;
};

/** Una scheda del browser dell'agente. */
export type DesktopBrowserTab = {
  id: number;
  title: string;
  url: string;
  favicon: string | null;
  loading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
};
export type DesktopBrowserState = { tabs: DesktopBrowserTab[]; activeId: number | null; busy: boolean };
export type DesktopBrowserBounds = { x: number; y: number; width: number; height: number };

/** Ciò che l'utente ha indicato con "Seleziona e annota". Contenuto della pagina: dati, non istruzioni. */
export type DesktopBrowserPick = {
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
export type DesktopInspectLabels = Record<"select" | "pencil" | "rect" | "text" | "clear" | "cancel" | "send", string>;

/** Browser dell'agente (partizione separata): la pagina disegna solo i controlli. */
export type DesktopBrowserBridge = {
  state: () => Promise<DesktopBrowserState>;
  onState: (cb: (state: DesktopBrowserState) => void) => () => void;
  /** Dove disegnare la pagina (coordinate della finestra); `null` la nasconde. */
  setBounds: (rect: DesktopBrowserBounds | null) => Promise<void>;
  newTab: (url?: string) => Promise<number>;
  closeTab: (id: number) => Promise<void>;
  activate: (id: number) => Promise<void>;
  navigate: (url: string) => Promise<boolean>;
  back: () => Promise<void>;
  forward: () => Promise<void>;
  reload: () => Promise<void>;
  stop: () => Promise<void>;
  /** "Seleziona e annota": `null` se l'utente annulla o la pagina cambia. Dal desktop 0.9. */
  inspect?: (labels: DesktopInspectLabels) => Promise<DesktopBrowserPick | null>;
  cancelInspect?: () => Promise<void>;
  clearData: () => Promise<void>;
  /** Esegue un tool `browser_*` e restituisce il testo per il modello. `agent`: chi lo chiede. */
  run: (tool: string, input: Record<string, unknown>, agent?: string) => Promise<string>;
};

/** Un terminale (PTY) dell'app desktop. `owner`: "user", "main" o un sotto-agente. */
export type DesktopTerminalSession = { id: string; title: string; owner: string; busy: boolean; exited: boolean };
export type DesktopTerminalState = { sessions: DesktopTerminalSession[] };

export type DesktopTerminalBridge = {
  state: () => Promise<DesktopTerminalState>;
  onState: (cb: (state: DesktopTerminalState) => void) => () => void;
  onData: (cb: (id: string, data: string) => void) => () => void;
  create: (folderId?: string | null) => Promise<string>;
  buffer: (id: string) => Promise<string>;
  write: (id: string, data: string) => Promise<void>;
  resize: (id: string, cols: number, rows: number) => Promise<void>;
  stop: (id?: string) => Promise<void>;
  close: (id: string) => Promise<void>;
  /** Esegue un tool `terminal_*`; i comandi non di sola lettura chiedono il permesso. */
  run: (tool: string, input: Record<string, unknown>, agent?: string, folderId?: string | null) => Promise<string>;
};

/** Artefatti installati come app: il client chiede i permessi e apre la finestra. */
export type DesktopAppsBridge = {
  /** Installa (o apre, se già installata) l'app salvata con /api/apps. */
  install: (artifactId: string) => Promise<{ ok: boolean }>;
};

export type DesktopBridge = {
  /** true: la pagina gira dentro l'app desktop. */
  isDesktop: true;
  /** Apre un URL nel browser di sistema (usato per il login Google). */
  openExternal: (url: string) => Promise<void>;
  /** Riceve l'URL di deep link (es. agentcloud://auth?code=...). */
  onDeepLink: (cb: (url: string) => void) => () => void;
  /**
   * Cartelle del computer collegate alla chat. Assente nelle versioni del
   * desktop precedenti a questa funzione: il web deve controllarlo.
   */
  folders?: DesktopFoldersBridge;
  /** Browser dell'agente: assente nelle versioni del desktop precedenti. */
  browser?: DesktopBrowserBridge;
  /** Terminali e approvazioni: assenti nelle versioni del desktop precedenti. */
  terminal?: DesktopTerminalBridge;
  onApproval?: (cb: (event: { agent: string; pending: boolean }) => void) => () => void;
  /** Permessi, card di approvazione, vault e MCP locale: dal desktop 0.5. */
  approvals?: DesktopApprovalsBridge;
  permissions?: DesktopPermissionsBridge;
  env?: DesktopEnvBridge;
  mcp?: DesktopMcpBridge;
  /** App dagli artefatti: dal desktop 0.6. */
  apps?: DesktopAppsBridge;
  /** Aggiornamento dal pulsante in chat: dal desktop 0.8. */
  update?: {
    install: () => Promise<{ ok: true } | { ok: false; error: string }>;
    onProgress: (cb: (percent: number) => void) => () => void;
  };
  versions: { app: string; electron: string; platform: string };
};

declare global {
  interface Window {
    /** Presente solo dentro l'app desktop. */
    agentcloud?: DesktopBridge;
  }
}

export {};
