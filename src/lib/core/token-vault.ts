// Shared encrypted token vault interface. Production implementation uses Supabase + AES-GCM.

import type { OAuthConnection } from "./oauth";

export interface TokenVault {
  save(conn: OAuthConnection): Promise<void>;
  load(tenantId: string, agentId: string, provider: string): Promise<OAuthConnection | null>;
  revoke(tenantId: string, agentId: string, provider: string): Promise<void>;
}

// In-memory vault for dev/tests. NOT for production (no persistence/encryption).
export class InMemoryTokenVault implements TokenVault {
  private store = new Map<string, OAuthConnection>();
  private key(tenantId: string, agentId: string, provider: string) {
    return `${tenantId}|${agentId}|${provider}`;
  }
  async save(conn: OAuthConnection) {
    this.store.set(this.key(conn.tenantId, conn.agentId, conn.provider), conn);
  }
  async load(tenantId: string, agentId: string, provider: string) {
    return this.store.get(this.key(tenantId, agentId, provider)) ?? null;
  }
  async revoke(tenantId: string, agentId: string, provider: string) {
    this.store.delete(this.key(tenantId, agentId, provider));
  }
}
