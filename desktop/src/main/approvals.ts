import { app, dialog, ipcMain, type BrowserWindow, type IpcMainInvokeEvent, type WebContents } from "electron";
import { randomBytes } from "node:crypto";
import { promises as fs } from "node:fs";
import { join } from "node:path";
import {
  PERMISSION_MODES,
  evaluate,
  parseRule,
  ruleForAction,
  type PermissionMode,
  type PolicyAction,
  type PolicyRule,
} from "./policy";

/**
 * Permessi e coda delle approvazioni (human-in-the-loop).
 *
 * Ogni azione dell'agente passa da `decide()`: il motore (`policy.ts`) dice
 * se passa, se è bloccata da una regola o se serve un sì. Le richieste
 * passano una alla volta:
 *  - di norma come card nella chat (Consenti una volta / Consenti sempre per
 *    questo progetto / Rifiuta con feedback), se la pagina l'ha agganciata;
 *  - con la finestra di sistema per le azioni critiche e per ogni modifica
 *    che allarga i permessi: la pagina è un sito remoto e non deve poter
 *    approvare da sola un `rm -rf` o attivare la modalità autonoma.
 */

export type ApprovalPreview =
  | { kind: "command"; text: string }
  | { kind: "url"; text: string }
  | { kind: "text"; text: string }
  | { kind: "diff"; path: string; before: string; after: string };

export type ApprovalResult = { allowed: boolean; feedback: string };

type Card = {
  id: string;
  agent: string;
  title: string;
  detail: string;
  preview: ApprovalPreview | null;
  rememberable: boolean;
};

let win: BrowserWindow | null = null;
let attached: WebContents | null = null;
let queue: Promise<unknown> = Promise.resolve();
/** Card mostrata ora nella pagina, con il modo di chiuderla. */
let current: { card: Card; resolve: (r: { decision: "once" | "always" | "deny"; feedback: string }) => void } | null = null;
/** Agenti fermati: le loro richieste ancora in coda vengono rifiutate. */
const stopGeneration = new Map<string, number>();
let stopAll = 0;
const generationOf = (agent: string) => `${stopAll}:${stopGeneration.get(agent) ?? 0}`;

export const italian = (): boolean => app.getLocale().toLowerCase().startsWith("it");

function send(channel: string, payload: unknown): void {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}

// ── Stato dei permessi (modalità + regole), in userData ─────────────────────

type PermissionState = { mode: PermissionMode; rules: PolicyRule[] };
const storePath = () => join(app.getPath("userData"), "permissions.json");
let state: PermissionState | null = null;

async function load(): Promise<PermissionState> {
  if (state) return state;
  try {
    const raw = JSON.parse(await fs.readFile(storePath(), "utf8")) as Partial<PermissionState>;
    const mode = PERMISSION_MODES.includes(raw.mode as PermissionMode) ? (raw.mode as PermissionMode) : "auto_edits";
    const rules = Array.isArray(raw.rules)
      ? raw.rules.flatMap((r) => {
          const parsed = parseRule(r);
          const id = (r as { id?: unknown }).id;
          return parsed && typeof id === "string" ? [{ ...parsed, id }] : [];
        })
      : [];
    state = { mode, rules };
  } catch {
    state = { mode: "auto_edits", rules: [] };
  }
  return state;
}

async function save(next: PermissionState): Promise<void> {
  state = next;
  await fs.writeFile(storePath(), JSON.stringify(next, null, 2), "utf8");
  send("agentcloud:permissions:state", next);
}

async function addRule(rule: Omit<PolicyRule, "id">): Promise<void> {
  const s = await load();
  const exists = s.rules.some((r) => r.kind === rule.kind && r.pattern === rule.pattern && r.effect === rule.effect && r.folderId === rule.folderId);
  if (!exists) await save({ ...s, rules: [...s.rules, { ...rule, id: randomBytes(6).toString("hex") }] });
}

// ── Finestre ────────────────────────────────────────────────────────────────

