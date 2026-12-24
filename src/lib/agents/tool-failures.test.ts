import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  docsApiProxy: vi.fn(async (_op: string, _params: unknown) => ({ ok: true, data: "ok" })),
  gaApiProxy: vi.fn(async (_op: string, _params: unknown) => ({ ok: true, data: "ok" })),
}));
vi.mock("@/lib/integrations/api-proxy", async (original) => ({ ...(await original<object>()), ...api }));

import { executeTool } from "./tools";

const run = (name: string, input: unknown) =>
  executeTool(name, input as Record<string, string>, { userId: "u1", tenantId: "u1" });

describe("strumenti: input del modello e guasti", () => {
  beforeEach(() => vi.clearAllMocks());

  it("accetta liste vere e liste in testo JSON", async () => {
    await run("docs_insert_table", { documentId: "d", rows: [["a", "b"]] });
    await run("docs_insert_table", { documentId: "d", rows: '[["a","b"]]' });
    for (const [, params] of api.docsApiProxy.mock.calls) expect(params).toEqual({ documentId: "d", rows: [["a", "b"]] });
    await run("ga_run_report", { property: "properties/1", metrics: ["sessions", "totalUsers"] });
    expect(api.gaApiProxy.mock.calls[0][1]).toMatchObject({ metrics: ["sessions", "totalUsers"] });
  });

  it("un guasto torna come testo, senza dettagli interni", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    api.gaApiProxy.mockRejectedValueOnce(new Error("segreto interno"));
    const out = await run("ga_run_report", { property: "properties/1", metrics: "sessions" });
    expect(out).toContain("ga_run_report failed");
    expect(out).not.toContain("segreto");
  });
});
