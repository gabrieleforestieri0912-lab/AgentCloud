import { APIError, Sandbox, StreamError } from "@vercel/sandbox";

import { RATE_LIMIT_WINDOWS, rateLimit } from "@/lib/rate-limit";
import { parseGitChanges, type SandboxChange } from "./git-changes";
import { sandboxNameFor, userHash } from "./naming";
import { WORKSPACE_DIR, resolveWorkspacePath, workspaceRelative } from "./paths";

/**
 * Sandbox della chat su Vercel Sandbox (microVM Firecracker): una per
 * conversazione, mai sull'host del server. Qui vivono creazione, comandi con
 * output in diretta, modifiche git, file e spegnimento.
 */

export type SandboxFinalStatus = "done" | "failed" | "killed" | "interrupted" | "background";
export type SandboxCommandStatus = "running" | SandboxFinalStatus;

export type SandboxEvent =
  | {
      type: "sandbox_command";
      id: string;
      command: string;
      origin: "agent" | "user";
      status: SandboxCommandStatus;
      exitCode?: number | null;
    }
  | { type: "sandbox_output"; id: string; stream: "stdout" | "stderr"; data: string };

export type SandboxState = "none" | "running" | "stopped";

/** Vercel ha rifiutato la creazione (quota, concorrenza): "occupato, riprova". */
export class SandboxBusyError extends Error {
  constructor(message = "Sandbox capacity reached") {
    super(message);
    this.name = "SandboxBusyError";
  }
}

/** Superato il tetto giornaliero di accensioni dell'utente. */
export class SandboxLimitError extends Error {
  constructor(public retryAfterSeconds: number) {
    super("Daily sandbox limit reached");
    this.name = "SandboxLimitError";
  }
}

const IDLE_MS = 15 * 60_000;
const COMMAND_TIMEOUT_MS = 120_000;
/** Quanto output di un comando in background raccogliere prima di tornare. */
const BACKGROUND_WARMUP_MS = 3_000;
export const MODEL_TAIL_CHARS = 8_000;
const DAILY_STARTS = 20;

const GITIGNORE = ["node_modules/", ".venv/", "__pycache__/", "dist/", ".next/", "build/", ".video/", "uploads/", "videos/", ""].join("\n");

function isNotFound(e: unknown): boolean {
  return e instanceof APIError && (e as { response?: { status?: number } }).response?.status === 404;
}

function toBusy(e: unknown): unknown {
  if (e instanceof APIError) {
    const status = (e as { response?: { status?: number } }).response?.status;
    if (status === 429 || status === 402 || /limit|quota|concurren|capacity/i.test(e.message)) {
      return new SandboxBusyError(e.message);
    }
  }
  return e;
}

/** Riporta la scadenza a ~15 minuti da adesso (inattività = spegnimento). */
async function keepAlive(sb: Sandbox): Promise<void> {
  const expires = sb.expiresAt?.getTime();
  if (!expires) return;
  const missing = Date.now() + IDLE_MS - expires;
  if (missing <= 5_000) return;
  // Su Hobby la sessione ha un tetto (45 min): oltre, Vercel rifiuta.
  await sb.extendTimeout(missing).catch(() => {});
}

