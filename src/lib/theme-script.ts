import { URL_LOCALES } from "./i18n/locale-paths";

export const THEME_STORAGE_KEY = "agentcloud_theme";

export type Theme = "light" | "dark" | "system";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark" || value === "system";
}

/**
 * La landing e le pagine di accesso sono SEMPRE chiare, qualunque tema abbia
 * scelto l'utente: decisione di prodotto, da non togliere. Le altre pagine
 * seguono la scelta salvata nell'account; da disconnessi sono chiare.
 */
const ALWAYS_LIGHT_PATH = new RegExp(`^/(?:${URL_LOCALES.join("|")}|login|signup|reset|reset-password)?/?$`);

export function isAlwaysLightPath(pathname: string): boolean {
  return ALWAYS_LIGHT_PATH.test(pathname);
}

/** Colore della barra del browser per tema (stesso valore di --surface). */
export const THEME_COLOR = { dark: "#06070b", light: "#eef0f5" } as const;

export function themeInitScript(): string {
  return `(() => {
  try {
    const t = localStorage.getItem('${THEME_STORAGE_KEY}') || 'light';
    const sys = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    const r = ${ALWAYS_LIGHT_PATH}.test(window.location.pathname) ? 'light' : t === 'system' ? sys : (t === 'dark' ? 'dark' : 'light');
    document.documentElement.classList.remove('light','dark');
    document.documentElement.classList.add(r);
    document.documentElement.setAttribute('data-theme', r);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', r === 'light' ? '${THEME_COLOR.light}' : '${THEME_COLOR.dark}');
  } catch {}
})();`;
}
