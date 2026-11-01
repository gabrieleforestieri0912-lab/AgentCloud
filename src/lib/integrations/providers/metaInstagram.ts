import type { IntegrationProvider } from "../types";

const IG_SCOPES = "instagram_basic instagram_content_publish instagram_manage_comments instagram_manage_insights pages_show_list pages_read_engagement";

export const metaInstagramProvider: IntegrationProvider = {
  provider: "meta_instagram",
  getAuthUrl({ state, redirectUri }) {
    const clientId = process.env.META_APP_ID || "";
    if (!clientId) throw new Error("Instagram non configurato (META_APP_ID mancante)");
    const scopes = (process.env.META_INSTAGRAM_SCOPES || IG_SCOPES).split(/\s+/).filter(Boolean).join(",");
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: scopes,
      state,
    });
    return `https://www.facebook.com/v19.0/dialog/oauth?${params.toString()}`;
  },
  async exchangeCode({ code, redirectUri }) {
    const clientId = process.env.META_APP_ID || "";
    const clientSecret = process.env.META_APP_SECRET || "";
    const url = `https://graph.facebook.com/v19.0/oauth/access_token?client_id=${clientId}&client_secret=${clientSecret}&redirect_uri=${encodeURIComponent(redirectUri)}&code=${code}`;
    const res = await fetch(url);
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error((json.error_message as string) || "Instagram token exchange failed");
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("Instagram: no access_token");
    return { accessToken, refreshToken: null, expiresAt: null, scope: IG_SCOPES, externalAccountId: null, metadata: { scope: IG_SCOPES }, raw: json };
  },
  async refreshToken() { throw new Error("Instagram tokens do not refresh via this flow"); },
};