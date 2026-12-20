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

const GITIGNORE = ["node_modules/", ".venv/", "__pycache__/", "dist/", ".next/", "build/", ""].join("\n");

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

function quote(s: string): string {
  return `'${s.replace(/'/g, `'\\''`)}'`;
}

/** Comando breve interno (git, ls, cat): stdout come stringa. */
async function shell(sb: Sandbox, script: string): Promise<{ exitCode: number; stdout: string }> {
  const done = await sb.runCommand({ cmd: "bash", args: ["-lc", script], cwd: WORKSPACE_DIR, timeoutMs: 30_000 });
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
    "git init -q && git config user.email sandbox@agentcloud.agency && git config user.name AgentCloud && git add -A && git commit -q --allow-empty -m base",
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

export async function runCommand(
  sb: Sandbox,
  command: string,
  opts: { origin: "agent" | "user"; background?: boolean; signal?: AbortSignal; emit: (e: SandboxEvent) => void },
): Promise<{ id: string; exitCode: number | null; status: SandboxFinalStatus; tail: string }> {
  await keepAlive(sb);
  const cmd = await sb.runCommand({
    cmd: "bash",
    args: ["-lc", command],
    cwd: WORKSPACE_DIR,
    detached: true,
    ...(opts.background ? {} : { timeoutMs: COMMAND_TIMEOUT_MS }),
  });
  const id = cmd.cmdId;
  opts.emit({ type: "sandbox_command", id, command, origin: opts.origin, status: "running" });

  let tail = "";
  const finish = (status: SandboxFinalStatus, exitCode: number | null) => {
    opts.emit({ type: "sandbox_command", id, command, origin: opts.origin, status, exitCode });
    return { id, exitCode, status, tail };
  };

  // Lo Stop della chat (richiesta chiusa) ferma anche il comando.
  const onAbort = () => void cmd.kill("SIGKILL").catch(() => {});
  opts.signal?.addEventListener("abort", onAbort, { once: true });

  const pump = async () => {
    for await (const log of cmd.logs()) {
      tail = (tail + log.data).slice(-MODEL_TAIL_CHARS);
      opts.emit({ type: "sandbox_output", id, stream: log.stream, data: log.data });
    }
  };

  try {
    if (opts.background) {
      // Il server resta acceso: raccogliamo i primi secondi di output e torniamo.
      await Promise.race([pump(), new Promise((r) => setTimeout(r, BACKGROUND_WARMUP_MS))]).catch(() => {});
      return finish("background", null);
    }
    await pump();
    const done = await cmd.wait();
    if (opts.signal?.aborted) return finish("killed", done.exitCode);
    // 137 = SIGKILL (timeout di 2 minuti o Stop).
    if (done.exitCode === 137) return finish("killed", done.exitCode);
    return finish(done.exitCode === 0 ? "done" : "failed", done.exitCode);
  } catch (e) {
    if (e instanceof StreamError) return finish("interrupted", null);
    if (opts.signal?.aborted) return finish("killed", null);
    throw e;
  } finally {
    opts.signal?.removeEventListener("abort", onAbort);
  }
}

/** Ultime righe di un comando (anche in background). */
export async function readCommandOutput(sb: Sandbox, commandId: string, lines: number): Promise<string> {
  const cmd = await sb.getCommand(commandId);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1_500);
  let out = "";
  try {
    for await (const log of cmd.logs({ signal: controller.signal })) out += log.data;
  } catch {
    // fine della finestra di lettura o comando finito
  } finally {
    clearTimeout(timer);
  }
  return out.split("\n").slice(-Math.max(1, Math.min(500, lines))).join("\n");
}

export async function killCommand(sb: Sandbox, commandId: string): Promise<void> {
  const cmd = await sb.getCommand(commandId);
  await cmd.kill("SIGKILL");
}

// ── Modifiche (git) ──────────────────────────────────────────────────────────

const SPLIT = "@@AGENTCLOUD@@";

export async function listChanges(sb: Sandbox): Promise<SandboxChange[]> {
  const { stdout } = await shell(
    sb,
    `git add -N . >/dev/null 2>&1; git -c core.quotepath=off diff --numstat HEAD; echo ${SPLIT}; git -c core.quotepath=off status --porcelain`,
  );
  const [numstat = "", porcelain = ""] = stdout.split(`${SPLIT}\n`);
  return parseGitChanges(numstat, porcelain);
}

export async function fileDiff(sb: Sandbox, path: string): Promise<string> {
  const rel = workspaceRelative(resolveWorkspacePath(path));
  const { stdout } = await shell(sb, `git add -N . >/dev/null 2>&1; git -c core.quotepath=off diff HEAD -- ${quote(rel)}`);
  return stdout.slice(0, 400_000);
}

// ── File ─────────────────────────────────────────────────────────────────────

export type SandboxEntry = { name: string; path: string; dir: boolean; size: number };

export async function listFiles(sb: Sandbox, dir: string): Promise<SandboxEntry[]> {
  const abs = resolveWorkspacePath(dir);
  const { stdout } = await shell(
    sb,
    `find ${quote(abs)} -mindepth 1 -maxdepth 1 -not -name .git -not -name node_modules -printf '%y\\t%s\\t%f\\n' 2>/dev/null | head -n 500`,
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
  const buf = await sb.readFileToBuffer({ path: abs });
  if (!buf) throw new Error(`File not found: ${workspaceRelative(abs)}`);
  const slice = buf.subarray(0, MAX_READ);
  if (slice.includes(0)) return { content: "", truncated: false, binary: true };
  return { content: slice.toString("utf8"), truncated: buf.length > MAX_READ, binary: false };
}

export async function writeTextFile(sb: Sandbox, path: string, content: string): Promise<void> {
  const abs = resolveWorkspacePath(path);
  const parent = abs.slice(0, abs.lastIndexOf("/")) || WORKSPACE_DIR;
  await sb.runCommand({ cmd: "mkdir", args: ["-p", parent] });
  await sb.writeFiles([{ path: abs, content: Buffer.from(content) }]);
}
