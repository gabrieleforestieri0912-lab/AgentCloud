import { ipcMain, type BrowserWindow, type IpcMainInvokeEvent } from "electron";
import { spawn, type IPty } from "@lydell/node-pty";
import { randomBytes } from "node:crypto";
import { homedir } from "node:os";
import { basename } from "node:path";
import { cancelApprovals, decide, deniedMessage, italian as it } from "./approvals";
import { maskSecrets, secretEnv } from "./env-vault";
import { linkedFolderPath } from "./folders";
import { classifyCommand, cleanOutput, completionMarker, dangerousReason, findCompletion } from "./terminal-policy";

/**
 * Terminali veri (PTY) condivisi tra utente e agente. La pagina disegna
 * xterm.js e inoltra i tasti; l'agente usa `terminal_exec` e
 * `terminal_read_output`. Ogni sessione è una shell persistente: cwd e
 * variabili restano tra un comando e l'altro.
 *
 * Ogni comando dell'agente passa dal motore dei permessi (policy.ts): in
 * base alla modalità e alle regole parte subito, chiede (card in chat, o
 * finestra di sistema per quelli distruttivi) o è bloccato. Le variabili del
 * vault cifrato entrano nella shell ma non nell'output restituito al modello.
 * Quello che l'utente digita a mano non passa da nessun filtro.
 */

type Session = {
  id: string;
  title: string;
  owner: string;
  pty: IPty;
  buffer: string;
  /** Caratteri già scartati dall'inizio del buffer (per gli indici assoluti). */
  dropped: number;
  exited: boolean;
  /** Valori del vault iniettati nella shell: da mascherare nell'output per il modello. */
  secrets: Record<string, string>;
  /** Comando dell'agente in corso: finisce quando compare il marcatore. */
  running: { nonce: string; from: number; done?: (code: number | null) => void } | null;
};
export type TerminalSessionState = { id: string; title: string; owner: string; busy: boolean; exited: boolean };

const MAX_SESSIONS = 8;
const MAX_BUFFER = 200_000;
const MAX_TO_MODEL = 8_000;
const POWERSHELL = process.platform === "win32";

let win: BrowserWindow | null = null;
const sessions: Session[] = [];
/** Sessione di default di ogni agente ("main" o un sotto-agente). */
const defaults = new Map<string, string>();

function state(): { sessions: TerminalSessionState[] } {
  return {
    sessions: sessions.map((s) => ({ id: s.id, title: s.title, owner: s.owner, busy: !!s.running, exited: s.exited })),
  };
}

function send(channel: string, ...args: unknown[]): void {
  if (win && !win.isDestroyed()) win.webContents.send(channel, ...args);
}
const emit = () => send("agentcloud:terminal:state", state());

function shell(): { file: string; args: string[] } {
  if (POWERSHELL) return { file: "powershell.exe", args: ["-NoLogo"] };
  // Shell di login: l'app aperta dal Finder ha un PATH minimo, il profilo lo completa.
  return { file: process.env.SHELL || (process.platform === "darwin" ? "/bin/zsh" : "/bin/bash"), args: ["-l"] };
}

async function createSession(owner: string, folderId: unknown): Promise<Session> {
  if (sessions.filter((s) => !s.exited).length >= MAX_SESSIONS) {
    throw new Error(`Too many terminals open (max ${MAX_SESSIONS}). Close one first.`);
  }
  const cwd = (await linkedFolderPath(folderId)) ?? homedir();
  const secrets = await secretEnv(typeof folderId === "string" ? folderId : null);
  const { file, args } = shell();
  const pty = spawn(file, args, {
    name: "xterm-256color",
    cols: 100,
    rows: 30,
    cwd,
    env: { ...process.env, ...secrets, TERM: "xterm-256color" } as Record<string, string>,
  });
  const session: Session = {
    id: `t${randomBytes(3).toString("hex")}`,
    title: basename(cwd) || "~",
    owner,
    pty,
    buffer: "",
    dropped: 0,
    exited: false,
    secrets,
    running: null,
  };
  pty.onData((data) => {
    session.buffer += data;
    if (session.buffer.length > MAX_BUFFER) {
      const cut = session.buffer.length - MAX_BUFFER;
      session.buffer = session.buffer.slice(cut);
      session.dropped += cut;
    }
    send("agentcloud:terminal:data", session.id, data);
    const run = session.running;
    if (run) {
      const code = findCompletion(since(session, run.from), run.nonce);
      if (code !== null) finish(session, code);
    }
  });
  pty.onExit(() => {
    session.exited = true;
    finish(session, null);
    emit();
  });
  sessions.push(session);
  emit();
  return session;
}

