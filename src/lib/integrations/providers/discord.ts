import type { IntegrationProvider } from "../types";

export const discordProvider: IntegrationProvider = {
  provider: "discord",
  getAuthUrl({ state, redirectUri }) {
    const clientId = process.env.DISCORD_CLIENT_ID || "";
    if (!clientId) throw new Error("Discord non configurato");
    const params = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, response_type: "code", scope: "bot messages.read", state });
    return `https://discord.com/api/oauth2/authorize?${params.toString()}`;
  },
  async exchangeCode({ code, redirectUri }) {
    const clientId = process.env.DISCORD_CLIENT_ID || "";
    const clientSecret = process.env.DISCORD_CLIENT_SECRET || "";
    const res = await fetch("https://discord.com/api/oauth2/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, grant_type: "authorization_code", code, redirect_uri: redirectUri }).toString() });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error("Discord token exchange failed");
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("Discord: no access_token");
    return { accessToken, refreshToken: (json.refresh_token as string) ?? null, expiresAt: null, scope: "bot", externalAccountId: null, metadata: {}, raw: json };
  },
  async refreshToken({ refreshToken }) {
    const clientId = process.env.DISCORD_CLIENT_ID || "";
    const clientSecret = process.env.DISCORD_CLIENT_SECRET || "";
    const res = await fetch("https://discord.com/api/oauth2/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, grant_type: "refresh_token", refresh_token: refreshToken }).toString() });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error("Discord refresh failed");
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("Discord refresh: no access_token");
    return { accessToken, refreshToken, expiresAt: null, scope: json.scope as string | undefined, raw: json };
  },
};