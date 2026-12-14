import { app, ipcMain, safeStorage, type IpcMainInvokeEvent } from "electron";
import { promises as fs } from "node:fs";
import { join } from "node:path";

/**
 * Variabili d'ambiente segrete (API key, token) per i comandi dell'agente e
 * i server MCP locali. Cifrate con il portachiavi del sistema
 * (`safeStorage`: Keychain, DPAPI, libsecret) e decifrate solo nel main al
 * momento di avviare una shell o un server.
 *
 * Il modello non le vede mai: la pagina riceve solo i nomi e l'output dei
 * comandi passa da `maskSecrets` prima di tornare all'agente.
 *
 * Ambiti: "global", l'id di una cartella collegata, o "mcp:<id>" per un server.
 */

type Vault = Record<string, Record<string, string>>;
const NAME = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;
const vaultPath = () => join(app.getPath("userData"), "env-vault.json");
let cache: Vault | null = null;

async function load(): Promise<Vault> {
  if (cache) return cache;
  try {
    cache = JSON.parse(await fs.readFile(vaultPath(), "utf8")) as Vault;
  } catch {
    cache = {};
  }
  return cache;
}

async function save(vault: Vault): Promise<void> {
  cache = vault;
  await fs.writeFile(vaultPath(), JSON.stringify(vault), { encoding: "utf8", mode: 0o600 });
}

function decrypt(value: string): string | null {
  try {
    return safeStorage.decryptString(Buffer.from(value, "base64"));
  } catch {
    return null;
  }
}

/** Valori in chiaro per un processo: globali + quelli dell'ambito (che vincono). */
export async function secretEnv(...scopes: Array<string | null | undefined>): Promise<Record<string, string>> {
  const vault = await load();
  const out: Record<string, string> = {};
  for (const scope of ["global", ...scopes]) {
    if (!scope) continue;
    for (const [name, enc] of Object.entries(vault[scope] ?? {})) {
      const value = decrypt(enc);
      if (value !== null) out[name] = value;
    }
  }
  return out;
}

/** Sostituisce i valori segreti nel testo che torna al modello. */
export function maskSecrets(text: string, secrets: Record<string, string>): string {
  let out = text;
  for (const [name, value] of Object.entries(secrets)) {
    if (value.length >= 4) out = out.split(value).join(`[secret:${name}]`);
  }
  return out;
}

export function registerEnvVaultIpc(isTrustedSender: (url: string) => boolean): void {
  const guard = (event: IpcMainInvokeEvent) => {
    if (!isTrustedSender(event.senderFrame?.url ?? "")) throw new Error("Untrusted page");
  };
  const scopeOf = (raw: unknown) => (typeof raw === "string" && raw ? raw.slice(0, 80) : "global");

  ipcMain.handle("agentcloud:env:list", async (event, scope: unknown) => {
    guard(event);
    return Object.keys((await load())[scopeOf(scope)] ?? {}).sort();
  });
  ipcMain.handle("agentcloud:env:set", async (event, scope: unknown, name: unknown, value: unknown) => {
    guard(event);
    if (typeof name !== "string" || !NAME.test(name)) return { ok: false, error: "invalid_name" };
    if (typeof value !== "string" || value.length > 8192) return { ok: false, error: "invalid_value" };
    if (!safeStorage.isEncryptionAvailable()) return { ok: false, error: "no_encryption" };
    const vault = await load();
    const key = scopeOf(scope);
    await save({ ...vault, [key]: { ...(vault[key] ?? {}), [name]: safeStorage.encryptString(value).toString("base64") } });
    return { ok: true };
  });
  ipcMain.handle("agentcloud:env:remove", async (event, scope: unknown, name: unknown) => {
    guard(event);
    const vault = await load();
    const key = scopeOf(scope);
    const next = { ...(vault[key] ?? {}) };
    delete next[String(name)];
    await save({ ...vault, [key]: next });
  });
}
