import { contextBridge, ipcRenderer } from "electron";

/**
 * Preload delle finestre degli artefatti: costruisce `window.agentCloud` in
 * base ai permessi approvati. Con il livello `default` i metodi `os` e `fs`
 * non esistono proprio.
 *
 * Gli argomenti decidono solo cosa SI VEDE: il main riconosce la finestra da
 * sé e ricontrolla il permesso a ogni chiamata (artifact-ipc-handlers.ts).
 * Il file dev'essere autonomo (sandbox): niente import da altri moduli dell'app.
 */
const argument = (name: string) =>
  process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? "";

const artifactId = argument("artifact-id");
const tier = argument("approved-permissions");
const hasApp = tier === "app" || tier === "full";
const hasFull = tier === "full";

const shortcuts = new Map<string, () => void>();
ipcRenderer.on("artifact:os:shortcut", (_event, accelerator: string) => shortcuts.get(accelerator)?.());

const call = (channel: string) => (...args: unknown[]) => ipcRenderer.invoke(`artifact:${channel}`, ...args);

contextBridge.exposeInMainWorld("agentCloud", {
  artifactId,
  permissions: tier,
  storage: {
    get: call("storage:get"),
    set: call("storage:set"),
    delete: call("storage:delete"),
    keys: call("storage:keys"),
  },
  agents: { run: call("agents:run") },
  ...(hasApp && {
    os: {
      notify: call("os:notify"),
      setAlwaysOnTop: call("os:always-on-top"),
      registerShortcut: async (accelerator: string, callback: () => void): Promise<boolean> => {
        const registered = (await ipcRenderer.invoke("artifact:os:shortcut:register", accelerator)) as boolean;
        if (registered) shortcuts.set(accelerator, callback);
        return registered;
      },
      unregisterShortcut: async (accelerator: string): Promise<void> => {
        shortcuts.delete(accelerator);
        await ipcRenderer.invoke("artifact:os:shortcut:unregister", accelerator);
      },
      ...(hasFull && { exec: call("os:exec") }),
    },
  }),
  ...(hasFull && {
    fs: {
      pickFolder: call("fs:pick-folder"),
      list: call("fs:list"),
      read: call("fs:read"),
      write: call("fs:write"),
    },
  }),
});
