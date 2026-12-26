/**
 * Conferma umana (human-in-the-loop) per i tool che modificano dati esistenti.
 *
 * Perché esiste: finora il loop dei tool eseguiva immediatamente ogni chiamata
 * del modello. Per un tool che *crea* un file nuovo è accettabile, per uno che
 * riscrive il contenuto di un documento dell'utente no: senza conferma
 * l'esecuzione avviene "senza chiedere" (Open Decision 14). Questo modulo è la
 * parte server del meccanismo; la UI riceve l'evento `tool_confirm` e riprende
 * con il token.
 *
 * Ambito: volutamente minimale e limitato ai tool Microsoft che modificano file
 * o pagine esistenti. Non è ancora il meccanismo generico per tutti i provider.
 *
 * Perché un token firmato e non lo stato sul client: il client non deve poter
 * cambiare tool o argomenti fra la richiesta di conferma e l'esecuzione. Il
 * token contiene l'intero batch di tool_use; la firma HMAC lo rende non
 * modificabile. Vale la stessa chiave dello state OAuth.
 */

import crypto from "crypto";
import { readCommitFiles } from "@/lib/integrations/github-pulls";

/** Finestra di validità della conferma: oltre, si riparte dalla richiesta. */
export const CONFIRMATION_TTL_MS = 5 * 60 * 1000;

/**
 * Tool che richiedono conferma. Sono le modifiche a contenuto esistente: le
 * creazioni di file nuovi non sono qui.
 */
const CONFIRMATION_TOOLS = new Set<string>([
  "word_append",
  "excel_write_range",
  "onenote_append",
  // Outlook: invio email e cancellazione eventi (high/medium con impatto sugli
  // invitati). Le bozze e la creazione eventi non sono qui: non inviano nulla
  // da sole e restano rivedibili prima dell'azione reale.
  "outlook_send_message",
  "outlook_cancel_event",
  // Mailchimp: programmazione e invio campagne (high, impatto su migliaia di
  // destinatari). La bozza e il contenuto non sono qui: non inviano nulla.
  "mailchimp_schedule_campaign",
  "mailchimp_send_campaign",
  // Email a persone esterne: in chat come in background nessuna parte senza
  // un clic su Approva, a prescindere dalla regola dell'assistente.
  "gmail_send",
  "quote_send_email",
  "finance_send_reminder",
  // Recupero carrelli: email reali a clienti del negozio e codici sconto
  // creati su Shopify. Una conferma per tutto il gruppo, sempre.
  "cart_recovery_send",
  // Meta: messaggi e risposte pubbliche a clienti reali, uno per uno.
  "whatsapp_send_message",
  "instagram_reply_comment",
  // Disconnessione integrazione: distruttiva (revoca token, stop accesso agente).
  // La UI mostra la conferma con provider e conseguenze prima di eseguire.
  "integration_disconnect",
  // GitHub: scritture nel repository collegato. Modificano il codice
  // dell'utente, quindi vanno confermate una per una.
  "github_repo_write_file",
  "github_repo_create_branch",
  "github_repo_create_pull_request",
  "github_repo_commit_files",
  "github_repo_merge_branch",
  "github_repo_delete_branches",
  "github_repo_review_pull_request",
  "github_repo_comment_pull_request",
  "github_repo_merge_pull_request",
  // Server del cliente: ogni comando si legge e si approva.
  "vps_exec",
  // Azione pianificata: gira da sola e consuma crediti, l'utente vede quando e cosa.
  "create_schedule",
]);

export function toolRequiresConfirmation(name: string): boolean {
  return CONFIRMATION_TOOLS.has(name);
}

/**
 * Auto-correzione di una pull request: l'utente l'ha accesa su quel branch,
 * quindi i commit lì non chiedono altri clic. Restano da confermare i file che
 * comandano la CI (`.github/`) e tutto il resto (merge, commenti, altri branch).
 */
export function isAutofixCommit(use: { name: string; input?: unknown }, autofixBranch: string | undefined): boolean {
  if (!autofixBranch || use.name !== "github_repo_commit_files") return false;
  const input = use.input as { branch?: unknown; files?: unknown } | undefined;
  if (input?.branch !== autofixBranch) return false;
  const files = readCommitFiles(input.files);
  return files !== null && files.every((f) => !/^\.github(\/|$)/i.test(f.path));
}

