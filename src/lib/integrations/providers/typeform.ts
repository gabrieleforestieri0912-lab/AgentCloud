import type { IntegrationProvider } from "../types";

export const typeformProvider: IntegrationProvider = {
  provider: "typeform",
  getAuthUrl({ state, redirectUri }) {
    const clientId = process.env.TYPEFORM_CLIENT_ID || "";
    if (!clientId) throw new Error("Typeform non configurato");
    const params = new URLSearchParams({ response_type: "code", client_id: clientId, redirect_uri: redirectUri, scope: "forms:read responses:read", state });
    return `https://api.typeform.com/oauth/authorize?${params.toString()}`;
  },
  async exchangeCode({ code, redirectUri }) {
    const clientId = process.env.TYPEFORM_CLIENT_ID || "";
    const clientSecret = process.env.TYPEFORM_CLIENT_SECRET || "";
    const res = await fetch("https://api.typeform.com/oauth/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", client_id: clientId, client_secret: clientSecret, code, redirect_uri: redirectUri }).toString() });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error("Typeform token exchange failed");
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("Typeform: no access_token");
    return { accessToken, refreshToken: (json.refresh_token as string) ?? null, expiresAt: null, scope: "forms:read responses:read", externalAccountId: null, metadata: {}, raw: json };
  },
  async refreshToken({ refreshToken }) {
    const clientId = process.env.TYPEFORM_CLIENT_ID || "";
    const clientSecret = process.env.TYPEFORM_CLIENT_SECRET || "";
    const res = await fetch("https://api.typeform.com/oauth/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "refresh_token", client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken }).toString() });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error("Typeform refresh failed");
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("Typeform refresh: no access_token");
    return { accessToken, refreshToken, expiresAt: null, scope: json.scope as string | undefined, raw: json };
  },
};