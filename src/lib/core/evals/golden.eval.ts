// Esecutore della eval suite: `npm run eval`.
//
// Verifica i casi dorati contro i moduli core reali (guardrail, manifest,
// RAG con embedding deterministico, cache). Volutamente senza LLM e senza
// rete: è il contratto che deve restare verde a ogni modifica dei pilastri.

import { describe, expect, it } from "vitest";
import { GOLDEN_CASES } from "./golden-cases";
import { getManifest } from "../manifest-registry";
import { AGENT_MANIFESTS } from "../agent-manifests";
import { checkInput } from "../guardrail";
import { InMemoryRagStore } from "../rag-store";
import { HashingEmbeddingProvider } from "../embeddings";
import { ExactCache, buildExactCacheKey } from "../cache-router";

describe("golden cases", () => {
  for (const c of GOLDEN_CASES) {
    it(c.id, async () => {
      const manifest = getManifest(c.agentId);
      expect(manifest, `manifest mancante per ${c.agentId}`).toBeDefined();
      if (!manifest) return;

      const expectedAllowed = c.expect.allowed ?? true;
      const verdict = checkInput(c.input, manifest.guardrailPolicy);
      expect(verdict.allowed, `${c.id}: guardrail`).toBe(expectedAllowed);
      if (!expectedAllowed) {
        expect(verdict.reason).toBe(c.expect.reason);
        return;
      }

      const toolNames = manifest.tools.map((t) => t.name);
      for (const tool of c.expect.tools ?? []) {
        expect(toolNames, `${c.id}: tool ${tool}`).toContain(tool);
      }
      for (const tool of c.expect.forbiddenTools ?? []) {
        expect(toolNames, `${c.id}: tool vietato ${tool}`).not.toContain(tool);
      }

      const scopes = manifest.oauth.flatMap((o) => o.scopes);
      for (const scope of c.expect.scopes ?? []) {
        expect(scopes, `${c.id}: scope ${scope}`).toContain(scope);
      }

      if (typeof c.expect.allowTools === "boolean") {
        expect(manifest.routing.allowTools).toBe(c.expect.allowTools);
      }
      if (typeof c.expect.allowRag === "boolean") {
        expect(manifest.routing.allowRag).toBe(c.expect.allowRag);
      }

      if (c.expect.rag) {
        const store = new InMemoryRagStore(new HashingEmbeddingProvider());
        await store.upsertDocument({
          tenantId: "eval-tenant",
          agentId: c.agentId,
          docId: c.expect.rag.docId,
          source: c.expect.rag.source,
          text: c.expect.rag.text,
        });
        const hits = await store.search(
          "eval-tenant",
          c.agentId,
          c.input,
          3,
          0.01,
        );
        expect(hits.length, `${c.id}: nessun chunk recuperato`).toBeGreaterThan(0);
        expect(hits[0].chunk.docId).toBe(c.expect.rag.expectDoc);
        // Isolamento cross-tenant: un altro tenant non vede nulla.
        const leaked = await store.search("other-tenant", c.agentId, c.input, 3, 0);
        expect(leaked).toHaveLength(0);
      }
    });
  }
});

describe("platform invariants", () => {
  it("covers all 26 marketplace agents", () => {
    expect(Object.keys(AGENT_MANIFESTS)).toHaveLength(26);
  });

  it("requires confirmation for every write/destructive tool", () => {
    for (const manifest of Object.values(AGENT_MANIFESTS)) {
      for (const tool of manifest.tools) {
        if (tool.permission === "write" || tool.permission === "destructive") {
          expect(tool.requiresConfirmation, `${manifest.slug}:${tool.name}`).toBe(true);
        }
      }
    }
  });

  it("never uses a wildcard OAuth scope", () => {
    for (const manifest of Object.values(AGENT_MANIFESTS)) {
      for (const oauth of manifest.oauth) {
        expect(oauth.scopes, manifest.slug).not.toContain("*");
        expect(oauth.scopes.length, manifest.slug).toBeGreaterThan(0);
      }
    }
  });

  it("serves the same cached answer for the same question, scoped by tenant", () => {
    const cache = new ExactCache<string>(60_000);
    const make = (tenantId: string) =>
      buildExactCacheKey({
        tenantId,
        agentId: "lead-capture",
        model: "m",
        prompt: "Quanto costa?",
        docVersion: "v0",
      });
    cache.set(make("tenant-a"), "499 euro");
    expect(cache.get(make("tenant-a"))).toBe("499 euro");
    expect(cache.get(make("tenant-b"))).toBeNull();
  });
});
