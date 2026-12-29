/**
 * Ultima release pubblicata dell'app desktop (GitHub Releases del repo).
 *
 * La pubblica il workflow `.github/workflows/desktop-release.yml` con un tag
 * `desktop-v<versione>` e file dal nome fisso
 * `AgentCloud-<versione>-<os>-<arch>.<ext>` (vedi desktop/package.json).
 * La pagina /desktop mostra i pulsanti di download solo quando esiste una
 * release così: file con altri nomi (vecchie build manuali) sono ignorati.
 */

export type DesktopPlatform = "mac" | "win" | "linux";

export type DesktopAsset = {
  platform: DesktopPlatform;
  arch: string;
  /** Formato: dmg, exe, AppImage, deb. */
  kind: string;
  url: string;
  size: number;
};

export type DesktopRelease = {
  version: string;
  pageUrl: string;
  publishedAt: string | null;
  assets: DesktopAsset[];
  /** Sistemi firmati, dalla riga `signed:` delle note (vedi desktop-release.yml). */
  signed: DesktopPlatform[];
};

/** Puro: la riga `signed: mac,win` (o `none`) delle note della release. */
export function parseSignedPlatforms(body: string | null | undefined): DesktopPlatform[] {
  const m = /^signed:\s*(.+)$/m.exec(body ?? "");
  if (!m) return [];
  return m[1]
    .split(",")
    .map((s) => s.trim())
    .filter((s): s is DesktopPlatform => s === "mac" || s === "win" || s === "linux");
}

/**
 * Puro: `candidate` è una versione più alta di `current`. Stessa regola di
 * `isNewer` nel programma (desktop/src/main/update-policy.ts), che è un
 * pacchetto a parte e non si può importare dal sito.
 */
export function isNewerVersion(candidate: string, current: string): boolean {
  const parse = (v: string) => /^(\d+)\.(\d+)\.(\d+)$/.exec(v)?.slice(1).map(Number);
  const a = parse(candidate);
  const b = parse(current);
  if (!a || !b) return false;
  const i = a.findIndex((n, k) => n !== b[k]);
  return i !== -1 && a[i] > b[i];
}

const REPO = process.env.DESKTOP_RELEASES_REPO || "gabvertex/AgentCloud";
// Su Linux electron-builder scrive l'architettura alla maniera del formato:
// `x86_64` per AppImage, `amd64` per deb (e `aarch64` / `arm64` su ARM).
const ASSET = /^AgentCloud-(\d+\.\d+\.\d+(?:-[\w.]+)?)-(mac|win|linux)-(arm64|x64|ia32|universal|x86_64|amd64|aarch64)\.(dmg|exe|AppImage|deb)$/;
const KIND_ORDER = ["dmg", "exe", "AppImage", "deb"];

type GitHubRelease = {
  tag_name?: string;
  draft?: boolean;
  prerelease?: boolean;
  html_url?: string;
  published_at?: string | null;
  body?: string | null;
  assets?: { name?: string; browser_download_url?: string; size?: number }[];
};

/** Puro: la release valida più recente tra quelle restituite da GitHub. */
export function pickDesktopRelease(releases: GitHubRelease[]): DesktopRelease | null {
  for (const r of releases) {
    if (r.draft || r.prerelease || !r.tag_name?.startsWith("desktop-v")) continue;
    const version = r.tag_name.slice("desktop-v".length);
    const signed = parseSignedPlatforms(r.body);
    const assets: DesktopAsset[] = [];
    for (const a of r.assets ?? []) {
      const m = a.name ? ASSET.exec(a.name) : null;
      if (!m || m[1] !== version || !a.browser_download_url) continue;
      const platform = m[2] as DesktopPlatform;
      // Senza firma Windows e macOS avvisano che l'app potrebbe essere pericolosa: non si offre.
      if (platform !== "linux" && !signed.includes(platform)) continue;
      assets.push({
        platform,
        arch: m[3],
        kind: m[4],
        url: a.browser_download_url,
        size: a.size ?? 0,
      });
    }
    if (assets.length === 0) continue;
    assets.sort(
      (x, y) =>
        ["mac", "win", "linux"].indexOf(x.platform) - ["mac", "win", "linux"].indexOf(y.platform) ||
        KIND_ORDER.indexOf(x.kind) - KIND_ORDER.indexOf(y.kind) ||
        (x.arch === "arm64" ? -1 : y.arch === "arm64" ? 1 : 0),
    );
    return {
      version,
      pageUrl: r.html_url ?? "",
      publishedAt: r.published_at ?? null,
      assets,
      signed,
    };
  }
  return null;
}

/**
 * La release da mostrare, letta da GitHub e tenuta in cache 10 minuti.
 * Null se non c'è (o se GitHub non risponde): la pagina resta "in arrivo".
 */
export async function getDesktopRelease(): Promise<DesktopRelease | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=20`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "agentcloud-site" },
      next: { revalidate: 600 },
    });
    if (!res.ok) return null;
    return pickDesktopRelease((await res.json()) as GitHubRelease[]);
  } catch {
    return null;
  }
}
