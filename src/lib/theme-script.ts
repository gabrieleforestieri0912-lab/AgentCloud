export const THEME_STORAGE_KEY = "agentcloud_theme";

/**
 * Il tema scelto dall'utente vale su tutto il sito, pagine pubbliche comprese:
 * chi sceglie lo scuro lo ritrova ovunque. Senza una scelta salvata il sito è chiaro.
 */

/** Colore della barra del browser per tema (stesso valore di --surface). */
export const THEME_COLOR = { dark: "#06070b", light: "#eef0f5" } as const;

export function themeInitScript(): string {
  return `(() => {
  try {
    const t = localStorage.getItem('${THEME_STORAGE_KEY}') || 'light';
    const sys = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    const r = t === 'system' ? sys : (t === 'dark' ? 'dark' : 'light');
    document.documentElement.classList.remove('light','dark');
    document.documentElement.classList.add(r);
    document.documentElement.setAttribute('data-theme', r);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', r === 'light' ? '${THEME_COLOR.light}' : '${THEME_COLOR.dark}');
  } catch {}
})();`;
}