async function nativeAsk(card: Card): Promise<{ decision: "once" | "always" | "deny"; feedback: string }> {
  const it = italian();
  const who = card.agent === "main" ? "" : `${it ? "Richiesto da" : "Requested by"}: ${card.agent}\n\n`;
  const preview = !card.preview ? "" : card.preview.kind === "diff" ? `${card.preview.path}\n\n` : `${card.preview.text}\n\n`;
  const buttons = card.rememberable
    ? it ? ["Consenti una volta", "Consenti sempre", "Blocca"] : ["Allow once", "Always allow", "Block"]
    : it ? ["Consenti", "Blocca"] : ["Allow", "Block"];
  const options = {
    type: "warning" as const,
    buttons,
    defaultId: buttons.length - 1,
    cancelId: buttons.length - 1,
    noLink: true,
    title: "AgentCloud",
    message: card.title,
    detail: who + preview + card.detail,
  };
  const result = win && !win.isDestroyed() ? await dialog.showMessageBox(win, options) : await dialog.showMessageBox(options);
  if (result.response === buttons.length - 1) return { decision: "deny", feedback: "" };
  return { decision: result.response === 1 && card.rememberable ? "always" : "once", feedback: "" };
}

function cardAsk(card: Card): Promise<{ decision: "once" | "always" | "deny"; feedback: string }> {
  return new Promise((resolve) => {
    current = { card, resolve };
    send("agentcloud:approvals:request", card);
  });
}

function pageAttached(): boolean {
  return Boolean(attached && !attached.isDestroyed() && win && !win.isDestroyed() && attached === win.webContents);
}

/** Una richiesta alla volta; `native` forza la finestra di sistema. */
function enqueue(card: Card, native: boolean): Promise<{ decision: "once" | "always" | "deny"; feedback: string }> {
  const generation = generationOf(card.agent);
  const run = async () => {
    if (generationOf(card.agent) !== generation) return { decision: "deny" as const, feedback: "stopped" };
    send("agentcloud:approval", { agent: card.agent, pending: true });
    try {
      return native || !pageAttached() ? await nativeAsk(card) : await cardAsk(card);
    } finally {
      current = null;
      send("agentcloud:approval", { agent: card.agent, pending: false });
    }
  };
  const next = queue.then(run, run);
  queue = next.catch(() => undefined);
  return next;
}

/**
 * Decide un'azione: passa, bloccata o chiede all'utente. `describe` dà il
 * testo della richiesta (titolo, motivo, anteprima del comando/diff/URL).
 */
export async function decide(
  action: PolicyAction,
  agent: string,
  describe: { title: string; detail: string; preview?: ApprovalPreview },
): Promise<ApprovalResult> {
  const s = await load();
  const verdict = evaluate(action, s.mode, s.rules);
  if (verdict.decision === "allow") return { allowed: true, feedback: "" };
  if (verdict.decision === "deny") {
    return { allowed: false, feedback: `blocked by the user's rule "${verdict.rule.pattern}"` };
  }
  const remember = verdict.critical ? null : ruleForAction(action);
  const card: Card = {
    id: randomBytes(8).toString("hex"),
    agent: agent.slice(0, 60),
    title: describe.title,
    detail: [verdict.reason, describe.detail].filter(Boolean).join("\n"),
    preview: describe.preview ?? null,
    rememberable: Boolean(remember),
  };
  const answer = await enqueue(card, verdict.critical);
  if (answer.decision === "always" && remember) await addRule(remember);
  return { allowed: answer.decision !== "deny", feedback: answer.feedback };
}

/** Una regola "Blocca sempre" dell'utente ferma questa azione? */
export async function isBlockedByRule(action: PolicyAction): Promise<boolean> {
  const s = await load();
  return evaluate(action, s.mode, s.rules).decision === "deny";
}

/** Testo per il modello quando l'utente rifiuta. */
export function deniedMessage(what: string, feedback: string): string {
  return `The user blocked this action (${what}).${feedback ? ` Their feedback: ${feedback}` : ""} Do not retry it unchanged.`;
}

/** Ferma le richieste di un agente (o di tutti): quelle in coda vengono rifiutate. */
export function cancelApprovals(agent?: string): void {
  if (agent) stopGeneration.set(agent, (stopGeneration.get(agent) ?? 0) + 1);
  else stopAll++;
  if (current && (!agent || current.card.agent === agent)) {
    send("agentcloud:approvals:cancelled", current.card.id);
    current.resolve({ decision: "deny", feedback: "stopped" });
  }
}

