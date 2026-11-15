export const THEME_STORAGE_KEY = "agentcloud_theme";

export function themeInitScript(): string {
  return `(() => {
  try {
    const t = localStorage.getItem('${THEME_STORAGE_KEY}') || 'light';
    const sys = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    const isLanding = window.location.pathname === '/';
    const r = isLanding ? 'light' : (t === 'system' ? sys : (t === 'light' || t === 'dark' ? t : 'light'));
    document.documentElement.classList.remove('light','dark');
    document.documentElement.classList.add(r);
    document.documentElement.setAttribute('data-theme', r);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', r === 'light' ? '#eef0f5' : '#000000');
  } catch {}
})();`;
}