function since(session: Session, from: number): string {
  return session.buffer.slice(Math.max(0, from - session.dropped));
}

function finish(session: Session, code: number | null): void {
  const run = session.running;
  session.running = null;
  run?.done?.(code);
  emit();
}

function tail(text: string, max = MAX_TO_MODEL): string {
  return text.length > max ? `…(earlier output cut)\n${text.slice(-max)}` : text;
}

function find(id: unknown): Session | undefined {
  return sessions.find((s) => s.id === id);
}

async function sessionFor(input: Record<string, unknown>, agent: string, folderId: unknown): Promise<Session> {
  const wanted = typeof input.session_id === "string" ? input.session_id.trim() : "";
  if (wanted === "new") return createSession(agent, folderId);
  if (wanted) {
    const s = find(wanted);
    if (!s || s.exited) throw new Error(`Terminal session "${wanted}" does not exist or has ended. Use session_id "new".`);
    return s;
  }
  const existing = find(defaults.get(agent));
  if (existing && !existing.exited) return existing;
  const created = await createSession(agent, folderId);
  defaults.set(agent, created.id);
  return created;
}

async function exec(input: Record<string, unknown>, agent: string, folderId: unknown): Promise<string> {
  const command = String(input.command ?? "").trim();
  if (!command) return "Error: command is empty.";
  if (command.length > 4000 || /[\r\n]/.test(command)) return "Error: send one command line (max 4000 characters).";

  const verdict = classifyCommand(command);
  const folder = typeof folderId === "string" ? folderId : null;
  const decision = await decide(
    { kind: "command", folderId: folder, command, readOnly: verdict.safe, danger: dangerousReason(command) },
    agent,
    {
      title: it() ? "Eseguire questo comando?" : "Run this command?",
      detail: verdict.safe ? "" : verdict.reason,
      preview: { kind: "command", text: command },
    },
  );
  if (!decision.allowed) return deniedMessage(`run \`${command.slice(0, 200)}\``, decision.feedback);

  const session = await sessionFor(input, agent, folderId);
  if (session.running) {
    return `Error: terminal ${session.id} is still running a previous command. Use terminal_read_output on it, or session_id "new".`;
  }
  const background = /&\s*$/.test(command) || input.wait_for_completion === false;
  const timeoutMs = Math.min(600, Math.max(1, Number(input.timeout_seconds) || 60)) * 1000;
  const nonce = randomBytes(6).toString("hex");
  const from = session.dropped + session.buffer.length;
  const header = `Session: ${session.id}`;

  if (background) {
    session.pty.write(`${command}\r`);
    await new Promise((r) => setTimeout(r, 1500));
    return `${header}\nStarted without waiting. First output:\n${tail(maskSecrets(cleanOutput(since(session, from)), session.secrets))}`;
  }

  const code = await new Promise<number | null | "timeout">((resolve) => {
    const timer = setTimeout(() => {
      // Il comando continua: la sessione resta occupata finché non finisce.
      if (session.running) session.running.done = undefined;
      resolve("timeout");
    }, timeoutMs);
    session.running = {
      nonce,
      from,
      done: (c) => {
        clearTimeout(timer);
        resolve(c);
      },
    };
    emit();
    session.pty.write(`${command}${completionMarker(nonce, POWERSHELL)}\r`);
  });

  const output = tail(maskSecrets(cleanOutput(since(session, from)), session.secrets));
  if (code === "timeout") {
    return `${header}\nStill running after ${timeoutMs / 1000}s. Output so far:\n${output}\nUse terminal_read_output to follow it.`;
  }
  if (code === null) return `${header}\nStopped (the user interrupted it or the shell ended). Output:\n${output}`;
  return `${header}\nExit code: ${code}\n${output}`;
}

