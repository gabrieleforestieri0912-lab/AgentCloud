/**
 * Regole delle app installate dagli artefatti: livelli di permesso, controllo
 * versione, validazione di ciò che arriva dal server, dal disco e
 * dall'artefatto. Puro, senza Electron: testato in src/lib/artifact-desktop.test.ts.
 */

export const TIERS = ["default", "app", "full"] as const;
export type PermissionTier = (typeof TIERS)[number];

const rank = (tier: PermissionTier) => TIERS.indexOf(tier);
export const allows = (approved: PermissionTier, needed: PermissionTier): boolean => rank(approved) >= rank(needed);
export const lowestTier = (a: PermissionTier, b: PermissionTier): PermissionTier => (rank(a) <= rank(b) ? a : b);

/** Schema con cui le finestre caricano l'artefatto: un'origine per app, mai `file:`. */
export const APP_SCHEME = "agentcloud-app";

/** Stessa CSP delle anteprime in chat (HTML_PREVIEW_CSP): niente rete dall'artefatto. */
export const APP_CSP =
  "default-src 'none'; img-src data: blob:; media-src data: blob:; " +
  "style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; form-action 'none';";

const APP_ID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
export const isAppId = (value: unknown): value is string => typeof value === "string" && APP_ID.test(value);
const isTier = (value: unknown): value is PermissionTier => (TIERS as readonly unknown[]).includes(value);
const isVersion = (value: unknown): value is number => Number.isSafeInteger(value) && (value as number) > 0;
const cleanTitle = (value: unknown) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, 80) : "");

/** Id dell'artefatto in `agentcloud://install?artifactId=…`, altrimenti null. */
export function parseInstallLink(raw: string): string | null {
  try {
    const url = new URL(raw);
    const id = url.searchParams.get("artifactId")?.toLowerCase();
    return url.protocol === "agentcloud:" && url.hostname === "install" && isAppId(id) ? id : null;
  } catch {
    return null;
  }
}

/* ── Dati dal server e registro locale ────────────────────────────────── */

export type RemoteApp = {
  id: string;
  title: string;
  content: string;
  version: number;
  tier: PermissionTier;
  authorId: string;
};

export function parseRemoteApp(raw: unknown, id: string): RemoteApp | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const title = cleanTitle(r.title);
  if (r.id !== id || !title || typeof r.content !== "string" || !isVersion(r.version)) return null;
  if (!isTier(r.requestedPermissions) || typeof r.authorId !== "string" || !r.authorId) return null;
  return { id, title, content: r.content, version: r.version, tier: r.requestedPermissions, authorId: r.authorId };
}

export type InstalledApp = {
  id: string;
  title: string;
  version: number;
  /** Livello approvato dall'utente, mai quello solo richiesto. */
  tier: PermissionTier;
  authorId: string;
  /** Account che l'ha installata: solo lui la può aprire. */
  userId: string;
  installedAt: string;
  /** Aggiornamento rifiutato perché chiedeva più permessi: non si richiede a ogni avvio. */
  declinedVersion?: number;
  /** Cartella autorizzata (livello full). */
  folder?: string;
  /** Comandi che l'utente ha scelto di consentire sempre a questa app. */
  commands: string[];
};

export function parseRegistry(raw: unknown): InstalledApp[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((r: Partial<InstalledApp> | null) => {
    const title = cleanTitle(r?.title);
    if (!r || !isAppId(r.id) || !title || !isVersion(r.version) || !isTier(r.tier)) return [];
    if (typeof r.authorId !== "string" || typeof r.userId !== "string") return [];
    return [{
      id: r.id,
      title,
      version: r.version,
      tier: r.tier,
      authorId: r.authorId,
      userId: r.userId,
      installedAt: typeof r.installedAt === "string" ? r.installedAt : "",
      ...(isVersion(r.declinedVersion) ? { declinedVersion: r.declinedVersion } : {}),
      ...(typeof r.folder === "string" ? { folder: r.folder } : {}),
      commands: Array.isArray(r.commands) ? r.commands.filter((c) => typeof c === "string") : [],
    }];
  });
}

/* ── Decisioni ────────────────────────────────────────────────────────── */

/** Il livello `full` esiste solo per chi ha creato l'artefatto. */
export const canGrant = (tier: PermissionTier, authorId: string, userId: string): boolean =>
  tier !== "full" || authorId === userId;

