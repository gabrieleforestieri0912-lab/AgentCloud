import type { IntegrationProvider } from "../types";

export const linkedinProvider: IntegrationProvider = {
  provider: "linkedin",
  getAuthUrl({ state, redirectUri }) {
    const clientId = process.env.LINKEDIN_CLIENT_ID || "";
    if (!clientId) throw new Error("LinkedIn non configurato");
    const params = new URLSearchParams({ response_type: "code", client_id: clientId, redirect_uri: redirectUri, scope: "w_member_social r_liteprofile", state });
    return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
  },
  async exchangeCode({ code, redirectUri }) {
    const clientId = process.env.LINKEDIN_CLIENT_ID || "";
    const clientSecret = process.env.LINKEDIN_CLIENT_SECRET || "";
    const res = await fetch("https://www.linkedin.com/oauth/v2/accessToken", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirectUri, client_id: clientId, client_secret: clientSecret }).toString() });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error("LinkedIn token exchange failed");
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("LinkedIn: no access_token");
    return { accessToken, refreshToken: null, expiresAt: null, scope: "w_member_social", externalAccountId: null, metadata: {}, raw: json };
  },
  async refreshToken() { throw new Error("LinkedIn: token statico"); },
};