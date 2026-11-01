import type { IntegrationProvider } from "../types";

export const eventbriteProvider: IntegrationProvider = {
  provider: "eventbrite",
  getAuthUrl({ state, redirectUri }) {
    const clientId = process.env.EVENTBRITE_CLIENT_ID || "";
    if (!clientId) throw new Error("Eventbrite non configurato");
    const params = new URLSearchParams({ response_type: "code", client_id: clientId, redirect_uri: redirectUri, state });
    return `https://www.eventbrite.com/oauth/authorize?${params.toString()}`;
  },
  async exchangeCode({ code, redirectUri }) {
    const clientId = process.env.EVENTBRITE_CLIENT_ID || "";
    const clientSecret = process.env.EVENTBRITE_CLIENT_SECRET || "";
    const res = await fetch("https://www.eventbrite.com/oauth/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "authorization_code", client_id: clientId, client_secret: clientSecret, code, redirect_uri: redirectUri }).toString() });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error("Eventbrite token exchange failed");
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("Eventbrite: no access_token");
    return { accessToken, refreshToken: null, expiresAt: null, scope: "eventbrite", externalAccountId: null, metadata: {}, raw: json };
  },
  async refreshToken() { throw new Error("Eventbrite: token statico"); },
};