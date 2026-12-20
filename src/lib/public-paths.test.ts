import { describe, expect, it } from "vitest";
import { isPublicPath } from "./public-paths";

describe("isPublicPath — cron self-autenticati", () => {
  it.each([
    "/api/cron/refresh-connectors",
    "/api/cron/lifecycle-emails",
    "/api/billing/notify-expiring",
  ])("%s passa il proxy senza sessione", (path) => {
    expect(isPublicPath(path)).toBe(true);
  });

  it("non apre l'intero prefisso /api/cron", () => {
    expect(isPublicPath("/api/cron")).toBe(false);
    expect(isPublicPath("/api/cron/other-job")).toBe(false);
  });
});

describe("isPublicPath — demo per ospiti", () => {
  it("il contatore della demo è leggibile senza sessione", () => {
    expect(isPublicPath("/api/agent/limit")).toBe(true);
  });

  it("non apre le altre rotte sotto /api/agent", () => {
    expect(isPublicPath("/api/agent/other")).toBe(false);
  });
});
