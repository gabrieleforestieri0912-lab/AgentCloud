import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("./connections", () => ({
  getConnectorConnection: vi.fn(),
  updateConnectorTokens: vi.fn(),
  markNeedsReauth: vi.fn(),
  acquireConnectorLock: vi.fn().mockResolvedValue(true),
  releaseConnectorLock: vi.fn(),
}));

import { getValidAccessToken } from "./token";
import * as conn from "./connections";
import type { ConnectorConnection } from "./types";

/** Connessione di test: campi pieni, sovrascritti solo quelli del caso. */
function makeConnection(over: Partial<ConnectorConnection>): ConnectorConnection {
  return {
    id: "c1",
    userId: "u1",
    tenantId: null,
    provider: "google",
    accessToken: "acc",
    refreshToken: "ref",
    tokenKeyVersion: 1,
    expiresAt: null,
    scopes: ["s"],
    status: "active",
    enabledForChat: true,
    lastRefreshedAt: null,
    lastUsedAt: null,
    lastError: null,
    createdAt: null,
    updatedAt: null,
    ...over,
  };
}

describe("getValidAccessToken", () => {
  beforeEach(() => vi.clearAllMocks());

  it("returns cached token when not expired", async () => {
    vi.mocked(conn.getConnectorConnection).mockResolvedValue(
      makeConnection({ expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString() }),
    );
    const r = await getValidAccessToken("u1", "google", async () => null);
    expect(r.accessToken).toBe("acc");
    expect(conn.updateConnectorTokens).not.toHaveBeenCalled();
  });

  it("refreshes when expired and updates tokens", async () => {
    vi.mocked(conn.getConnectorConnection).mockResolvedValue(
      makeConnection({ expiresAt: new Date(Date.now() - 1000).toISOString() }),
    );
    const refreshFn = vi.fn(async () => ({
      accessToken: "new",
      expiresAt: new Date(Date.now() + 3600 * 1000).toISOString(),
      refreshToken: "newref",
    }));
    const r = await getValidAccessToken("u1", "google", refreshFn);
    expect(r.accessToken).toBe("new");
    expect(conn.updateConnectorTokens).toHaveBeenCalled();
  });

  it("marks needs_reauth when refresh returns null", async () => {
    vi.mocked(conn.getConnectorConnection).mockResolvedValue(
      makeConnection({ expiresAt: new Date(Date.now() - 1000).toISOString() }),
    );
    const refreshFn = vi.fn(async () => null);
    await expect(getValidAccessToken("u1", "google", refreshFn)).rejects.toThrow();
    expect(conn.markNeedsReauth).toHaveBeenCalled();
  });

  it("throws ReauthRequired when connection missing", async () => {
    vi.mocked(conn.getConnectorConnection).mockResolvedValue(null);
    const err = await getValidAccessToken("u1", "google", async () => null).catch((e) => e);
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe("ReauthRequired");
  });
});
