import fs from "node:fs";
import path from "node:path";
import os from "node:os";

export type UserCredentials = {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  email?: string;
};

export type CliConfig = {
  apiUrl: string;
  defaultAgent?: string;
  /** Nome tema TUI ("dark" | "light"), vedi tui/theme.ts. */
  theme?: string;
};

const CONFIG_DIR = path.join(os.homedir(), ".agentcloud");
const CONFIG_FILE = path.join(CONFIG_DIR, "config.json");
const CREDENTIALS_FILE = path.join(CONFIG_DIR, "credentials.json");

const DEFAULT_CONFIG: CliConfig = {
  apiUrl: "https://www.agentcloud.agency",
  defaultAgent: "support-agent",
};

function ensureDir() {
  if (!fs.existsSync(CONFIG_DIR)) fs.mkdirSync(CONFIG_DIR, { recursive: true });
}

function readConfigFile(): Partial<CliConfig> {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_FILE, "utf8")) as Partial<CliConfig>;
  } catch {
    return {};
  }
}

export function loadConfig(): CliConfig {
  // La variabile d'ambiente vince sul file: serve a puntare altrove una volta sola.
  const env = process.env.AGENTCLOUD_API_URL ? { apiUrl: process.env.AGENTCLOUD_API_URL } : {};
  return { ...DEFAULT_CONFIG, ...readConfigFile(), ...env };
}

export const CONFIG_URL_ERROR = "Indirizzo non valido: serve un indirizzo https:// (http:// solo per localhost).";

/** Qui viaggiano le credenziali: niente http in chiaro fuori dal proprio computer. */
export function isApiUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || (url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname));
  } catch {
    return false;
  }
}

export function saveConfig(updates: Partial<CliConfig>): CliConfig {
  ensureDir();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify({ ...readConfigFile(), ...updates }, null, 2), "utf8");
  return loadConfig();
}

export function loadCredentials(): UserCredentials | null {
  try {
    const parsed = JSON.parse(fs.readFileSync(CREDENTIALS_FILE, "utf8")) as UserCredentials;
    // Basta l'access token: il refresh può mancare (login via browser su
    // server datato) e in quel caso la sessione vale fino a scadenza.
    if (!parsed.accessToken) return null;
    return { ...parsed, refreshToken: parsed.refreshToken || "" };
  } catch {
    return null;
  }
}

export function saveCredentials(credentials: UserCredentials) {
  ensureDir();
  fs.writeFileSync(CREDENTIALS_FILE, JSON.stringify(credentials, null, 2), "utf8");
  try { fs.chmodSync(CREDENTIALS_FILE, 0o600); } catch { /* Windows ACL/chmod limitation is non-blocking. */ }
}

export function clearCredentials() {
  try { fs.rmSync(CREDENTIALS_FILE, { force: true }); } catch { /* already logged out */ }
}

export function credentialsPath() { return CREDENTIALS_FILE; }
