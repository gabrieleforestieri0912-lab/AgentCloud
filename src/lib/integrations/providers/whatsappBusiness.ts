import type { IntegrationProvider } from "../types";

export const whatsappBusinessProvider: IntegrationProvider = {
  provider: "whatsapp_business",
  getAuthUrl({ state, redirectUri }) {
    const clientId = process.env.META_APP_ID || "";
    if (!clientId) throw new Error("WhatsApp Business non configurato");
    const params = new URLSearchParams({ client_id: clientId, redirect_uri: redirectUri, response_type: "code", scope: "whatsapp_business_management whatsapp_business_messaging", state });
    return `https://www.facebook.com/v19.0/dialog/oauth?${params.toString()}`;
  },
  async exchangeCode({ code, redirectUri }) {
    const clientId = process.env.META_APP_ID || "";
    const clientSecret = process.env.META_APP_SECRET || "";
    const url = `https://graph.facebook.com/v19.0/oauth/access_token?client_id=${clientId}&client_secret=${clientSecret}&redirect_uri=${encodeURIComponent(redirectUri)}&code=${code}`;
    const res = await fetch(url);
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error("WhatsApp Business token exchange failed");
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("WhatsApp Business: no access_token");
    return { accessToken, refreshToken: null, expiresAt: null, scope: "whatsapp_business_messaging", externalAccountId: null, metadata: {}, raw: json };
  },
  async refreshToken() { throw new Error("WhatsApp Business: token statico"); },
};