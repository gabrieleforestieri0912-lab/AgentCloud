import type { IntegrationProvider } from "../types";

export const zohoCrmProvider: IntegrationProvider = {
  provider: "zoho_crm",
  getAuthUrl({ state, redirectUri }) {
    const clientId = process.env.ZOHO_CLIENT_ID || "";
    if (!clientId) throw new Error("Zoho CRM non configurato");
    const params = new URLSearchParams({ response_type: "code", client_id: clientId, redirect_uri: redirectUri, scope: "ZohoCRM.modules.ALL", state, access_type: "offline" });
    return `https://accounts.zoho.eu/oauth/v2/auth?${params.toString()}`;
  },
  async exchangeCode({ code, redirectUri }) {
    const clientId = process.env.ZOHO_CLIENT_ID || "";
    const clientSecret = process.env.ZOHO_CLIENT_SECRET || "";
    const res = await fetch("https://accounts.zoho.eu/oauth/v2/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", client_id: clientId, client_secret: clientSecret, code, redirect_uri: redirectUri }).toString() });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error("Zoho CRM token exchange failed");
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("Zoho CRM: no access_token");
    return { accessToken, refreshToken: (json.refresh_token as string) ?? null, expiresAt: null, scope: "ZohoCRM.modules.ALL", externalAccountId: null, metadata: {}, raw: json };
  },
  async refreshToken({ refreshToken }) {
    const clientId = process.env.ZOHO_CLIENT_ID || "";
    const clientSecret = process.env.ZOHO_CLIENT_SECRET || "";
    const res = await fetch("https://accounts.zoho.eu/oauth/v2/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "refresh_token", client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken }).toString() });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error("Zoho CRM refresh failed");
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("Zoho CRM refresh: no access_token");
    return { accessToken, refreshToken, expiresAt: null, scope: json.scope as string | undefined, raw: json };
  },
};