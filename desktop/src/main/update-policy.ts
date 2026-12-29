/**
 * Quale file scaricare per aggiornare il programma. Puro: niente Electron,
 * così lo provano i test del sito (src/lib/desktop-update.test.ts).
 */

export type ReleaseAsset = { name?: string; browser_download_url?: string; digest?: string | null; size?: number };
export type GitHubRelease = { tag_name?: string; draft?: boolean; prerelease?: boolean; assets?: ReleaseAsset[] };
export type UpdateFile = { version: string; name: string; url: string; sha256: string; size: number };

const VERSION = /^(\d+)\.(\d+)\.(\d+)$/;

export function isNewer(candidate: string, current: string): boolean {
  const a = VERSION.exec(candidate);
  const b = VERSION.exec(current);
  if (!a || !b) return false;
  for (let i = 1; i <= 3; i++) {
    if (Number(a[i]) !== Number(b[i])) return Number(a[i]) > Number(b[i]);
  }
  return false;
}

/**
 * Il file della release più recente, se è più nuova di `current`. Si accettano
 * solo file di questo repository e con l'impronta SHA-256: senza, niente
 * installazione.
 */
export function pickUpdate(
  releases: GitHubRelease[],
  current: string,
  kind: "win" | "appimage",
  repo: string,
): UpdateFile | null {
  let best: UpdateFile | null = null;
  for (const r of releases) {
    if (r.draft || r.prerelease || !r.tag_name?.startsWith("desktop-v")) continue;
    const version = r.tag_name.slice("desktop-v".length);
    if (!isNewer(version, best?.version ?? current)) continue;
    const name = `AgentCloud-${version}-${kind === "win" ? "win-x64.exe" : "linux-x86_64.AppImage"}`;
    const asset = r.assets?.find((a) => a.name === name);
    const url = `https://github.com/${repo}/releases/download/${r.tag_name}/${name}`;
    const sha256 = /^sha256:([0-9a-f]{64})$/.exec(asset?.digest ?? "")?.[1];
    if (!asset || !sha256 || asset.browser_download_url !== url) continue;
    best = { version, name, url, sha256, size: asset.size ?? 0 };
  }
  return best;
}
