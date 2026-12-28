import { URL_LOCALES } from "./i18n/locale-paths";

export const THEME_STORAGE_KEY = "agentcloud_theme";

/**
 * La landing è SEMPRE chiara, qualunque tema abbia scelto l'utente: decisione
 * di prodotto, da non togliere. Le altre pagine seguono la scelta salvata; senza
 * una scelta sono chiare.
 */
const LANDING_PATH = new RegExp(`^/(?:${URL_LOCALES.join("|")})?/?$`);

export function isLandingPath(pathname: string): boolean {
  return LANDING_PATH.test(pathname);
}

/** Colore della barra del browser per tema (stesso valore di --surface). */
export const THEME_COLOR = { dark: "#06070b", light: "#eef0f5" } as const;

export function themeInitScript(): string {
  return `(() => {
  try {
    const t = localStorage.getItem('${THEME_STORAGE_KEY}') || 'light';
    const sys = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    const r = ${LANDING_PATH}.test(window.location.pathname) ? 'light' : t === 'system' ? sys : (t === 'dark' ? 'dark' : 'light');
    document.documentElement.classList.remove('light','dark');
    document.documentElement.classList.add(r);
    document.documentElement.setAttribute('data-theme', r);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', r === 'light' ? '${THEME_COLOR.light}' : '${THEME_COLOR.dark}');
  } catch {}
})();`;
}
