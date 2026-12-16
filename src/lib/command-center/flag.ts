/** Anteprima del Command Center: cookie impostato da /preview/command-center, tolto da /preview/off. */
export const PREVIEW_COOKIE = "agentcloud_preview";
export const PREVIEW_VALUE = "command-center";

/** Lato client: il cookie non è httpOnly apposta, così la home statica sceglie la hero nel browser. */
export function hasPreviewCookie(cookie: string): boolean {
  return cookie.split(/;\s*/).includes(`${PREVIEW_COOKIE}=${PREVIEW_VALUE}`);
}
