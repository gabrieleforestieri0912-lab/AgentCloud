import { posix } from "node:path";

/** Cartella di lavoro della sandbox: comandi, file e git vivono qui. */
export const WORKSPACE_DIR = "/vercel/sandbox/workspace";

export class SandboxPathError extends Error {
  constructor(input: string) {
    super(`Path "${input.replace(/\0/g, "")}" is outside the workspace (${WORKSPACE_DIR}).`);
    this.name = "SandboxPathError";
  }
}

/**
 * Percorso assoluto dentro il workspace, o errore se ne esce (`..`,
 * percorsi assoluti altrove, byte NUL).
 */
export function resolveWorkspacePath(input: string): string {
  if (input.includes("\0")) throw new SandboxPathError(input);
  const trimmed = input.trim();
  const joined = trimmed.startsWith("/") ? trimmed : posix.join(WORKSPACE_DIR, trimmed || ".");
  const normalized = posix.normalize(joined).replace(/\/+$/, "") || "/";
  if (normalized === WORKSPACE_DIR || normalized.startsWith(`${WORKSPACE_DIR}/`)) return normalized;
  throw new SandboxPathError(input);
}

/** Percorso relativo al workspace, per mostrarlo e passarlo a git. */
export function workspaceRelative(absolute: string): string {
  return absolute === WORKSPACE_DIR ? "." : absolute.slice(WORKSPACE_DIR.length + 1);
}