export function quote(s: string): string {
  return `'${s.replace(/'/g, `'\\''`)}'`;
}

/** Comando breve interno (git, ls, cat): stdout come stringa. */
export async function shell(sb: Sandbox, script: string, timeoutMs = 30_000): Promise<{ exitCode: number; stdout: string }> {
  const done = await sb.runCommand({ cmd: "bash", args: ["-lc", script], cwd: WORKSPACE_DIR, timeoutMs });
  return { exitCode: done.exitCode, stdout: await done.stdout() };
}

// ── Ciclo di vita ────────────────────────────────────────────────────────────

export async function peekSandbox(
  userId: string,
  conversationId: string,
): Promise<{ state: SandboxState; expiresAt: number | null }> {
  try {
    const sb = await Sandbox.get({ name: sandboxNameFor(userId, conversationId), resume: false });
    const running = sb.status === "running" || sb.status === "pending";
    return { state: running ? "running" : "stopped", expiresAt: running ? (sb.expiresAt?.getTime() ?? null) : null };
  } catch (e) {
    if (isNotFound(e)) return { state: "none", expiresAt: null };
    throw e;
  }
}

/** Una sola sandbox accesa per utente: spegne le altre sue. */
async function stopOtherSandboxes(userId: string, keepName: string): Promise<void> {
  const list = await Sandbox.list({ tags: { acu: userHash(userId) } }).catch(() => null);
  if (!list) return;
  const all = await list.toArray().catch(() => []);
  await Promise.all(
    all
      .filter((s) => s.name !== keepName && (s.status === "running" || s.status === "pending"))
      .map((s) =>
        Sandbox.get({ name: s.name, resume: false })
          .then((sb) => sb.stop())
          .catch(() => {}),
      ),
  );
}

async function prepareWorkspace(sb: Sandbox): Promise<void> {
  await sb.runCommand({ cmd: "mkdir", args: ["-p", WORKSPACE_DIR] });
  await sb.writeFiles([{ path: `${WORKSPACE_DIR}/.gitignore`, content: Buffer.from(GITIGNORE) }]);
  await shell(
    sb,
    "git init -q && git config user.email sandbox@agentcloud.agency && git config user.name AgentCloud && git add -A && git commit -q --allow-empty -m base && git tag agentcloud-base",
  );
}

/** Apre (crea o riaccende) la sandbox della conversazione. */
export async function openSandbox(userId: string, conversationId: string): Promise<Sandbox> {
  const name = sandboxNameFor(userId, conversationId);
  const { state } = await peekSandbox(userId, conversationId);
  if (state !== "running") {
    const rl = await rateLimit("sandbox-start", userId, { limit: DAILY_STARTS, windowMs: 24 * RATE_LIMIT_WINDOWS.HOUR_MS });
    if (!rl.allowed) throw new SandboxLimitError(rl.retryAfterSeconds);
    await stopOtherSandboxes(userId, name);
  }
  try {
    const sb = await Sandbox.getOrCreate({
      name,
      resume: true,
      tags: { acu: userHash(userId) },
      resources: { vcpus: 2 },
      timeout: IDLE_MS,
      networkPolicy: "allow-all",
      env: {},
      // I file restano 30 giorni dall'ultimo uso, come promesso in chat; una sola copia, per non pagare le vecchie.
      snapshotExpiration: 30 * 24 * RATE_LIMIT_WINDOWS.HOUR_MS,
      keepLastSnapshots: { count: 1 },
      onCreate: prepareWorkspace,
    });
    await keepAlive(sb);
    return sb;
  } catch (e) {
    throw toBusy(e);
  }
}

export async function stopSandbox(userId: string, conversationId: string): Promise<void> {
  try {
    const sb = await Sandbox.get({ name: sandboxNameFor(userId, conversationId), resume: false });
    await sb.stop();
  } catch (e) {
    if (!isNotFound(e)) throw e;
  }
}

export async function deleteSandbox(userId: string, conversationId: string): Promise<void> {
  try {
    const sb = await Sandbox.get({ name: sandboxNameFor(userId, conversationId), resume: false });
    await sb.delete();
  } catch (e) {
    if (!isNotFound(e)) throw e;
  }
}

// ── Comandi ──────────────────────────────────────────────────────────────────

/** Oltre questa quantità l'output non va più al pannello (resta nel log). */
export const MAX_FORWARD_BYTES = 2_000_000;
const LOG_DIR = "/tmp/agentcloud-logs";

function safeCommandId(id: string): string {
  return id.replace(/[^\w-]/g, "").slice(0, 128);
}

export async function runCommand(
  sb: Sandbox,
  command: string,
  opts: {
    origin: "agent" | "user";
    background?: boolean;
    signal?: AbortSignal;
    /** Tempo massimo (ms), ridotto a quello rimasto alla richiesta; tetto 2 minuti. */
    timeoutMs?: number;
    emit: (e: SandboxEvent) => void;
  },
): Promise<{ id: string; exitCode: number | null; status: SandboxFinalStatus; tail: string }> {
  await keepAlive(sb);
  // I comandi in background scrivono anche su un file di log, da cui
  // sandbox_read_output legge le ultime righe.
  const token = `bg${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
  const script = opts.background
    ? `mkdir -p ${LOG_DIR} && { ${command}\n} 2>&1 | tee -a ${LOG_DIR}/${token}.log`
    : command;
  const timeoutMs = Math.min(COMMAND_TIMEOUT_MS, Math.max(5_000, opts.timeoutMs ?? COMMAND_TIMEOUT_MS));
  const cmd = await sb.runCommand({
    cmd: "bash",
    args: ["-lc", script],
    cwd: WORKSPACE_DIR,
    detached: true,
    ...(opts.background ? {} : { timeoutMs }),
  });
  const id = cmd.cmdId;
  opts.emit({ type: "sandbox_command", id, command, origin: opts.origin, status: "running" });
  if (opts.background) {
    await sb
      .runCommand({ cmd: "ln", args: ["-sf", `${LOG_DIR}/${token}.log`, `${LOG_DIR}/${safeCommandId(id)}.log`] })
      .catch(() => {});
  }

  let tail = "";
  let forwarded = 0;
  let capped = false;
  const finish = (status: SandboxFinalStatus, exitCode: number | null) => {
    opts.emit({ type: "sandbox_command", id, command, origin: opts.origin, status, exitCode });
    return { id, exitCode, status, tail };
  };

  // Lo Stop della chat (richiesta chiusa) ferma anche il comando.
  const onAbort = () => void cmd.kill("SIGKILL").catch(() => {});
  opts.signal?.addEventListener("abort", onAbort, { once: true });
  const logsAbort = new AbortController();

  const pump = async () => {
    for await (const log of cmd.logs({ signal: logsAbort.signal })) {
      tail = (tail + log.data).slice(-MODEL_TAIL_CHARS);
      if (capped) continue;
      if (forwarded + log.data.length > MAX_FORWARD_BYTES) {
        capped = true;
        opts.emit({
          type: "sandbox_output",
          id,
          stream: "stderr",
          data: "\n… output truncated in this panel (the command keeps running)\n",
        });
        continue;
      }
      forwarded += log.data.length;
      opts.emit({ type: "sandbox_output", id, stream: log.stream, data: log.data });
    }
  };

  try {
    if (opts.background) {
      // Il server resta acceso: raccogliamo i primi secondi di output e torniamo.
      await Promise.race([pump(), new Promise((r) => setTimeout(r, BACKGROUND_WARMUP_MS))]).catch(() => {});
      logsAbort.abort();
      return finish("background", null);
    }
    await pump();
    const done = await cmd.wait();
    if (opts.signal?.aborted) return finish("killed", done.exitCode);
    // 137 = SIGKILL (timeout o Stop).
    if (done.exitCode === 137) return finish("killed", done.exitCode);
    return finish(done.exitCode === 0 ? "done" : "failed", done.exitCode);
  } catch {
    // Flusso chiuso, sessione fermata o rete: il comando non resta mai "in corso".
    return finish(opts.signal?.aborted ? "killed" : "interrupted", null);
  } finally {
    opts.signal?.removeEventListener("abort", onAbort);
  }
}

/** Ultime righe di un comando: dal suo file di log (comandi in background) o dall'output finale. */
export async function readCommandOutput(sb: Sandbox, commandId: string, lines: number): Promise<string> {
  const id = safeCommandId(commandId);
  const n = Math.max(1, Math.min(500, Math.floor(lines) || 100));
  const { stdout } = await shell(sb, `f=${LOG_DIR}/${id}.log; if [ -e "$f" ]; then tail -n ${n} "$f"; else echo __NOLOG__; fi`);
  if (!stdout.startsWith("__NOLOG__")) return stdout;
  const cmd = await sb.getCommand(id);
  const out = await cmd.output("both");
  return out.split("\n").slice(-n).join("\n");
}

export type CommandCheck = { id: string; status: "background" | "done" | "failed" | "killed" | "interrupted"; exitCode: number | null };

/**
 * Stato attuale di comandi lanciati in background: ancora accesi, finiti
 * (con il loro exit code) o persi. Serve al pannello per non lasciare un
 * comando "in background" quando è già terminato.
 */
export async function checkCommands(sb: Sandbox, ids: string[]): Promise<CommandCheck[]> {
  return Promise.all(
    ids.map(async (id): Promise<CommandCheck> => {
      try {
        const cmd = await sb.getCommand(id);
        const code = cmd.exitCode;
        if (code === null) return { id, status: "background", exitCode: null };
        return { id, status: code === 0 ? "done" : code === 137 ? "killed" : "failed", exitCode: code };
      } catch {
        return { id, status: "interrupted", exitCode: null };
      }
    }),
  );
}

/**
 * Elimina tutte le sandbox di un utente (accese o spente): alla cancellazione
 * dell'account non deve restare nessuna sua macchina né i suoi file.
 */
export async function deleteAllUserSandboxes(userId: string): Promise<number> {
  const list = await Sandbox.list({ tags: { acu: userHash(userId) } }).catch(() => null);
  if (!list) return 0;
  const all = await list.toArray().catch(() => []);
  const results = await Promise.all(
    all.map((s) =>
      Sandbox.get({ name: s.name, resume: false })
        .then((sb) => sb.delete())
        .then(() => true)
        .catch((e) => isNotFound(e)),
    ),
  );
  return results.filter(Boolean).length;
}

export async function killCommand(sb: Sandbox, commandId: string): Promise<void> {
  const cmd = await sb.getCommand(commandId);
  await cmd.kill("SIGKILL");
}

// ── Modifiche (git) ──────────────────────────────────────────────────────────

const SPLIT = "@@AGENTCLOUD@@";
/** Commit di partenza: le modifiche restano visibili anche se l'AI fa commit. */
const BASE = "$(git rev-parse -q --verify agentcloud-base || echo HEAD)";

export async function listChanges(sb: Sandbox): Promise<SandboxChange[]> {
  const { stdout } = await shell(
    sb,
    `git add -N . >/dev/null 2>&1; b=${BASE}; git -c core.quotepath=off diff -M --numstat "$b"; echo ${SPLIT}; git -c core.quotepath=off diff -M --name-status "$b"`,
  );
  const [numstat = "", nameStatus = ""] = stdout.split(`${SPLIT}\n`);
  return parseGitChanges(numstat, nameStatus);
}

export async function fileDiff(sb: Sandbox, path: string): Promise<string> {
  const rel = workspaceRelative(resolveWorkspacePath(path));
  const { stdout } = await shell(sb, `git add -N . >/dev/null 2>&1; git -c core.quotepath=off diff -M ${BASE} -- ${quote(rel)}`);
  return stdout.slice(0, 400_000);
}

// ── File ─────────────────────────────────────────────────────────────────────

export type SandboxEntry = { name: string; path: string; dir: boolean; size: number };

export async function listFiles(sb: Sandbox, dir: string): Promise<SandboxEntry[]> {
  const abs = resolveWorkspacePath(dir);
  const { stdout } = await shell(
    sb,
    `find ${quote(abs)} -mindepth 1 -maxdepth 1 -not -name .git -not -name node_modules -not -name .video -printf '%y\\t%s\\t%f\\n' 2>/dev/null | head -n 500`,
  );
  return stdout
    .split("\n")
    .filter(Boolean)
    .map((line) => {
      const [type, size, ...rest] = line.split("\t");
      const name = rest.join("\t");
      return { name, path: workspaceRelative(`${abs}/${name}`), dir: type === "d", size: Number(size) || 0 };
    })
    .sort((a, b) => (a.dir === b.dir ? a.name.localeCompare(b.name) : a.dir ? -1 : 1));
}

const MAX_READ = 200_000;

export async function readTextFile(
  sb: Sandbox,
  path: string,
): Promise<{ content: string; truncated: boolean; binary: boolean }> {
  const abs = resolveWorkspacePath(path);
  // Dimensione e primi 200 KB in un colpo: un file enorme non entra in memoria.
  const { exitCode, stdout } = await shell(sb, `stat -c %s -- ${quote(abs)} && head -c ${MAX_READ} -- ${quote(abs)}`);
  if (exitCode !== 0) throw new Error(`File not found: ${workspaceRelative(abs)}`);
  const nl = stdout.indexOf("\n");
  const size = Number(stdout.slice(0, nl));
  const content = stdout.slice(nl + 1);
  if (content.includes("\u0000")) return { content: "", truncated: false, binary: true };
  return { content, truncated: size > MAX_READ, binary: false };
}

export async function writeTextFile(sb: Sandbox, path: string, content: string): Promise<void> {
  const abs = resolveWorkspacePath(path);
  const parent = abs.slice(0, abs.lastIndexOf("/")) || WORKSPACE_DIR;
  await sb.runCommand({ cmd: "mkdir", args: ["-p", parent] });
  await sb.writeFiles([{ path: abs, content: Buffer.from(content) }]);
}
