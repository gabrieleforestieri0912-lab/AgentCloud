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
  /** Esegue un tool `local_folder_*` e restituisce il testo per il modello. */
  run: (id: string, tool: string, input: Record<string, unknown>) => Promise<string>;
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
  versions: { app: string; electron: string; platform: string };
};

declare global {
  interface Window {
    /** Presente solo dentro l'app desktop. */
    agentcloud?: DesktopBridge;
  }
}

export {};
