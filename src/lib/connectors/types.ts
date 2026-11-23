export type ConnectorStatus = "active" | "needs_reauth" | "revoked";

export type TokenEnvelope = { data: string; iv: string; tag: string };

export type ConnectorConnection = {
  id: string;
  userId: string;
  tenantId: string | null;
  provider: string;
  accessToken: string;
  refreshToken: string | null;
  tokenKeyVersion: number;
  expiresAt: string | null;
  scopes: string[];
  status: ConnectorStatus;
  enabledForChat: boolean;
  lastRefreshedAt: string | null;
  lastUsedAt: string | null;
  lastError: string | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type ConnectorSummary = {
  provider: string;
  status: ConnectorStatus;
  scopes: string[];
  connected: boolean;
  connectedAt: string | null;
  enabledForChat: boolean;
};

export class ReauthRequired extends Error {
  provider: string;
  constructor(provider: string, message = "Reautenticazione richiesta") {
    super(message);
    this.name = "ReauthRequired";
    this.provider = provider;
  }
}

export class RateLimited extends Error {
  provider: string;
  retryAfterSeconds?: number;
  constructor(provider: string, retryAfterSeconds?: number) {
    super("Rate limited");
    this.name = "RateLimited";
    this.provider = provider;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}
