import type { IntegrationProvider } from "../types";

const YT_SCOPES =
  "https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly https://www.googleapis.com/auth/youtube.force-ssl";

export const googleYoutubeProvider: IntegrationProvider = {
  provider: "google_youtube",
  getAuthUrl({ state, redirectUri }) {
    const clientId = process.env.GOOGLE_CLIENT_ID || "";
    if (!clientId) throw new Error("YouTube non configurato (GOOGLE_CLIENT_ID mancante)");
    const scopes = (process.env.GOOGLE_YOUTUBE_SCOPES || YT_SCOPES).split(/\s+/).filter(Boolean).join(" ");
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: scopes,
      access_type: "offline",
      prompt: "consent",
      state,
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  },
  async exchangeCode({ code, redirectUri }) {
    const clientId = process.env.GOOGLE_CLIENT_ID || "";
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }).toString(),
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error((json.error_description as string) || (json.error as string) || `YouTube token exchange failed (${res.status})`);
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("YouTube: no access_token");
    const refreshToken = (json.refresh_token as string | undefined) ?? null;
    const expiresIn = json.expires_in as number | undefined;
    const expiresAt = expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null;
    const scope = (json.scope as string | undefined) ?? YT_SCOPES;
    let email: string | null = null;
    try {
      const infoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: `Bearer ${accessToken}` } });
      if (infoRes.ok) { const info = (await infoRes.json()) as { email?: string }; email = info.email ?? null; }
    } catch {}
    return { accessToken, refreshToken, expiresAt, scope, externalAccountId: email, metadata: { token_type: json.token_type, scope, google_email: email }, raw: { ...json, access_token: undefined, refresh_token: undefined } };
  },
  async refreshToken({ refreshToken }) {
    const clientId = process.env.GOOGLE_CLIENT_ID || "";
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET || "";
    const res = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ client_id: clientId, client_secret: clientSecret, refresh_token: refreshToken, grant_type: "refresh_token" }).toString(),
    });
    const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
    if (!res.ok) throw new Error((json.error_description as string) || "YouTube refresh failed");
    const accessToken = json.access_token as string | undefined;
    if (!accessToken) throw new Error("YouTube refresh: no access_token");
    const expiresIn = json.expires_in as number | undefined;
    const expiresAt = expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null;
    return { accessToken, refreshToken, expiresAt, scope: json.scope as string | undefined, raw: { ...json, access_token: undefined, refresh_token: undefined } };
  },
};