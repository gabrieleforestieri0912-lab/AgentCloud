/**
 * Modifiche della sandbox lette da git rispetto al commit di partenza (tag
 * `agentcloud-base`): `git diff --numstat` (righe aggiunte/tolte) più
 * `git diff --name-status` (stato di ogni file). I file nuovi sono già
 * visibili perché prima si esegue `git add -N .`.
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
  switch (code[0]) {
    case "A":
      return "added";
    case "D":
      return "deleted";
    case "R":
      return "renamed";
    default:
      return "modified";
  }
}

export function parseGitChanges(numstat: string, nameStatus: string): SandboxChange[] {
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
  for (const line of nameStatus.split("\n")) {
    const parts = line.split("\t");
    if (parts.length < 2 || !parts[0]) continue;
    const status = statusFrom(parts[0]);
    const path = (status === "renamed" ? parts[2] : parts[1]) ?? parts[1];
    const count = counts.get(path);
    changes.push({ path, status, added: count?.added ?? null, removed: count?.removed ?? null, binary: count?.binary ?? false });
  }
  return changes.sort((a, b) => a.path.localeCompare(b.path));
}
