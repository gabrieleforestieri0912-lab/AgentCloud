/**
 * Controllo della casella del Support Agent ogni 5 minuti.
 *
 * Il controllo NON usa il modello: chiede a Gmail le email nuove arrivate
 * nella scheda "Principale" dopo l'ultimo controllo. Solo se ce ne sono,
 * avvia un run in background del Support Agent per ogni email, già inclusa
 * nelle istruzioni: l'agente propone la risposta con `gmail_send`, che in
 * background (livello L1, default delle azioni con effetti) finisce in
 * Approvazioni. Se il merchant ha acceso le risposte automatiche (L2 su
 * `gmail_send`) la risposta parte subito, ma solo verso chi ha scritto.
 * Quello che l'agente non sa risolvere arriva al merchant (`escalate_to_human`).
 *
 * Mai due volte la stessa email: `watermark_ms` è la data di arrivo (Gmail
 * `internalDate`) dell'ultima email passata all'agente, e si leggono solo
 * quelle successive. Alla prima accensione il watermark parte da "adesso":
 * l'arretrato non viene toccato.
 *
 * Il tick del worker (ogni minuto, timer esterno) chiama `scanInboxWatches`.
 */

import { createAdminClient } from "@/lib/supabase/admin";
import { getValidGoogleAccessToken } from "@/lib/google/token";
import { resolveAutonomy } from "@/lib/agents/autonomy";
import { createBackgroundRun } from "./enqueue";
import { buildInboxInstructions, senderAddress } from "./inbox-instructions";
import { TERMINAL_RUN_STATUSES } from "./store";

export const INBOX_WATCH_AGENT = "support-agent";
export const INBOX_CHECK_INTERVAL_MS = 5 * 60 * 1000;
const MAX_EMAILS_PER_CHECK = 5;
/** Oltre, nello stesso giorno, decide una persona: due risponditori automatici non devono rincorrersi. */
const MAX_AUTO_REPLIES_PER_SENDER = 5;
const BODY_CHARS = 1200;

export type InboxWatchRow = {
  tenant_id: string;
  enabled: boolean;
  watermark_ms: number | null;
  last_checked_at: string | null;
  last_run_id: string | null;
};

export type InboxEmail = {
  id: string;
  threadId: string;
  internalDate: number;
  from: string;
  subject: string;
  body: string;
};

/** Mittenti automatici a cui non si risponde. */
export function isAutomatedSender(from: string): boolean {
  return /(no-?reply|do-?not-?reply|mailer-daemon|postmaster|notifications?@|bounce)/i.test(from);
}

type GmailPart = {
  mimeType?: string;
  body?: { data?: string };
  parts?: GmailPart[];
};

