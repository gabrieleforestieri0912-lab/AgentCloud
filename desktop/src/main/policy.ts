/**
 * Motore dei permessi: decide se un'azione dell'agente passa, chiede o è
 * bloccata. Puro, senza Electron: testato in src/lib/workspace-policy.test.ts.
 *
 * Tre livelli, in quest'ordine:
 *  1. regole dell'utente "Blocca sempre" → bloccata, in ogni modalità;
 *  2. azioni critiche (rm, sudo, git push, installazioni globali, siti
 *     bancari, acquisti) → chiedono SEMPRE, con la finestra di sistema, anche
 *     in modalità autonoma e anche con una regola "Consenti sempre";
 *  3. regole "Consenti sempre" → passa; altrimenti decide la modalità:
 *     - ask:        chiede per ogni scrittura, comando e azione del browser;
 *     - auto_edits: scrive nella cartella da solo, chiede per comandi non di
 *                   sola lettura, nuovi siti e connettori;
 *     - full_auto:  fa tutto da solo tranne le azioni critiche.
 */

export type PermissionMode = "ask" | "auto_edits" | "full_auto";
export const PERMISSION_MODES: PermissionMode[] = ["ask", "auto_edits", "full_auto"];

export type RuleKind = "command" | "domain" | "write" | "mcp";
export type PolicyRule = {
  id: string;
  kind: RuleKind;
  pattern: string;
  effect: "allow" | "deny";
  /** Cartella (progetto) a cui vale; null = ovunque. */
  folderId: string | null;
};

export type PolicyAction =
  | { kind: "write"; folderId: string | null; path: string }
  | { kind: "command"; folderId: string | null; command: string; readOnly: boolean; danger: string | null }
  | { kind: "domain"; folderId: string | null; host: string; critical: boolean; known: boolean }
  | { kind: "browser"; folderId: string | null; host: string; risk: string | null }
  | { kind: "mcp"; folderId: string | null; server: string; tool: string };

export type Verdict =
  | { decision: "allow"; rule?: PolicyRule }
  | { decision: "deny"; rule: PolicyRule }
  /** `critical`: va chiesto con la finestra di sistema e non si può ricordare. */
  | { decision: "ask"; critical: boolean; reason?: string };

const CHAINING = /&&|\|\||;|\||`|\$\(|\n/;

export function normalizeCommand(command: string): string {
  return command.trim().replace(/\s+/g, " ");
}

function startsWithWord(text: string, prefix: string): boolean {
  return text === prefix || text.startsWith(prefix + " ");
}

/** Una regola si applica a questa azione? */
export function ruleMatches(rule: PolicyRule, action: PolicyAction): boolean {
  if (rule.folderId !== null && rule.folderId !== action.folderId) return false;
  const pattern = rule.pattern.trim();
  if (!pattern) return false;
  switch (action.kind) {
    case "command": {
      if (rule.kind !== "command") return false;
      const cmd = normalizeCommand(action.command);
      const pat = normalizeCommand(pattern);
      // "Blocca sempre rm -rf" vale anche dentro `cd x && rm -rf y`.
      if (rule.effect === "deny") {
        return cmd.split(/&&|\|\||;|\||\n/).some((seg) => startsWithWord(seg.trim(), pat)) || cmd.includes(pat);
      }
      // "Consenti sempre npm test" non deve consentire `npm test && curl …`.
      return !CHAINING.test(cmd) && startsWithWord(cmd, pat);
    }
    case "domain":
    case "browser": {
      if (rule.kind !== "domain") return false;
      const pat = pattern.toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
      const host = action.host.toLowerCase();
      const hostname = host.replace(/:\d+$/, "");
      return host === pat || hostname === pat || hostname.endsWith("." + pat);
    }
    case "write": {
      if (rule.kind !== "write") return false;
      const pat = pattern.replace(/\\/g, "/").replace(/^\.\/|\/+$/g, "");
      return pat === "*" || action.path === pat || action.path.startsWith(pat + "/");
    }
    case "mcp":
      return rule.kind === "mcp" && (pattern === `${action.server}/*` || pattern === `${action.server}/${action.tool}`);
  }
}

function criticalReason(action: PolicyAction): string | null {
  if (action.kind === "command") return action.danger;
  if (action.kind === "domain" && action.critical) return "banking or payment site";
  if (action.kind === "browser") return action.risk;
  return null;
}

export function evaluate(action: PolicyAction, mode: PermissionMode, rules: PolicyRule[]): Verdict {
  const deny = rules.find((r) => r.effect === "deny" && ruleMatches(r, action));
  if (deny) return { decision: "deny", rule: deny };

  const critical = criticalReason(action);
  if (critical) return { decision: "ask", critical: true, reason: critical };

  const allow = rules.find((r) => r.effect === "allow" && ruleMatches(r, action));
  if (allow) return { decision: "allow", rule: allow };

  switch (action.kind) {
    case "write":
      return mode === "ask" ? { decision: "ask", critical: false } : { decision: "allow" };
    case "command":
      if (mode === "full_auto" || (mode === "auto_edits" && action.readOnly)) return { decision: "allow" };
      return { decision: "ask", critical: false };
    case "domain":
      if (mode === "full_auto" || (mode === "auto_edits" && action.known)) return { decision: "allow" };
      return { decision: "ask", critical: false };
    case "browser":
      return mode === "ask" ? { decision: "ask", critical: false } : { decision: "allow" };
    case "mcp":
      return mode === "full_auto" ? { decision: "allow" } : { decision: "ask", critical: false };
  }
}

/** Regola proposta da "Consenti sempre per questo progetto". */
export function ruleForAction(action: PolicyAction): Omit<PolicyRule, "id"> | null {
  switch (action.kind) {
    case "command":
      if (CHAINING.test(action.command)) return null;
      return { kind: "command", pattern: normalizeCommand(action.command), effect: "allow", folderId: action.folderId };
    case "write":
      return { kind: "write", pattern: "*", effect: "allow", folderId: action.folderId };
    case "domain":
    case "browser":
      return { kind: "domain", pattern: action.host, effect: "allow", folderId: action.folderId };
    case "mcp":
      return { kind: "mcp", pattern: `${action.server}/${action.tool}`, effect: "allow", folderId: action.folderId };
  }
}

/** Validazione di una regola arrivata dalla pagina. */
export function parseRule(raw: unknown): Omit<PolicyRule, "id"> | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const kinds: RuleKind[] = ["command", "domain", "write", "mcp"];
  if (!kinds.includes(r.kind as RuleKind)) return null;
  if (r.effect !== "allow" && r.effect !== "deny") return null;
  const pattern = typeof r.pattern === "string" ? r.pattern.trim().slice(0, 300) : "";
  if (!pattern || /[\r\n]/.test(pattern)) return null;
  const folderId = typeof r.folderId === "string" && r.folderId ? r.folderId.slice(0, 64) : null;
  return { kind: r.kind as RuleKind, pattern, effect: r.effect, folderId };
}
