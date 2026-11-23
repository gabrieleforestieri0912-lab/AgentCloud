import {
  getConnectorConnection,
  updateConnectorTokens,
  markNeedsReauth,
} from "./connections";
import { ReauthRequired, RateLimited } from "./types";

const REFRESH_MARGIN_MS = 2 * 60 * 1000; // rinfresca 2 minuti prima della scadenza
const MAX_RETRIES = 3;

function shouldRefresh(expiresAt: string | null): boolean {
  if (!expiresAt) return true;
  const expiry = new Date(expiresAt).getTime();
  if (Number.isNaN(expiry)) return true;
  return expiry - Date.now() <= REFRESH_MARGIN_MS;
}

export type ResolvedConnectorToken = {
  accessToken: string;
  provider: string;
  scopes: string[];
};

/**
 * Risolve un access token valido per (userId, provider).
 * Rinfresca automaticamente se vicino alla scadenza. Lancia ReauthRequired
 * se il refresh token non è più valido (invalid_grant).
 */
export async function getValidAccessToken(
  userId: string,
  provider: string,
  refreshFn: (refreshToken: string) => Promise<{
    accessToken: string;
    expiresAt: string;
    refreshToken?: string | null;
  } | null>,
): Promise<ResolvedConnectorToken> {
  if (!userId || userId === "anonymous") {
    throw new ReauthRequired(provider, "Utente non autenticato");
  }

  const conn = await getConnectorConnection(userId, provider);
  if (!conn) throw new ReauthRequired(provider, "Connessione assente");
  if (conn.status === "needs_reauth" || conn.status === "revoked") {
    throw new ReauthRequired(provider, "Connessione da ricollegare");
  }

  let accessToken = conn.accessToken;

  if (shouldRefresh(conn.expiresAt) && conn.refreshToken) {
    const refreshed = await refreshWithRetry(conn.refreshToken, refreshFn);
    if (!refreshed) {
      await markNeedsReauth(userId, provider, "invalid_grant or refresh failed");
      throw new ReauthRequired(provider);
    }
    accessToken = refreshed.accessToken;
    await updateConnectorTokens({
      userId,
      provider,
      accessToken: refreshed.accessToken,
      expiresAt: refreshed.expiresAt,
      refreshToken: refreshed.refreshToken ?? conn.refreshToken,
    });
  }

  return { accessToken, provider, scopes: conn.scopes };
}

async function refreshWithRetry(
  refreshToken: string,
  refreshFn: (rt: string) => Promise<{
    accessToken: string;
    expiresAt: string;
    refreshToken?: string | null;
  } | null>,
): Promise<{ accessToken: string; expiresAt: string; refreshToken?: string | null } | null> {
  let attempt = 0;
  while (attempt < MAX_RETRIES) {
    try {
      const res = await refreshFn(refreshToken);
      if (res) return res;
      // invalid_grant → non ritentare
      return null;
    } catch (err) {
      attempt++;
      if (attempt >= MAX_RETRIES) return null;
      const delay = Math.min(1000 * 2 ** attempt, 8000) + Math.random() * 500;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  return null;
}
