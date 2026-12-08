/** Ponte main→renderer (mirror di src/preload/index.ts: niente import node qui). */
interface LinkedFolder {
  id: string;
  name: string;
  branch: string | null;
}

interface DesktopApi {
  openExternal: (url: string) => Promise<void>;
  onDeepLink: (cb: (url: string) => void) => () => void;
  folders: {
    list: () => Promise<LinkedFolder[]>;
    pick: () => Promise<LinkedFolder | null>;
    remove: (id: string) => Promise<void>;
    run: (id: string, tool: string, input: Record<string, unknown>) => Promise<string>;
  };
  versions: { app: string; electron: string; platform: string };
}

interface Window {
  agentcloud: DesktopApi;
}
