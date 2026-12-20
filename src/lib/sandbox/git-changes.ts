/**
 * Modifiche della sandbox lette da git: `git diff --numstat HEAD` (righe
 * aggiunte/tolte) più `git status --porcelain` (stato di ogni file).
 */

export type SandboxChangeStatus = "added" | "modified" | "deleted" | "renamed" | "untracked";

export type SandboxChange = {
  path: string;
  status: SandboxChangeStatus;
  added: number | null;
  removed: number | null;
  binary: boolean;
};

/** "old => new" e "dir/{a => b}/f" di numstat → percorso nuovo. */
function renamedTarget(path: string): string {
  const braces = path.match(/^(.*)\{(.*) => (.*)\}(.*)$/);
  if (braces) return `${braces[1]}${braces[3]}${braces[4]}`.replace(/\/\//g, "/");
  const arrow = path.indexOf(" => ");
  return arrow >= 0 ? path.slice(arrow + 4) : path;
}

function statusFrom(code: string): SandboxChangeStatus {
  if (code === "??") return "untracked";
  if (code.includes("R")) return "renamed";
  if (code.includes("D")) return "deleted";
  if (code.includes("A")) return "added";
  return "modified";
}

export function parseGitChanges(numstat: string, porcelain: string): SandboxChange[] {
  const counts = new Map<string, { added: number | null; removed: number | null; binary: boolean }>();
  for (const line of numstat.split("\n")) {
    const parts = line.split("\t");
    if (parts.length < 3) continue;
    const [a, r] = parts;
    const binary = a === "-" && r === "-";
    counts.set(renamedTarget(parts.slice(2).join("\t")), {
      added: binary ? null : Number(a),
      removed: binary ? null : Number(r),
      binary,
    });
  }

  const changes: SandboxChange[] = [];
  for (const line of porcelain.split("\n")) {
    if (line.length < 4) continue;
    const code = line.slice(0, 2);
    let path = line.slice(3);
    const arrow = path.indexOf(" -> ");
    if (arrow >= 0) path = path.slice(arrow + 4);
    path = path.replace(/^"(.*)"$/, "$1");
    const status = statusFrom(code);
    const count = counts.get(path);
    changes.push({
      path,
      status,
      added: status === "deleted" && !count ? null : (count?.added ?? (status === "untracked" ? 0 : null)),
      removed: status === "deleted" && !count ? null : (count?.removed ?? (status === "untracked" ? 0 : null)),
      binary: count?.binary ?? false,
    });
  }
  return changes.sort((a, b) => a.path.localeCompare(b.path));
}
