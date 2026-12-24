/**
 * Chi può usare la sandbox: regole pure, senza I/O (le legge sia la chat sia
 * gli endpoint `/api/sandbox/*`).
 */

export type SandboxDenyReason = "disabled" | "anonymous" | "ghost" | "demo" | "plan";

export type SandboxAccessInput = {
  enabled: boolean;
  userId: string | null;
  ephemeral: boolean;
  demo: boolean;
  isAdmin: boolean;
  activeSubscription: boolean;
};

export type SandboxAccess = { allowed: true } | { allowed: false; reason: SandboxDenyReason };

/** Interruttore generale: senza `AGENT_SANDBOX=on` la funzione non esiste. */
export function sandboxEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.AGENT_SANDBOX === "on";
}

export function sandboxAccess(i: SandboxAccessInput): SandboxAccess {
  if (!i.enabled) return { allowed: false, reason: "disabled" };
  if (!i.userId || i.userId === "anonymous") return { allowed: false, reason: "anonymous" };
  if (i.ephemeral) return { allowed: false, reason: "ghost" };
  if (i.demo) return { allowed: false, reason: "demo" };
  if (!i.isAdmin && !i.activeSubscription) return { allowed: false, reason: "plan" };
  return { allowed: true };
}

/**
 * Abbonamento attivo: stato "active" e periodo non scaduto. Gli stati
 * `past_due`, `incomplete` e simili non danno accesso (la prova gratuita non
 * ha righe `user_agents`: la valuta subscription.ts).
 */
export function isActiveSubscriptionRow(
  row: { status: string; current_period_end: string | null },
  now: Date = new Date(),
): boolean {
  if (row.status !== "active") return false;
  if (!row.current_period_end) return true;
  const end = Date.parse(row.current_period_end);
  return Number.isNaN(end) || end > now.getTime();
}
