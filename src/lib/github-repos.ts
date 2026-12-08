/**
 * Repository GitHub collegati alla chat.
 *
 * Storage locale (stessa scelta dei progetti e delle conversazioni): niente
 * tabella nuova, niente costo. Il repository collegato viaggia nelle richieste
 * all'API e il server lo usa per i tool `github_repo_*`.
 *
 * Il token GitHub NON sta qui: resta nelle integrazioni del tenant (OAuth),
 * come per tutte le altre app collegate.
 */

export type GithubRepoLink = {
  owner: string;
  repo: string;
  /** Branch di lavoro predefinito (facoltativo: default branch del repository). */
  branch?: string;
  added_at: string;
};

const REPOS_KEY = "agentcloud_github_repos_v1";
const ACTIVE_KEY = "agentcloud_github_active_repo_v1";
const MAX_REPOS = 20;

function safeStorage(): Storage | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function cleanSegment(value: string): string {
  return value
    .trim()
    .replace(/\.git$/i, "")
    .replace(/[^A-Za-z0-9._-]/g, "")
    .slice(0, 100);
}

/**
 * Pulisce un nome di branch: niente spazi, niente caratteri che git rifiuta
 * nei ref (`~^:?*[\\`, `..`, slash iniziali/finali). Gli slash interni restano
 * (`feature/login` è un branch valido).
 */
export function cleanBranchName(value: string | undefined | null): string | undefined {
  const cleaned = String(value ?? "")
    .trim()
    .replace(/[\s~^:?*[\\\x00-\x1f\x7f]/g, "")
    .replace(/\.{2,}/g, ".")
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.lock$/i, "")
    .slice(0, 100);
  return cleaned || undefined;
}

export type ParsedGithubRepo = { owner: string; repo: string; branch?: string };

/**
 * Accetta `owner/repo`, un URL GitHub (`https://github.com/owner/repo`,
 * anche con `.git`) o la forma SSH `git@github.com:owner/repo.git`.
 *
 * Il branch si può indicare insieme al repository: `owner/repo#branch`,
 * `owner/repo@branch` o un URL `https://github.com/owner/repo/tree/branch`.
 * Restituisce null se non si riconosce un repository.
 */
export function parseGithubRepoInput(raw: string): ParsedGithubRepo | null {
  let value = String(raw ?? "").trim();
  if (!value) return null;

  // Branch dopo `#` (qualsiasi forma) o dopo `@` (solo forma breve: nella
  // forma SSH la `@` fa parte di `git@github.com`).
  let branch: string | undefined;
  const hash = value.indexOf("#");
  if (hash >= 0) {
    branch = cleanBranchName(value.slice(hash + 1));
    value = value.slice(0, hash).trim();
  }

  const withBranch = (owner: string, repo: string): ParsedGithubRepo | null =>
    owner && repo ? { owner, repo, ...(branch ? { branch } : {}) } : null;

  if (/^git@/i.test(value) || (value.includes("@") && value.includes(":"))) {
    // git@github.com:owner/repo.git
    const match = /:([^/]+)\/([^/]+)$/.exec(value);
    if (!match) return null;
    return withBranch(cleanSegment(match[1]), cleanSegment(match[2]));
  }

  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      if (!/github\.com$/i.test(url.hostname)) return null;
      const parts = url.pathname.split("/").filter(Boolean);
      if (parts.length < 2) return null;
      // https://github.com/owner/repo/tree/feature/login → branch "feature/login"
      if (!branch && parts[2] === "tree" && parts.length > 3) {
        branch = cleanBranchName(decodeURIComponent(parts.slice(3).join("/")));
      }
      return withBranch(cleanSegment(parts[0]), cleanSegment(parts[1]));
    } catch {
      return null;
    }
  }

  const at = value.indexOf("@");
  if (at >= 0) {
    branch = branch ?? cleanBranchName(value.slice(at + 1));
    value = value.slice(0, at);
  }
  const parts = value.split("/").filter(Boolean);
  if (parts.length < 2) return null;
  return withBranch(cleanSegment(parts[0]), cleanSegment(parts[1]));
}

export function readGithubRepos(): GithubRepoLink[] {
  const storage = safeStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(REPOS_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((r): r is GithubRepoLink => !!r && typeof r === "object")
      .map((r) => ({
        owner: cleanSegment(String((r as GithubRepoLink).owner ?? "")),
        repo: cleanSegment(String((r as GithubRepoLink).repo ?? "")),
        branch:
          typeof (r as GithubRepoLink).branch === "string"
            ? cleanBranchName((r as GithubRepoLink).branch)
            : undefined,
        added_at:
          typeof (r as GithubRepoLink).added_at === "string"
            ? (r as GithubRepoLink).added_at
            : new Date().toISOString(),
      }))
      .filter((r) => r.owner && r.repo)
      .slice(0, MAX_REPOS);
  } catch {
    return [];
  }
}

export function saveGithubRepos(repos: GithubRepoLink[]): void {
  const storage = safeStorage();
  if (!storage) return;
  try {
    storage.setItem(REPOS_KEY, JSON.stringify(repos.slice(0, MAX_REPOS)));
  } catch {
    // Storage pieno o non disponibile: i repository restano in memoria.
  }
}

/** Aggiunge (o aggiorna) un repository collegato e lo rende quello attivo. */
export function addGithubRepo(
  owner: string,
  repo: string,
  branch?: string,
): GithubRepoLink | null {
  const cleanOwner = cleanSegment(owner);
  const cleanRepo = cleanSegment(repo);
  if (!cleanOwner || !cleanRepo) return null;
  const link: GithubRepoLink = {
    owner: cleanOwner,
    repo: cleanRepo,
    branch: cleanBranchName(branch),
    added_at: new Date().toISOString(),
  };
  const existing = readGithubRepos().filter(
    (r) => !(r.owner.toLowerCase() === cleanOwner.toLowerCase() && r.repo.toLowerCase() === cleanRepo.toLowerCase()),
  );
  saveGithubRepos([link, ...existing]);
  setActiveGithubRepo(link);
  return link;
}

export function removeGithubRepo(owner: string, repo: string): void {
  const next = readGithubRepos().filter(
    (r) => !(r.owner.toLowerCase() === owner.toLowerCase() && r.repo.toLowerCase() === repo.toLowerCase()),
  );
  saveGithubRepos(next);
  const active = readActiveGithubRepo();
  if (
    active &&
    active.owner.toLowerCase() === owner.toLowerCase() &&
    active.repo.toLowerCase() === repo.toLowerCase()
  ) {
    clearActiveGithubRepo();
  }
}

/** Repository attualmente collegato alla chat (null se nessuno). */
export function readActiveGithubRepo(): GithubRepoLink | null {
  const storage = safeStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(ACTIVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GithubRepoLink> | null;
    if (!parsed || typeof parsed.owner !== "string" || typeof parsed.repo !== "string") {
      return null;
    }
    const owner = cleanSegment(parsed.owner);
    const repo = cleanSegment(parsed.repo);
    if (!owner || !repo) return null;
    return {
      owner,
      repo,
      branch: typeof parsed.branch === "string" ? cleanBranchName(parsed.branch) : undefined,
      added_at: parsed.added_at ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function setActiveGithubRepo(repo: GithubRepoLink | null): void {
  const storage = safeStorage();
  if (!storage) return;
  try {
    if (!repo) storage.removeItem(ACTIVE_KEY);
    else storage.setItem(ACTIVE_KEY, JSON.stringify(repo));
  } catch {
    // ignora: la preferenza resta in memoria
  }
}

export function clearActiveGithubRepo(): void {
  setActiveGithubRepo(null);
}
