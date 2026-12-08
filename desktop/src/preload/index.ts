import { contextBridge, ipcRenderer, shell } from "electron";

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

export type DesktopApi = {
  /** La pagina gira dentro l'app desktop. */
  isDesktop: true;
  openExternal: (url: string) => Promise<void>;
  onDeepLink: (cb: (url: string) => void) => () => void;
  folders: DesktopFoldersApi;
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
  versions: {
    app: process.env["npm_package_version"] ?? "0.2.0",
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
