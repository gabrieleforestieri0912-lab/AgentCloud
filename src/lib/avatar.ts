/**
 * Avatar dell'account mostrato nell'interfaccia.
 *
 * Client-safe: nessuna dipendenza, solo stringhe.
 */

/** Host da cui il server accetta di scaricare la foto profilo (niente SSRF). */
const AVATAR_HOSTS = /(^|\.)(googleusercontent\.com|githubusercontent\.com|supabase\.co)$/i;

/**
 * URL remoto della foto alla misura richiesta, o null se l'host non è tra
 * quelli ammessi. Gli avatar Google (`...=s96-c`) servono l'immagine alla
 * dimensione del suffisso: chiedere `=s200-c` per un avatar da 28–36px
 * scarica ~4× i pixel necessari.
 */
export function avatarSourceUrl(url: string | null | undefined, size = 64): string | null {
  if (!url) return null;
  let host: string;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:") return null;
    host = parsed.hostname;
  } catch {
    return null;
  }
  if (!AVATAR_HOSTS.test(host)) return null;
  if (!host.endsWith("googleusercontent.com")) return url;
  // Varianti Google: `=s96-c`, `=s96`, `=w96-h96-c`.
  return url.replace(/=(s\d+|w\d+-h\d+)(-c)?$/, `=s${size}-c`);
}

/**
 * Indirizzo da usare nell'<img> per l'avatar dell'utente collegato: passa dal
 * nostro server (`/api/account/avatar`), che evita i 429 di Google sulle
 * immagini incorporate. `v` cambia quando cambia la foto, così la cache del
 * browser non mostra quella vecchia.
 */
export function avatarThumbnail(url: string | null | undefined, size = 64): string | null {
  if (!avatarSourceUrl(url, size)) return null;
  let hash = 0;
  for (const ch of url!) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return `/api/account/avatar?s=${size}&v=${(hash >>> 0).toString(36)}`;
}