export function setApprovalWindow(window: BrowserWindow | null): void {
  win = window;
  // Pagina ricaricata o cambiata: la card aperta non ha più chi risponde.
  window?.webContents.on("did-start-navigation", (_e, _url, isInPlace, isMainFrame) => {
    if (!isMainFrame || isInPlace) return;
    attached = null;
    current?.resolve({ decision: "deny", feedback: "" });
  });
}

async function confirmNative(message: string, detail: string): Promise<boolean> {
  const it = italian();
  const options = {
    type: "warning" as const,
    buttons: it ? ["Conferma", "Annulla"] : ["Confirm", "Cancel"],
    defaultId: 1,
    cancelId: 1,
    noLink: true,
    title: "AgentCloud",
    message,
    detail,
  };
  const result = win && !win.isDestroyed() ? await dialog.showMessageBox(win, options) : await dialog.showMessageBox(options);
  return result.response === 0;
}

export function registerApprovalIpc(isTrustedSender: (url: string) => boolean): void {
  const guard = (event: IpcMainInvokeEvent) => {
    if (!isTrustedSender(event.senderFrame?.url ?? "")) throw new Error("Untrusted page");
  };

  ipcMain.handle("agentcloud:approvals:attach", (event) => {
    guard(event);
    attached = event.sender;
    return current?.card ?? null;
  });
  ipcMain.handle("agentcloud:approvals:respond", (event, id: unknown, decision: unknown, feedback: unknown) => {
    guard(event);
    if (!current || current.card.id !== id) return;
    const d = decision === "always" && current.card.rememberable ? "always" : decision === "once" ? "once" : "deny";
    current.resolve({ decision: d, feedback: typeof feedback === "string" ? feedback.trim().slice(0, 500) : "" });
  });
  ipcMain.handle("agentcloud:approvals:cancel", (event, agent: unknown) => {
    guard(event);
    cancelApprovals(typeof agent === "string" ? agent : undefined);
  });

  ipcMain.handle("agentcloud:permissions:get", async (event) => {
    guard(event);
    return load();
  });
  ipcMain.handle("agentcloud:permissions:setMode", async (event, mode: unknown) => {
    guard(event);
    if (!PERMISSION_MODES.includes(mode as PermissionMode)) return load();
    const s = await load();
    if (mode === "full_auto" && s.mode !== "full_auto") {
      const it = italian();
      const ok = await confirmNative(
        it ? "Attivare la modalità autonoma?" : "Turn on autonomous mode?",
        it
          ? "L'agente modificherà file ed eseguirà comandi senza chiedere. Le azioni critiche (cancellazioni, sudo, git push, installazioni globali, pagamenti) chiederanno comunque."
          : "The agent will edit files and run commands without asking. Critical actions (deletions, sudo, git push, global installs, payments) still ask.",
      );
      if (!ok) return s;
    }
    await save({ ...s, mode: mode as PermissionMode });
    return state;
  });
  ipcMain.handle("agentcloud:permissions:addRule", async (event, raw: unknown) => {
    guard(event);
    const rule = parseRule(raw);
    if (!rule) return load();
    if (rule.effect === "allow") {
      const it = italian();
      const ok = await confirmNative(
        it ? "Consentire sempre senza chiedere?" : "Always allow without asking?",
        `${rule.kind}: ${rule.pattern}`,
      );
      if (!ok) return load();
    }
    await addRule(rule);
    return state;
  });
  ipcMain.handle("agentcloud:permissions:removeRule", async (event, id: unknown) => {
    guard(event);
    const s = await load();
    const rule = s.rules.find((r) => r.id === id);
    if (!rule) return s;
    // Togliere un blocco allarga i permessi: lo conferma l'utente.
    if (rule.effect === "deny") {
      const it = italian();
      const ok = await confirmNative(it ? "Rimuovere questo blocco?" : "Remove this block?", `${rule.kind}: ${rule.pattern}`);
      if (!ok) return s;
    }
    await save({ ...s, rules: s.rules.filter((r) => r.id !== id) });
    return state;
  });
}
