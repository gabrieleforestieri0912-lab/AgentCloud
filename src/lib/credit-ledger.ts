export type LedgerEntry = {
  id: string;
  projectId: string;
  agentSlug?: string;
  delta: number;
  reason: string;
  balanceAfter: number;
  createdAt: string;
};

const KEY = "agentcloud_credit_ledger_v1";

function readAll(): LedgerEntry[] {
  try {
    if (typeof window === "undefined" || !window.localStorage) return [];
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function writeAll(entries: LedgerEntry[]) {
  try {
    if (typeof window === "undefined" || !window.localStorage) return;
    window.localStorage.setItem(KEY, JSON.stringify(entries));
  } catch {}
}

export function getBalance(projectId: string): number {
  const entries = readAll().filter((e) => e.projectId === projectId);
  if (!entries.length) return 500;
  return entries[entries.length - 1].balanceAfter;
}

export function addEntry(projectId: string, delta: number, reason: string, agentSlug?: string): LedgerEntry {
  const balance = getBalance(projectId) + delta;
  const entry: LedgerEntry = {
    id: (typeof crypto !== "undefined" && crypto.randomUUID) ? crypto.randomUUID() : Math.random().toString(36).slice(2),
    projectId,
    agentSlug,
    delta,
    reason,
    balanceAfter: balance,
    createdAt: new Date().toISOString(),
  };
  writeAll([...readAll(), entry]);
  return entry;
}

export function listEntries(projectId: string): LedgerEntry[] {
  return readAll().filter((e) => e.projectId === projectId);
}