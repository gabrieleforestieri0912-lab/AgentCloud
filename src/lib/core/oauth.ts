// Shared OAuth core. Agents configure scopes via manifest; never reimplement.

export type OAuthProvider = "google" | "shopify" | string;

export interface OAuthTokenSet {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number; // epoch ms
  scopes: string[];
}

export interface OAuthConnection {
  tenantId: string;
  agentId: string;
  provider: OAuthProvider;
  tokens: OAuthTokenSet;
  createdAt: string;
  updatedAt: string;
}

export interface OAuthVault {
  save(conn: OAuthConnection): Promise<void>;
  load(tenantId: string, agentId: string, provider: OAuthProvider): Promise<OAuthConnection | null>;
  revoke(tenantId: string, agentId: string, provider: OAuthProvider): Promise<void>;
}

export interface OAuthFlow {
  provider: OAuthProvider;
  buildAuthUrl(params: {
    tenantId: string;
    agentId: string;
    provider: OAuthProvider;
    scopes: string[];
    redirectUri: string;
    state: string;
    codeChallenge?: string;
    accessType?: "offline" | "online";
    prompt?: string;
  }): string;
  exchangeCode(params: { code: string; redirectUri: string; codeVerifier: string }): Promise<OAuthTokenSet>;
  refresh(params: { refreshToken: string }): Promise<OAuthTokenSet>;
  /** Best-effort revoke at the provider. Never throws for a network error. */
  revoke?(params: { token: string; tokenTypeHint?: "access_token" | "refresh_token" }): Promise<void>;
}

/** PKCE helpers */
export function generateCodeVerifier(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export async function generateCodeChallenge(verifier: string): Promise<string> {
  const data = new TextEncoder().encode(verifier);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return btoa(String.fromCharCode(...new Uint8Array(hash))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function isExpired(tokens: OAuthTokenSet, skewMs = 60_000): boolean {
  return Date.now() + skewMs >= tokens.expiresAt;
}

export function requiresConfirmation(permission: "read" | "write" | "destructive"): boolean {
  return permission === "write" || permission === "destructive";
}

/**
 * State OAuth: JSON base64url con nonce + tenant + agent + provider.
 * Il nonce vive anche in un cookie httpOnly: il callback accetta lo state solo
 * se il nonce coincide, così un attaccante non può forzare un tenant diverso.
 */
export interface OAuthStatePayload {
  n: string; // nonce
  t: string; // tenant id
  a: string; // agent slug
  p: string; // provider
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(padded, "base64").toString("utf8");
}

export function encodeOAuthState(payload: OAuthStatePayload): string {
  return base64UrlEncode(JSON.stringify(payload));
}

export function decodeOAuthState(state: string): OAuthStatePayload | null {
  try {
    const parsed: unknown = JSON.parse(base64UrlDecode(state));
    if (!parsed || typeof parsed !== "object") return null;
    const p = parsed as Record<string, unknown>;
    if (
      typeof p.n !== "string" ||
      typeof p.t !== "string" ||
      typeof p.a !== "string" ||
      typeof p.p !== "string"
    ) {
      return null;
    }
    return { n: p.n, t: p.t, a: p.a, p: p.p };
  } catch {
    return null;
  }
}

function siteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.NEXT_PUBLIC_URL ||
    "http://localhost:3000";
  return raw.replace(/\/$/, "");
}

/** Redirect URI stabile per un agente (deve combaciare con la console OAuth). */
export function oauthRedirectUri(agentId: string): string {
  return `${siteUrl()}/api/agents/${encodeURIComponent(agentId)}/oauth/callback`;
}

type TokenEndpointResponse = {
  access_token?: string;
  refresh_token?: string;
  expires_in?: number;
  scope?: string;
};

function toTokenSet(
  json: TokenEndpointResponse,
  fallbackRefreshToken?: string,
  fallbackScopes: string[] = [],
): OAuthTokenSet {
  if (!json.access_token) throw new Error("oauth provider returned no access token");
  const expiresInMs = (json.expires_in && json.expires_in > 0 ? json.expires_in : 3600) * 1000;
  return {
    accessToken: json.access_token,
    refreshToken: json.refresh_token || fallbackRefreshToken,
    expiresAt: Date.now() + expiresInMs,
    scopes: json.scope ? json.scope.split(" ").filter(Boolean) : fallbackScopes,
  };
}

/**
 * Flow OAuth generico per provider che espongono un endpoint token OAuth2
 * standard. Le credenziali restano env-only, mai nel client.
 */
export class ConfigurableOAuthFlow implements OAuthFlow {
  constructor(
    public readonly provider: OAuthProvider,
    private readonly cfg: {
      authorizeUrl: string;
      tokenUrl: string;
      revokeUrl?: string;
      clientId: string;
      clientSecret: string;
      scopes?: string[];
      extraAuthParams?: Record<string, string>;
    },
  ) {}

  buildAuthUrl(params: {
    provider: OAuthProvider;
    scopes: string[];
    redirectUri: string;
    state: string;
    codeChallenge?: string;
    accessType?: "offline" | "online";
    prompt?: string;
  }): string {
    const url = new URL(this.cfg.authorizeUrl);
    url.searchParams.set("client_id", this.cfg.clientId);
    url.searchParams.set("redirect_uri", params.redirectUri);
    url.searchParams.set("response_type", "code");
    url.searchParams.set("scope", params.scopes.join(" "));
    url.searchParams.set("state", params.state);
    if (params.codeChallenge) {
      url.searchParams.set("code_challenge", params.codeChallenge);
      url.searchParams.set("code_challenge_method", "S256");
    }
    if (params.accessType === "offline") url.searchParams.set("access_type", "offline");
    if (params.prompt) url.searchParams.set("prompt", params.prompt);
    for (const [k, v] of Object.entries(this.cfg.extraAuthParams ?? {})) {
      url.searchParams.set(k, v);
    }
    return url.toString();
  }

  async exchangeCode(params: {
    code: string;
    redirectUri: string;
    codeVerifier: string;
  }): Promise<OAuthTokenSet> {
    const res = await fetch(this.cfg.tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code: params.code,
        redirect_uri: params.redirectUri,
        client_id: this.cfg.clientId,
        client_secret: this.cfg.clientSecret,
        code_verifier: params.codeVerifier,
      }).toString(),
    });
    if (!res.ok) throw new Error(`oauth token exchange failed (${res.status})`);
    return toTokenSet((await res.json()) as TokenEndpointResponse, undefined, this.cfg.scopes);
  }

  async refresh(params: { refreshToken: string }): Promise<OAuthTokenSet> {
    const res = await fetch(this.cfg.tokenUrl, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: params.refreshToken,
        client_id: this.cfg.clientId,
        client_secret: this.cfg.clientSecret,
      }).toString(),
    });
    if (!res.ok) throw new Error(`oauth refresh failed (${res.status})`);
    return toTokenSet((await res.json()) as TokenEndpointResponse, params.refreshToken);
  }

  async revoke(params: {
    token: string;
    tokenTypeHint?: "access_token" | "refresh_token";
  }): Promise<void> {
    if (!this.cfg.revokeUrl) return;
    try {
      await fetch(this.cfg.revokeUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          token: params.token,
          token_type_hint: params.tokenTypeHint ?? "access_token",
          client_id: this.cfg.clientId,
          client_secret: this.cfg.clientSecret,
        }).toString(),
      });
    } catch {
      // Revoca best-effort: il vault viene comunque svuotato dal chiamante.
    }
  }
}

