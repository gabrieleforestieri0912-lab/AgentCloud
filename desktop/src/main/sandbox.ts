import { execFile } from "node:child_process";
import { promises as fs } from "node:fs";
import { join } from "node:path";

/**
 * Sandbox su git worktree: l'agente lavora in una copia separata del
 * repository (stesso commit, cartella diversa), così le sue modifiche non
 * toccano la cartella dell'utente finché lui non le applica.
 *
 * shortcut: la copia parte dall'ultimo commit (HEAD), non dalle modifiche
 * non committate della cartella; una sandbox con Docker non c'è ancora.
 */

function git(cwd: string, args: string[], input?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = execFile("git", args, { cwd, timeout: 60_000, maxBuffer: 50 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error) reject(new Error((stderr || error.message).trim().slice(0, 500)));
      else resolve(stdout);
    });
    if (input !== undefined) child.stdin?.end(input);
  });
}

export async function isGitRepo(root: string): Promise<boolean> {
  return git(root, ["rev-parse", "--is-inside-work-tree"]).then((o) => o.trim() === "true", () => false);
}

async function exists(path: string): Promise<boolean> {
  return fs.stat(path).then((s) => s.isDirectory(), () => false);
}

/** Crea (se manca) la copia di lavoro dell'agente e ne restituisce il percorso. */
export async function ensureWorktree(root: string, worktree: string): Promise<string> {
  if (await exists(worktree)) return worktree;
  if (!(await isGitRepo(root))) throw new Error("Sandbox mode needs a git repository.");
  await fs.mkdir(join(worktree, ".."), { recursive: true });
  await git(root, ["worktree", "add", "--detach", worktree, "HEAD"]);
  return worktree;
}

/** File cambiati nella copia dell'agente (`git status --porcelain`). */
export async function worktreeChanges(worktree: string): Promise<string[]> {
  if (!(await exists(worktree))) return [];
  const out = await git(worktree, ["status", "--porcelain", "--untracked-files=all"]).catch(() => "");
  return out.split("\n").filter(Boolean).slice(0, 500);
}

/** Porta tutte le modifiche della copia nella cartella dell'utente, poi elimina la copia. */
export async function applyWorktree(root: string, worktree: string): Promise<number> {
  await git(worktree, ["add", "-A"]);
  const patch = await git(worktree, ["diff", "--cached", "--binary", "HEAD"]);
  if (!patch.trim()) return 0;
  await git(root, ["apply", "--3way", "--whitespace=nowarn", "-"], patch);
  const files = (await git(worktree, ["diff", "--cached", "--name-only", "HEAD"])).split("\n").filter(Boolean).length;
  await discardWorktree(root, worktree);
  return files;
}

export async function discardWorktree(root: string, worktree: string): Promise<void> {
  if (!(await exists(worktree))) return;
  await git(root, ["worktree", "remove", "--force", worktree]).catch(async () => {
    await fs.rm(worktree, { recursive: true, force: true });
    await git(root, ["worktree", "prune"]).catch(() => undefined);
  });
}
