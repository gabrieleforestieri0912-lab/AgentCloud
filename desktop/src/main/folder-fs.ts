import { promises as fs } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";

/**
 * Operazioni sulle cartelle collegate dall'utente (logica pura, senza
 * Electron: testabile da sola).
 *
 * Regole di sicurezza, valide qualunque cosa chieda la pagina:
 * - si lavora SOLO dentro la cartella scelta con il selettore di sistema: un
 *   percorso che esce (`..`, assoluto, link simbolico verso fuori) è rifiutato;
 * - file di segreti (`.env`, chiavi private) non si leggono né si scrivono:
 *   finirebbero nel prompt del modello;
 * - letture, ricerche ed elenchi hanno tetti di dimensione e numero.
 *
 * I testi restituiti sono per il modello, quindi in inglese come gli altri
 * risultati dei tool.
 */

/** Cartelle pesanti o generate: saltate da elenco ricorsivo e ricerca. */
export const SKIPPED_DIRS = new Set([
  ".git",
  "node_modules",
  ".next",
  ".turbo",
  ".cache",
  "dist",
  "build",
  "out",
  "coverage",
  ".venv",
  "venv",
  "__pycache__",
  ".dart_tool",
  ".gradle",
  "Pods",
  "DerivedData",
  "target",
]);

export const MAX_READ_BYTES = 512 * 1024;
export const MAX_WRITE_BYTES = 1024 * 1024;
export const MAX_RESULT_CHARS = 100_000;
const MAX_LIST_ENTRIES = 500;
const MAX_LIST_DEPTH = 8;
const MAX_SEARCH_MATCHES = 200;
const MAX_SEARCH_FILES = 3000;
const MAX_SEARCH_FILE_BYTES = 1024 * 1024;

export class FolderError extends Error {}

/** File che contengono segreti: mai nel prompt di un modello. */
export function isProtectedFile(relPath: string): boolean {
  const name = basename(relPath).toLowerCase();
  if (name === ".env" || name.startsWith(".env.")) return true;
  if (/^id_(rsa|dsa|ecdsa|ed25519)(\.pub)?$/.test(name)) return true;
  if (/\.(pem|key|p12|pfx|keystore|jks)$/.test(name)) return true;
  if (name === ".npmrc" || name === ".pypirc" || name === ".netrc") return true;
  // Windows e macOS non distinguono le maiuscole; Windows ignora punti e spazi finali.
  const parts = relPath.toLowerCase().split(/[\\/]/).map((part) => part.replace(/[. ]+$/, ""));
  return parts.includes(".git") || parts.includes(".ssh");
}

/**
 * Normalizza un percorso relativo arrivato dal modello: slash in avanti,
 * niente slash iniziali. Un percorso assoluto è rifiutato.
 */
export function normalizeRelPath(raw: unknown): string {
  const value = typeof raw === "string" ? raw.trim().replace(/\\/g, "/") : "";
  if (!value || value === "." || value === "./") return "";
  if (isAbsolute(value) || /^[A-Za-z]:/.test(value) || value.startsWith("~")) {
    throw new FolderError(`Path must be relative to the linked folder: ${value}`);
  }
  return value.replace(/^\.\/+/, "").replace(/^\/+/, "").replace(/\/+$/, "");
}

export function isInside(root: string, target: string): boolean {
  const rel = relative(root, target);
  return rel === "" || (!rel.startsWith("..") && !isAbsolute(rel));
}

/**
 * Percorso assoluto di `relPath` dentro `root`, verificato anche dopo aver
 * risolto i link simbolici (della destinazione o, se non esiste ancora, della
 * cartella che la conterrà). Restituisce il percorso VERO, senza link.
 */