export type PendingToolUse = {
  id: string;
  name: string;
  input: Record<string, unknown>;
};

export type PendingBatch = {
  /** tenant id (auth.uid) */
  t: string;
  /** agent slug */
  a: string;
  /** tutti i tool_use della risposta del modello, nell'ordine ricevuto */
  u: PendingToolUse[];
  /** indice in `u` del tool che ha richiesto la conferma */
  c: number;
  /**
   * Natura della pausa. Assente = conferma umana di un tool che scrive.
   * `"client"` = operazioni da eseguire sul client (cartella locale collegata
   * dall'app desktop, vedi `local-folder-tools.ts`).
   */
  k?: "client";
  /**
   * Solo per le run di un subagente: token e giri di strumenti consumati
   * prima della pausa (vedi `subagent-limits.ts`). Stanno nel token firmato
   * perché alla ripresa il conteggio continui e il client non possa azzerarlo.
   */
  x?: { i: number; o: number; s: number };
  /**
   * Run principale dell'assistente: token (`i`, `o`) e millisecondi (`d`) spesi
   * prima della pausa, così la run chiusa alla ripresa li registra tutti.
   */
  m?: { i: number; o: number; d: number };
  /** scadenza epoch ms */
  e: number;
};

function keyForHmac(): string {
  const k =
    process.env.INTEGRATIONS_STATE_SECRET ||
    process.env.TENANT_STORE_KEY ||
    "";
  // Fail-closed in produzione: niente HMAC con chiave nota o col service_role
  // riusato (separazione chiavi). In dev resta il fallback locale.
  if (!k) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("INTEGRATIONS_STATE_SECRET (or TENANT_STORE_KEY) is not set");
    }
    return "dev-tool-confirmation";
  }
  return k;
}

function sign(b64: string): string {
  return crypto.createHmac("sha256", keyForHmac()).update(b64).digest("hex");
}

export function buildApprovalToken(payload: Omit<PendingBatch, "e">): string {
  const full: PendingBatch = { ...payload, e: Date.now() + CONFIRMATION_TTL_MS };
  const b64 = Buffer.from(JSON.stringify(full)).toString("base64url");
  return `${b64}.${sign(b64)}`;
}

function validShape(p: unknown): p is PendingBatch {
  if (!p || typeof p !== "object") return false;
  const v = p as Record<string, unknown>;
  if (typeof v.t !== "string" || !v.t) return false;
  if (typeof v.a !== "string" || !v.a) return false;
  if (typeof v.c !== "number" || typeof v.e !== "number") return false;
  if (!Array.isArray(v.u) || v.u.length === 0) return false;
  if (v.c < 0 || v.c >= v.u.length) return false;
  if (v.k !== undefined && v.k !== "client") return false;
  for (const [value, keys] of [[v.x, ["i", "o", "s"]], [v.m, ["i", "o", "d"]]] as const) {
    if (value === undefined) continue;
    const x = value as Record<string, unknown> | null;
    if (!x || typeof x !== "object") return false;
    for (const key of keys) {
      const n = x[key];
      if (typeof n !== "number" || !Number.isFinite(n) || n < 0) return false;
    }
  }
  for (const use of v.u) {
    if (!use || typeof use !== "object") return false;
    const u = use as Record<string, unknown>;
    if (typeof u.id !== "string" || typeof u.name !== "string") return false;
  }
  return true;
}

/**
 * Verifica firma, forma e scadenza. `null` se il token non è valido.
 * `allowExpired` serve solo a leggere il consumo di un subagente chiuso
 * durante una pausa: non autorizza mai l'esecuzione di uno strumento.
 */
export function verifyApprovalToken(token: string, options: { allowExpired?: boolean } = {}): PendingBatch | null {
  if (!token) return null;
  const [b64, sig] = token.split(".");
  if (!b64 || !sig) return null;
  const expected = sign(b64);
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig, "hex"), Buffer.from(expected, "hex"))) {
      return null;
    }
  } catch {
    return null;
  }
  try {
    const payload: unknown = JSON.parse(Buffer.from(b64, "base64url").toString("utf8"));
    if (!validShape(payload)) return null;
    if (!options.allowExpired && Date.now() > payload.e) return null;
    return payload;
  } catch {
    return null;
  }
}