function readOutput(input: Record<string, unknown>, agent: string): string {
  const id = typeof input.session_id === "string" && input.session_id ? input.session_id : defaults.get(agent);
  const s = find(id);
  if (!s) return "Error: no such terminal session. Open one with terminal_exec.";
  const lines = Math.min(500, Math.max(1, Number(input.lines) || 100));
  const text = maskSecrets(cleanOutput(s.buffer), s.secrets).split("\n").slice(-lines).join("\n");
  return `Session: ${s.id}${s.running ? " (a command is still running)" : ""}${s.exited ? " (ended)" : ""}\n${tail(text)}`;
}

async function runTool(name: string, input: Record<string, unknown>, agent: string, folderId: unknown): Promise<string> {
  try {
    if (name === "terminal_exec") return await exec(input, agent, folderId);
    if (name === "terminal_read_output") return readOutput(input, agent);
    return `Unknown terminal tool: ${name}.`;
  } catch (error) {
    return `Error: ${error instanceof Error ? error.message : "the terminal action failed"}`;
  }
}

/** Ctrl+C: interrompe il comando in primo piano e libera la sessione. */
function interrupt(session: Session): void {
  session.pty.write("\x03");
  finish(session, null);
}

export function attachTerminalWindow(window: BrowserWindow): void {
  win = window;
  window.on("closed", () => {
    win = null;
    for (const s of sessions.splice(0)) s.pty.kill();
    defaults.clear();
  });
}

export function registerTerminalIpc(isTrustedSender: (url: string) => boolean): void {
  const handle = (channel: string, fn: (...args: unknown[]) => unknown) =>
    ipcMain.handle(`agentcloud:terminal:${channel}`, (event: IpcMainInvokeEvent, ...args) => {
      if (!isTrustedSender(event.senderFrame?.url ?? "")) throw new Error("Untrusted page");
      return fn(...args);
    });

  handle("state", () => state());
  handle("create", async (folderId) => (await createSession("user", folderId)).id);
  handle("buffer", (id) => find(id)?.buffer ?? "");
  handle("write", (id, data) => {
    const s = find(id);
    if (!s || s.exited || typeof data !== "string") return;
    // Ctrl+C dell'utente chiude anche l'attesa dell'agente su questa sessione.
    if (data.includes("\x03") && s.running) finish(s, null);
    s.pty.write(data);
  });
  handle("resize", (id, cols, rows) => {
    const s = find(id);
    const c = Math.floor(Number(cols));
    const r = Math.floor(Number(rows));
    if (s && !s.exited && c > 1 && r > 1) s.pty.resize(Math.min(c, 500), Math.min(r, 200));
  });
  handle("stop", (id) => {
    if (!id) cancelApprovals();
    for (const s of id ? sessions.filter((x) => x.id === id) : sessions) if (s.running) interrupt(s);
  });
  handle("close", (id) => {
    const i = sessions.findIndex((s) => s.id === id);
    if (i < 0) return;
    const [s] = sessions.splice(i, 1);
    finish(s, null);
    s.pty.kill();
    emit();
  });
  handle("run", (name, input, agent, folderId) =>
    runTool(
      String(name),
      (input && typeof input === "object" ? input : {}) as Record<string, unknown>,
      typeof agent === "string" && agent ? agent.slice(0, 60) : "main",
      folderId,
    ),
  );
}