/** Provider Google (Gmail/Calendar/Sheets). */
export class GoogleOAuthFlow extends ConfigurableOAuthFlow {
  constructor(clientId: string, clientSecret: string, scopes: string[] = []) {
    super("google", {
      authorizeUrl: "https://accounts.google.com/o/oauth2/v2/auth",
      tokenUrl: "https://oauth2.googleapis.com/token",
      revokeUrl: "https://oauth2.googleapis.com/revoke",
      clientId,
      clientSecret,
      scopes,
    });
  }
}

/**
 * Flow per provider. Google è supportato nativamente; gli altri provider
 * usano un endpoint standard configurato via env
 * (`<PROVIDER>_OAUTH_AUTHORIZE_URL`, `<PROVIDER>_OAUTH_TOKEN_URL`,
 * `<PROVIDER>_CLIENT_ID`, `<PROVIDER>_CLIENT_SECRET`). Ritorna null quando
 * il provider non è configurato: il chiamante risponde 501, mai un crash.
 */
export function getOAuthFlow(provider: string): OAuthFlow | null {
  if (provider === "google") {
    const id = process.env.GOOGLE_CLIENT_ID;
    const secret = process.env.GOOGLE_CLIENT_SECRET;
    if (!id || !secret) return null;
    return new GoogleOAuthFlow(id, secret);
  }
  const upper = provider.toUpperCase().replace(/[^A-Z0-9]/g, "_");
  const authorizeUrl = process.env[`${upper}_OAUTH_AUTHORIZE_URL`];
  const tokenUrl =
    process.env[`${upper}_OAUTH_TOKEN_URL`] || process.env[`${upper}_TOKEN_URL`];
  const clientId = process.env[`${upper}_CLIENT_ID`];
  const clientSecret = process.env[`${upper}_CLIENT_SECRET`];
  if (!authorizeUrl || !tokenUrl || !clientId || !clientSecret) return null;
  return new ConfigurableOAuthFlow(provider, {
    authorizeUrl,
    tokenUrl,
    revokeUrl: process.env[`${upper}_OAUTH_REVOKE_URL`],
    clientId,
    clientSecret,
  });
}
