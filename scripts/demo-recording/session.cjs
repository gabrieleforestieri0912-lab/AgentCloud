// Fake Supabase session cookie + chrome that must not appear in recordings.
const { SESSION } = require("./fixtures.cjs");
const HIDE_CSS = `
  nextjs-portal, [data-nextjs-toast], [aria-labelledby="cookie-consent-title"] { display: none !important; }
  [data-next-badge-root], #__next-build-watcher { display: none !important; }
`;
module.exports = async function login(ctx, locale = "it") {
  const value = "base64-" + Buffer.from(JSON.stringify(SESSION)).toString("base64url");
  await ctx.addCookies([
    { name: "sb-localhost-auth-token", value, domain: "localhost", path: "/" },
    { name: "agentcloud_locale", value: locale, domain: "localhost", path: "/" },
  ]);
  // Il sito è scuro: anche l'app nelle registrazioni. Popup notifiche già visto, non copre la chat.
  await ctx.addInitScript(() => { try { localStorage.setItem("agentcloud_theme", "dark"); localStorage.setItem("agentcloud_notif_prompt_seen", "1"); } catch {} });
  await ctx.addInitScript((css) => {
    const add = () => { const s = document.createElement("style"); s.textContent = css; document.documentElement.appendChild(s); };
    if (document.documentElement) add(); else document.addEventListener("DOMContentLoaded", add);
  }, HIDE_CSS);
};
