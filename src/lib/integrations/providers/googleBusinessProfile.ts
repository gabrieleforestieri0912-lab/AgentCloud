import type { IntegrationProvider } from "../types";

const GBP_SCOPES = "https://www.googleapis.com/auth/business.manage";

export const googleBusinessProfileProvider: IntegrationProvider = {
  provider: "google_business_profile",
  getAuthUrl({ state, redirectUri }) {
    const clientId = process.env.GOOGLE_CLIENT_ID || "";
    if (!clientId) throw new Error("Google Business Profile non configurato");
    const scopes = (process.env.GOOGLE_BUSINESS_PROFILE_SCOPES || GBP_SCOPES).split(/\s+/).filter(Boolean).join(" ");
    const params = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, response_type: "code", scope: scopes, access_type: "offline", prompt: "consent", state });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  },
  async exchangeCode({ code, redirectUri }) {
    const clientId = process.env.GOOGLE_CLIENT_ID || "";
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
    const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" }).toString() });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error("Google Business Profile token exchange failed");
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("Google Business Profile: no access_token");
    const refreshToken = (json.refresh_token as string | undefined) ?? null;
    const expiresIn = json.expires_in as number | undefined;
    const expiresAt = expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null;
    return { accessToken, refreshToken, expiresAt, scope: GBP_SCOPES, externalAccountId: null, metadata: {}, raw: json };
  },
  async refreshToken({ refreshToken }) {
    const clientId = process.env.GOOGLE_CLIENT_ID || "";
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
    const res = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: "refresh_token" }).toString() });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error("Google Business Profile refresh failed");
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("Google Business Profile refresh: no access_token");
    const expiresIn = json.expires_in as number | undefined;
    const expiresAt = expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null;
    return { accessToken, refreshToken, expiresAt, scope: json.scope as string | undefined, raw: json };
  },
};