export async function resolveInside(root: string, relPath: string): Promise<string> {
  const realRoot = await fs.realpath(root);
  const target = resolve(realRoot, relPath);
  if (!isInside(realRoot, target)) {
    throw new FolderError(`Path is outside the linked folder: ${relPath}`);
  }
  let existing = target;
  // Risale fino al primo antenato esistente (per le scritture di file nuovi).
  for (;;) {
    try {
      const real = await fs.realpath(existing);
      if (!isInside(realRoot, real)) {
        throw new FolderError(`Path is outside the linked folder: ${relPath}`);
      }
      return join(real, relative(existing, target));
    } catch (error) {
      if (error instanceof FolderError) throw error;
      // Esiste ma non si risolve: un link rotto. Scriverci creerebbe il file dove punta.
      if (await fs.lstat(existing).catch(() => null)) {
        throw new FolderError(`Path is a broken link: ${relPath}`);
      }
      const parent = dirname(existing);
      if (parent === existing) throw new FolderError(`Path not found: ${relPath}`);
      existing = parent;
    }
  }
}

/** Come `resolveInside`, ma rifiuta i file protetti anche dietro un link (note.txt → .env). */
async function resolveUnprotected(root: string, relPath: string, reason: string): Promise<string> {
  const target = await resolveInside(root, relPath);
  if (isProtectedFile(relPath) || isProtectedFile(relative(await fs.realpath(root), target))) {
    throw new FolderError(`${relPath} may contain secrets: ${reason}`);
  }
  return target;
}