function decodeBase64Url(data: string): string {
  return Buffer.from(data.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
}

/** Primo text/plain del messaggio; in mancanza, l'HTML ripulito dai tag. */
export function extractPlainText(payload: GmailPart | undefined): string {
  if (!payload) return "";
  const stack: GmailPart[] = [payload];
  let html = "";
  while (stack.length) {
    const part = stack.shift() as GmailPart;
    if (part.mimeType === "text/plain" && part.body?.data) return decodeBase64Url(part.body.data);
    if (!html && part.mimeType === "text/html" && part.body?.data) html = decodeBase64Url(part.body.data);
    if (part.parts) stack.push(...part.parts);
  }
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Toglie la citazione del messaggio precedente ("Il giorno … ha scritto:", righe con ">"). */
export function stripQuoted(text: string): string {
  const lines = text.split(/\r?\n/);
  const out: string[] = [];
  for (const line of lines) {
    if (/^\s*>/.test(line)) break;
    if (/^(On .+wrote:|Il giorno .+ha scritto:|El .+escribió:|Am .+schrieb .+:|Le .+a écrit :)\s*$/i.test(line.trim())) break;
    out.push(line);
  }
  return out.join("\n").trim();
}

async function gmailGet<T>(token: string, path: string): Promise<T | null> {
  const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

/** Email nuove in "Principale" arrivate dopo `afterMs`, dalla più vecchia. */
export async function fetchNewInboxEmails(token: string, afterMs: number): Promise<InboxEmail[] | null> {
  const afterSec = Math.floor(afterMs / 1000);
  const q = `in:inbox category:primary -from:me after:${afterSec}`;
  const list = await gmailGet<{ messages?: Array<{ id: string }> }>(
    token,
    `messages?maxResults=20&q=${encodeURIComponent(q)}`,
  );
  if (!list) return null;
  const emails: InboxEmail[] = [];
  for (const { id } of list.messages ?? []) {
    const msg = await gmailGet<{
      id: string;
      threadId: string;
      internalDate?: string;
      labelIds?: string[];
      payload?: GmailPart & { headers?: Array<{ name: string; value: string }> };
    }>(token, `messages/${encodeURIComponent(id)}?format=full`);
    if (!msg) continue;
    const internalDate = Number(msg.internalDate) || 0;
    // `after:` di Gmail ha la granularità del secondo: si riconfronta al ms.
    if (internalDate <= afterMs) continue;
    if (msg.labelIds?.includes("SENT")) continue;
    const header = (name: string) =>
      msg.payload?.headers?.find((h) => h.name.toLowerCase() === name)?.value ?? "";
    const from = header("from");
    if (isAutomatedSender(from) || header("auto-submitted").toLowerCase().startsWith("auto-")) continue;
    emails.push({
      id: msg.id,
      threadId: msg.threadId,
      internalDate,
      from,
      subject: header("subject"),
      body: stripQuoted(extractPlainText(msg.payload)).slice(0, BODY_CHARS),
    });
  }
  return emails.sort((a, b) => a.internalDate - b.internalDate);
}

/** Il merchant ha scelto di far rispondere l'agente senza approvazione. */
export async function autoReplyEnabled(tenantId: string): Promise<boolean> {
  const { level } = await resolveAutonomy(tenantId, INBOX_WATCH_AGENT, "gmail_send");
  return level === "L2" || level === "L3";
}

async function repliedTooOften(token: string, from: string): Promise<boolean> {
  const address = senderAddress(from);
  if (!address) return true;
  const q = encodeURIComponent(`in:sent to:${address} newer_than:1d`);
  const sent = await gmailGet<{ messages?: unknown[] }>(token, `messages?maxResults=${MAX_AUTO_REPLIES_PER_SENDER}&q=${q}`);
  return !sent || (sent.messages?.length ?? 0) >= MAX_AUTO_REPLIES_PER_SENDER;
}

export type InboxScanResult = { considered: number; runs: number; errors: number };

/**
 * Un passaggio su tutte le caselle accese e "scadute" (ultimo controllo più
 * vecchio di 5 minuti). Rivendicazione con CAS su `last_checked_at`, così
 * due tick paralleli non controllano due volte la stessa casella.
 */
export async function scanInboxWatches(now: Date = new Date()): Promise<InboxScanResult> {
  const result: InboxScanResult = { considered: 0, runs: 0, errors: 0 };
  const db = createAdminClient();
  if (!db) return result;
  const due = new Date(now.getTime() - INBOX_CHECK_INTERVAL_MS + 15_000).toISOString();
  const { data, error } = await db
    .from("support_inbox_watch")
    .select("tenant_id, enabled, watermark_ms, last_checked_at, last_run_id")
    .eq("enabled", true)
    .or(`last_checked_at.is.null,last_checked_at.lte.${due}`)
    .order("last_checked_at", { ascending: true, nullsFirst: true })
    .limit(25);
  if (error || !data) return result;

  for (const row of data as InboxWatchRow[]) {
    result.considered += 1;
    let claim = db
      .from("support_inbox_watch")
      .update({ last_checked_at: now.toISOString() })
      .eq("tenant_id", row.tenant_id);
    claim = row.last_checked_at ? claim.eq("last_checked_at", row.last_checked_at) : claim.is("last_checked_at", null);
    const { data: claimed } = await claim.select("tenant_id");
    if (!claimed?.length) continue;

    try {
      // Il run precedente è ancora in corso: si aspetta, senza spostare il
      // watermark, così nessuna email si perde. Un'approvazione in attesa
      // invece non ferma la casella: di notte le altre email vanno avanti.
      if (row.last_run_id) {
        const { data: run } = await db.from("agent_runs").select("status").eq("id", row.last_run_id).maybeSingle();
        if (run && run.status !== "waiting_approval" && !TERMINAL_RUN_STATUSES.has(run.status as string)) continue;
      }

      if (row.watermark_ms === null) {
        await db.from("support_inbox_watch").update({ watermark_ms: now.getTime() }).eq("tenant_id", row.tenant_id);
        continue;
      }

      const token = await getValidGoogleAccessToken(row.tenant_id).catch(() => null);
      if (!token) continue;
      const emails = await fetchNewInboxEmails(token.accessToken, Number(row.watermark_ms));
      if (!emails) {
        result.errors += 1;
        continue;
      }
      if (emails.length === 0) continue;

      const autoReply = await autoReplyEnabled(row.tenant_id);
      // Un run per email: ogni risposta si approva per conto suo.
      for (const email of emails.slice(0, MAX_EMAILS_PER_CHECK)) {
        const created = await createBackgroundRun({
          tenantId: row.tenant_id,
          agentSlug: INBOX_WATCH_AGENT,
          istruzioni: buildInboxInstructions(email, autoReply && !(await repliedTooOften(token.accessToken, email.from))),
          trigger: "schedule",
        });
        if (!created.ok) {
          result.errors += 1;
          break;
        }
        result.runs += 1;
        await db
          .from("support_inbox_watch")
          .update({ watermark_ms: email.internalDate, last_run_id: created.runId })
          .eq("tenant_id", row.tenant_id);
      }
    } catch (e) {
      result.errors += 1;
      console.error("inbox-watch:", e instanceof Error ? e.message : String(e));
    }
  }
  return result;
}

export async function readInboxWatch(tenantId: string): Promise<{ enabled: boolean; lastCheckedAt: string | null }> {
  const db = createAdminClient();
  if (!db) return { enabled: false, lastCheckedAt: null };
  const { data } = await db
    .from("support_inbox_watch")
    .select("enabled, last_checked_at")
    .eq("tenant_id", tenantId)
    .maybeSingle();
  return { enabled: Boolean(data?.enabled), lastCheckedAt: (data?.last_checked_at as string | null) ?? null };
}

/** Accende o spegne il controllo. All'accensione il watermark riparte da adesso. */
export async function setInboxWatch(tenantId: string, enabled: boolean): Promise<boolean> {
  const db = createAdminClient();
  if (!db) return false;
  const { error } = await db.from("support_inbox_watch").upsert(
    {
      tenant_id: tenantId,
      enabled,
      ...(enabled ? { watermark_ms: Date.now(), last_checked_at: null } : {}),
      updated_at: new Date().toISOString(),
    },
    { onConflict: "tenant_id" },
  );
  return !error;
}
