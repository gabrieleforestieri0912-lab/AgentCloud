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
  buildAuthUrl(params: { tenantId: string; agentId: string; provider: OAuthProvider; scopes: string[]; redirectUri: string; state: string }): string;
  exchangeCode(params: { code: string; redirectUri: string; codeVerifier: string }): Promise<OAuthTokenSet>;
  refresh(params: { refreshToken: string }): Promise<OAuthTokenSet>;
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