function toPosix(path: string): string {
  return path.split(sep).join("/");
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Elenco di una cartella (o dell'albero sotto, con `recursive`). */
export async function listFiles(root: string, rawPath: unknown, recursive: boolean): Promise<string> {
  const relPath = normalizeRelPath(rawPath);
  const start = await resolveInside(root, relPath);
  const stat = await fs.stat(start).catch(() => null);
  if (!stat) throw new FolderError(`Folder not found: ${relPath || "(root)"}`);
  if (!stat.isDirectory()) throw new FolderError(`Not a folder: ${relPath}`);

  const realRoot = await fs.realpath(root);
  const lines: string[] = [];
  let truncated = false;

  async function walk(dir: string, depth: number): Promise<void> {
    if (truncated) return;
    const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
    entries.sort((a, b) => {
      if (a.isDirectory() !== b.isDirectory()) return a.isDirectory() ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    for (const entry of entries) {
      if (lines.length >= MAX_LIST_ENTRIES) {
        truncated = true;
        return;
      }
      const full = join(dir, entry.name);
      const rel = toPosix(relative(realRoot, full));
      if (entry.isDirectory()) {
        const skipped = SKIPPED_DIRS.has(entry.name);
        lines.push(`${rel}/${skipped && recursive ? " (skipped)" : ""}`);
        if (recursive && !skipped && depth < MAX_LIST_DEPTH) await walk(full, depth + 1);
      } else if (entry.isFile()) {
        const size = await fs.stat(full).then((s) => s.size).catch(() => 0);
        lines.push(`${rel} (${formatSize(size)})`);
      }
    }
  }

  await walk(start, 0);
  if (lines.length === 0) return `The folder ${relPath || "(root)"} is empty.`;
  return lines.join("\n") + (truncated ? `\n…[only the first ${MAX_LIST_ENTRIES} entries]` : "");
}

function looksBinary(buffer: Buffer): boolean {
  const sample = buffer.subarray(0, 8000);
  return sample.includes(0);
}

/** Contenuto di un file di testo. */
export async function readFile(root: string, rawPath: unknown): Promise<string> {
  const relPath = normalizeRelPath(rawPath);
  if (!relPath) throw new FolderError("A file path is required.");
  const target = await resolveUnprotected(root, relPath, "it cannot be read by the agent.");
  const stat = await fs.stat(target).catch(() => null);
  if (!stat || !stat.isFile()) throw new FolderError(`File not found: ${relPath}`);
  if (stat.size > MAX_READ_BYTES) {
    throw new FolderError(`${relPath} is too large to read (${formatSize(stat.size)}, limit ${formatSize(MAX_READ_BYTES)}).`);
  }
  const buffer = await fs.readFile(target);
  if (looksBinary(buffer)) throw new FolderError(`${relPath} is a binary file and cannot be read as text.`);
  const text = buffer.toString("utf8");
  return text.length > MAX_RESULT_CHARS ? `${text.slice(0, MAX_RESULT_CHARS)}\n…[truncated]` : text;
}

/** Righe che contengono `query` (senza distinzione maiuscole/minuscole). */
export async function searchFiles(root: string, rawQuery: unknown, rawPath: unknown): Promise<string> {
  const query = typeof rawQuery === "string" ? rawQuery.trim() : "";
  if (!query) throw new FolderError("A search query is required.");
  const needle = query.toLowerCase();
  const relPath = normalizeRelPath(rawPath);
  const start = await resolveInside(root, relPath);
  const realRoot = await fs.realpath(root);

  const matches: string[] = [];
  let scanned = 0;
  let stopped = false;

  async function scanFile(full: string): Promise<void> {
    const rel = toPosix(relative(realRoot, full));
    if (isProtectedFile(rel)) return;
    if (++scanned > MAX_SEARCH_FILES) {
      stopped = true;
      return;
    }
    const size = await fs.stat(full).then((s) => s.size).catch(() => Infinity);
    if (size > MAX_SEARCH_FILE_BYTES) return;
    const buffer = await fs.readFile(full).catch(() => null);
    if (!buffer || looksBinary(buffer)) return;
    const lines = buffer.toString("utf8").split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      if (!lines[i].toLowerCase().includes(needle)) continue;
      matches.push(`${rel}:${i + 1}: ${lines[i].trim().slice(0, 240)}`);
      if (matches.length >= MAX_SEARCH_MATCHES) {
        stopped = true;
        return;
      }
    }
  }

  async function walk(dir: string, depth: number): Promise<void> {
    if (stopped || depth > MAX_LIST_DEPTH) return;
    const entries = await fs.readdir(dir, { withFileTypes: true }).catch(() => []);
    for (const entry of entries) {
      if (stopped) return;
      const full = join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!SKIPPED_DIRS.has(entry.name)) await walk(full, depth + 1);
      } else if (entry.isFile()) {
        await scanFile(full);
      }
    }
  }

  const stat = await fs.stat(start).catch(() => null);
  if (!stat) throw new FolderError(`Not found: ${relPath || "(root)"}`);
  if (stat.isFile()) await scanFile(start);
  else await walk(start, 0);
  if (matches.length === 0) return `No matches for "${query}"${relPath ? ` in ${relPath}` : ""}.`;
  return matches.join("\n") + (stopped ? "\n…[search stopped: too many results or files]" : "");
}

/** Prepara una scrittura: verifica tutto PRIMA di chiedere il permesso. */
export async function prepareWrite(
  root: string,
  rawPath: unknown,
  rawContent: unknown,
): Promise<{ relPath: string; target: string; content: string; exists: boolean; bytes: number }> {
  const relPath = normalizeRelPath(rawPath);
  if (!relPath) throw new FolderError("A file path is required.");
  if (typeof rawContent !== "string") throw new FolderError("The file content is required.");
  const bytes = Buffer.byteLength(rawContent, "utf8");
  if (bytes > MAX_WRITE_BYTES) {
    throw new FolderError(`Content too large (${formatSize(bytes)}, limit ${formatSize(MAX_WRITE_BYTES)}).`);
  }
  const target = await resolveUnprotected(root, relPath, "the agent cannot write it.");
  const stat = await fs.stat(target).catch(() => null);
  if (stat && !stat.isFile()) throw new FolderError(`${relPath} is a folder, not a file.`);
  return { relPath, target, content: rawContent, exists: Boolean(stat), bytes };
}

export async function commitWrite(prepared: { target: string; content: string }): Promise<void> {
  await fs.mkdir(dirname(prepared.target), { recursive: true });
  await fs.writeFile(prepared.target, prepared.content, "utf8");
}

/**
 * Branch git attuale della cartella, letto da `.git/HEAD` (niente processi
 * esterni). `null` se non è un repository; lo SHA breve se HEAD è staccato.
 */
export async function readGitBranch(root: string): Promise<string | null> {
  try {
    let gitDir = join(root, ".git");
    const stat = await fs.stat(gitDir);
    if (stat.isFile()) {
      // Worktree o submodule: `.git` è un file con "gitdir: <percorso>".
      const pointer = (await fs.readFile(gitDir, "utf8")).trim();
      const match = /^gitdir:\s*(.+)$/m.exec(pointer);
      if (!match) return null;
      gitDir = resolve(root, match[1].trim());
    }
    const head = (await fs.readFile(join(gitDir, "HEAD"), "utf8")).trim();
    const ref = /^ref:\s*refs\/heads\/(.+)$/.exec(head);
    if (ref) return ref[1].trim();
    return /^[0-9a-f]{7,40}$/i.test(head) ? head.slice(0, 7) : null;
  } catch {
    return null;
  }
}

export type TextEdit = { old_text: string; new_text: string };

/**
 * Applica una serie di sostituzioni (`apply_diff`): ogni `old_text` deve
 * comparire UNA sola volta nel testo come risulta dopo le modifiche
 * precedenti, così una modifica non finisce nel punto sbagliato.
 */
export function applyEdits(content: string, rawEdits: unknown): string {
  if (!Array.isArray(rawEdits) || rawEdits.length === 0) throw new FolderError("edits must be a non-empty list.");
  if (rawEdits.length > 50) throw new FolderError("Too many edits in one call (max 50).");
  let text = content;
  rawEdits.forEach((raw, i) => {
    const edit = raw as Partial<TextEdit>;
    if (typeof edit?.old_text !== "string" || typeof edit.new_text !== "string" || !edit.old_text) {
      throw new FolderError(`Edit ${i + 1}: old_text and new_text are required.`);
    }
    const first = text.indexOf(edit.old_text);
    if (first < 0) throw new FolderError(`Edit ${i + 1}: old_text was not found. Read the file again and copy it exactly.`);
    if (text.indexOf(edit.old_text, first + 1) >= 0) {
      throw new FolderError(`Edit ${i + 1}: old_text appears more than once. Include more surrounding lines.`);
    }
    text = text.slice(0, first) + edit.new_text + text.slice(first + edit.old_text.length);
  });
  return text;
}

/** Testo attuale di un file per l'anteprima del diff (vuoto se manca o non è testo). */
export async function readForDiff(target: string): Promise<string> {
  const buffer = await fs.readFile(target).catch(() => null);
  if (!buffer || buffer.length > MAX_WRITE_BYTES || looksBinary(buffer)) return "";
  return buffer.toString("utf8");
}

/** File di istruzioni del progetto caricati nel prompt, in ordine di preferenza. */
export const INSTRUCTION_FILES = ["AGENTS.md", "AGENT.md", "CLAUDE.md"];
export const MAX_INSTRUCTIONS_CHARS = 16_000;

export async function readInstructions(root: string): Promise<{ file: string; text: string } | null> {
  for (const file of INSTRUCTION_FILES) {
    const buffer = await resolveUnprotected(root, file, "not loaded.").then((path) => fs.readFile(path)).catch(() => null);
    if (buffer && !looksBinary(buffer)) {
      return { file, text: buffer.toString("utf8").slice(0, MAX_INSTRUCTIONS_CHARS) };
    }
  }
  return null;
}

export const MAX_VIDEO_BYTES = 500 * 1024 * 1024;

/**
 * Salva un video della chat nella cartella. Non sovrascrive mai: se il nome
 * esiste già aggiunge un numero. Restituisce il nome usato.
 */
export async function saveVideo(root: string, fileName: unknown, data: Uint8Array): Promise<string> {
  const match = typeof fileName === "string" ? fileName.match(/^([a-z0-9-]{1,100})\.mp4$/) : null;
  if (!match) throw new FolderError("Invalid video name.");
  if (!data.byteLength || data.byteLength > MAX_VIDEO_BYTES) throw new FolderError("Invalid video size.");
  for (let n = 1; n < 1000; n++) {
    const name = n === 1 ? `${match[1]}.mp4` : `${match[1]}-${n}.mp4`;
    const target = await resolveInside(root, name);
    const file = await fs.open(target, "wx").catch((e: NodeJS.ErrnoException) => {
      if (e.code === "EEXIST") return null;
      throw e;
    });
    if (!file) continue;
    try {
      await file.writeFile(data);
      return name;
    } catch (e) {
      // Disco pieno: un video a metà non deve restare nella cartella.
      await fs.rm(target, { force: true });
      throw e;
    } finally {
      await file.close();
    }
  }
  throw new FolderError("Too many files with this name.");
}
