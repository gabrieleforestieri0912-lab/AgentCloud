import { app, ipcMain, net } from "electron";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import { dirname, join } from "node:path";
import { pickUpdate, type GitHubRelease } from "./update-policy";

/**
 * Aggiornamento dal pulsante in chat: scarica l'ultima versione dalle release
 * di GitHub, controlla l'impronta, la installa e riavvia. La pagina non passa
 * nessun indirizzo: può solo chiedere l'aggiornamento ufficiale.
 *
 * shortcut: solo installer Windows e AppImage. macOS, .deb e Microsoft Store
 * rispondono "unsupported" e la chat apre la pagina di download.
 */

const REPO = "gabvertex/AgentCloud";

export type UpdateResult = { ok: true } | { ok: false; error: "unsupported" | "up_to_date" | "failed" };

function installKind(): "win" | "appimage" | null {
  if (process.platform === "win32" && !process.windowsStore) return "win";
  if (process.platform === "linux" && process.env.APPIMAGE) return "appimage";
  return null;
}

async function install(onProgress: (percent: number) => void): Promise<UpdateResult> {
  const kind = installKind();
  if (!kind) return { ok: false, error: "unsupported" };

  const list = await net.fetch(`https://api.github.com/repos/${REPO}/releases?per_page=20`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!list.ok) throw new Error(`GitHub: ${list.status}`);
  const file = pickUpdate((await list.json()) as GitHubRelease[], app.getVersion(), kind, REPO);
  if (!file) return { ok: false, error: "up_to_date" };

  // L'AppImage si scarica accanto a quella in uso: la sostituzione è un rename.
  const target = process.env.APPIMAGE ?? "";
  const dir = await fs.mkdtemp(kind === "win" ? join(app.getPath("temp"), "agentcloud-update-") : join(dirname(target), ".agentcloud-update-"));
  const path = join(dir, file.name);
  try {
    const res = await net.fetch(file.url);
    if (!res.ok || !res.body) throw new Error(`Download: ${res.status}`);
    const hash = createHash("sha256");
    const out = await fs.open(path, "w");
    try {
      let received = 0;
      let shown = -1;
      const reader = res.body.getReader();
      for (let part = await reader.read(); !part.done; part = await reader.read()) {
        hash.update(part.value);
        await out.writeFile(part.value);
        received += part.value.length;
        const percent = file.size ? Math.min(100, Math.floor((received / file.size) * 100)) : 0;
        if (percent !== shown) onProgress((shown = percent));
      }
    } finally {
      await out.close();
    }
    if (hash.digest("hex") !== file.sha256) throw new Error("Checksum mismatch");

    if (kind === "win") {
      // Installer NSIS: silenzioso, aspetta la chiusura del programma e lo riapre.
      const child = spawn(path, ["--updated", "/S", "--force-run"], { detached: true, stdio: "ignore" });
      await new Promise<void>((resolve, reject) => {
        child.once("spawn", () => resolve());
        child.once("error", reject);
      });
      child.unref();
    } else {
      await fs.chmod(path, 0o755);
      await fs.rename(path, target);
      await fs.rm(dir, { recursive: true, force: true });
      app.relaunch({ execPath: target, args: [] });
    }
  } catch (error) {
    await fs.rm(dir, { recursive: true, force: true }).catch(() => {});
    throw error;
  }
  // Dopo la risposta alla pagina, che mostra "Riavvio…".
  setTimeout(() => app.quit(), 500);
  return { ok: true };
}

export function registerUpdateIpc(isTrustedSender: (url: string) => boolean): void {
  let running: Promise<UpdateResult> | null = null;
  ipcMain.handle("agentcloud:update:install", async (event): Promise<UpdateResult> => {
    if (!isTrustedSender(event.senderFrame?.url ?? "")) throw new Error("Untrusted page");
    running ??= install((percent) => {
      if (!event.sender.isDestroyed()) event.sender.send("agentcloud:update:progress", percent);
    })
      .catch((error: unknown): UpdateResult => {
        console.error("Aggiornamento non riuscito:", error);
        return { ok: false, error: "failed" };
      })
      .finally(() => {
        running = null;
      });
    return running;
  });
}
