export const THEME_STORAGE_KEY = "agentcloud_theme";

/** Aree dell'app dove vale il tema scelto dall'utente; il resto del sito è sempre chiaro. */
const APP_PATH = /^\/(chat|dashboard|settings|account|admin|onboarding)(\/|$)/;

export function isAppPath(pathname: string): boolean {
  return APP_PATH.test(pathname);
}

/** Colore della barra del browser per tema (stesso valore di --surface). */
export const THEME_COLOR = { dark: "#06070b", light: "#eef0f5" } as const;

export function themeInitScript(): string {
  return `(() => {
  try {
    const t = localStorage.getItem('${THEME_STORAGE_KEY}') || 'light';
    const sys = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    const app = ${APP_PATH}.test(window.location.pathname);
    const r = !app ? 'light' : (t === 'system' ? sys : (t === 'dark' ? 'dark' : 'light'));
    document.documentElement.classList.remove('light','dark');
    document.documentElement.classList.add(r);
    document.documentElement.setAttribute('data-theme', r);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', r === 'light' ? '${THEME_COLOR.light}' : '${THEME_COLOR.dark}');
  } catch {}
})();`;
}
