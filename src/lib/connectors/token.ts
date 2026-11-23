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
    // Acquisisci lock per evitare refresh paralleli (rotazione refresh token).
    const { acquireConnectorLock, releaseConnectorLock } = await import("./connections");
    const gotLock = await acquireConnectorLock(userId, provider);
    if (!gotLock) {
      // Un'altra richiesta sta rinnovando: attendi brevemente e rileggi.
      await new Promise((r) => setTimeout(r, 500));
      const fresh = await getConnectorConnection(userId, provider);
      if (fresh && !shouldRefresh(fresh.expiresAt)) {
        return { accessToken: fresh.accessToken, provider, scopes: fresh.scopes };
      }
    }
    // Rileggi dopo il lock: potrebbe essere già rinnovato.
    const afterLock = await getConnectorConnection(userId, provider);
    if (afterLock && !shouldRefresh(afterLock.expiresAt)) {
      await releaseConnectorLock(userId, provider);
      return { accessToken: afterLock.accessToken, provider, scopes: afterLock.scopes };
    }
    const current = afterLock ?? conn;

    const refreshed = await refreshWithRetry(current.refreshToken!, refreshFn);
    if (!refreshed) {
      await releaseConnectorLock(userId, provider);
      await markNeedsReauth(userId, provider, "invalid_grant or refresh failed");
      throw new ReauthRequired(provider);
    }
    accessToken = refreshed.accessToken;
    await updateConnectorTokens({
      userId,
      provider,
      accessToken: refreshed.accessToken,
      expiresAt: refreshed.expiresAt,
      refreshToken: refreshed.refreshToken ?? current.refreshToken,
    });
    await releaseConnectorLock(userId, provider);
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