/** Aggiornamento all'apertura: silenzioso, salvo che i permessi richiesti aumentino. */
export function planUpdate(
  installed: Pick<InstalledApp, "version" | "tier" | "declinedVersion">,
  remote: Pick<RemoteApp, "version" | "tier">,
): "none" | "silent" | "approve" {
  if (remote.version <= installed.version || remote.version === installed.declinedVersion) return "none";
  return allows(installed.tier, remote.tier) ? "silent" : "approve";
}

/** Chi è collegato ora, per quanto ne sa il server. */
export type Identity = { status: "user"; userId: string } | { status: "signed_out" } | { status: "offline" };

/**
 * Livello con cui parte la finestra; null = l'app è di un altro account.
 * Senza una sessione non si può verificare l'autore, quindi niente `full`;
 * senza rete vale l'ultima verifica fatta.
 */
export function sessionTier(app: Pick<InstalledApp, "tier" | "authorId" | "userId">, who: Identity): PermissionTier | null {
  if (who.status === "user" && who.userId !== app.userId) return null;
  if (who.status === "signed_out" || !canGrant(app.tier, app.authorId, app.userId)) return lowestTier(app.tier, "app");
  return app.tier;
}

/* ── Input dell'artefatto ─────────────────────────────────────────────── */

const MODIFIER = /^(CommandOrControl|CmdOrCtrl|Command|Cmd|Control|Ctrl|Alt|Option|Shift|Super|Meta)$/i;

/** Almeno due modificatori e un tasto: un'app non deve rubare Ctrl+C a tutto il computer. */
export function isShortcutAllowed(accelerator: unknown): accelerator is string {
  if (typeof accelerator !== "string" || accelerator.length > 60) return false;
  const parts = accelerator.split("+");
  const key = parts.pop() ?? "";
  return new Set(parts.map((p) => p.toLowerCase())).size >= 2 && parts.every((p) => MODIFIER.test(p)) && /^([A-Z0-9]|F\d{1,2})$/i.test(key);
}

export type AgentMessage = { role: "user" | "assistant"; content: string };
const MAX_AGENT_CHARS = 200_000;

/**
 * Messaggi per l'agente da `agents.run(slug, payload)`. Passa SOLO questo:
 * token di approvazione, cartelle locali e altri campi della run li decide il main.
 */
export function agentMessages(payload: unknown): AgentMessage[] | null {
  const raw = typeof payload === "string" ? [{ role: "user", content: payload }] : (payload as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 50) return null;
  const messages: AgentMessage[] = [];
  let size = 0;
  for (const m of raw as Array<Partial<AgentMessage> | null>) {
    if ((m?.role !== "user" && m?.role !== "assistant") || typeof m.content !== "string" || !m.content.trim()) return null;
    size += m.content.length;
    messages.push({ role: m.role, content: m.content });
  }
  return size <= MAX_AGENT_CHARS && messages.at(-1)?.role === "user" ? messages : null;
}

/* ── Testo della finestra dei permessi ────────────────────────────────── */

export function permissionLines(tier: PermissionTier, it: boolean): string[] {
  const lines = it
    ? [
        "Salvare i propri dati su questo computer (max 100 MB)",
        "Usare i tuoi agenti AgentCloud e gli account collegati (Shopify, Gmail, Sheets…), consumando i tuoi crediti",
      ]
    : [
        "Store its own data on this computer (max 100 MB)",
        "Use your AgentCloud agents and connected accounts (Shopify, Gmail, Sheets…), spending your credits",
      ];
  if (allows(tier, "app")) {
    lines.push(
      it
        ? "Inviare notifiche, usare scorciatoie globali, stare sempre in primo piano e restare attiva nella barra di sistema"
        : "Send notifications, use global shortcuts, stay on top and keep running in the system tray",
    );
  }
  if (allows(tier, "full")) {
    lines.push(
      it
        ? "ACCESSO AL COMPUTER: leggere e scrivere in una cartella che scegli tu ed eseguire comandi, che confermi tu. Ogni azione finisce nel registro attività"
        : "COMPUTER ACCESS: read and write in a folder you choose and run commands, which you confirm. Every action goes to the activity log",
    );
  }
  return lines;
}
