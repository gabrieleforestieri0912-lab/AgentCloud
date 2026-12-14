import { app, dialog, type BrowserWindow } from "electron";

/**
 * Approvazioni umane per le azioni dell'agente (browser, terminale): una
 * finestra di sistema, che la pagina non può cliccare al posto dell'utente.
 * Le richieste passano una alla volta; la pagina riceve quale agente sta
 * aspettando, così la scheda dei sotto-agenti mostra "In attesa di approvazione".
 */

let win: BrowserWindow | null = null;
let queue: Promise<unknown> = Promise.resolve();

export const italian = (): boolean => app.getLocale().toLowerCase().startsWith("it");

export function setApprovalWindow(window: BrowserWindow | null): void {
  win = window;
}

function notify(agent: string, pending: boolean): void {
  if (win && !win.isDestroyed()) win.webContents.send("agentcloud:approval", { agent, pending });
}

/** `agent`: chi chiede (es. "main" o l'id di un sotto-agente), mostrato nel dettaglio. */
export function ask(message: string, detail: string, agent = "main"): Promise<boolean> {
  const run = async (): Promise<boolean> => {
    notify(agent, true);
    try {
      const it = italian();
      const who = agent === "main" ? "" : `${it ? "Richiesto da" : "Requested by"}: ${agent}\n\n`;
      const options = {
        type: "warning" as const,
        buttons: it ? ["Consenti", "Blocca"] : ["Allow", "Block"],
        defaultId: 1,
        cancelId: 1,
        title: "AgentCloud",
        message,
        detail: who + detail,
      };
      const result = win && !win.isDestroyed() ? await dialog.showMessageBox(win, options) : await dialog.showMessageBox(options);
      return result.response === 0;
    } finally {
      notify(agent, false);
    }
  };
  const next = queue.then(run, run);
  queue = next.catch(() => undefined);
  return next;
}
