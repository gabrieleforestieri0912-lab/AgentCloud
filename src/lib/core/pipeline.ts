// Pipeline orchestrating the 5 pillars for an agent request.

import { checkInput, checkOutput, sanitizeForPromptInjectionDelimiter } from "./guardrail";
import { classifyComplexity, buildExactCacheKey, ExactCache } from "./cache-router";
import { Tracer } from "./tracing";
import type { GuardrailPolicy } from "./guardrail";
import type { AgentManifest } from "./manifest";

export interface PipelineInput {
  tenantId: string;
  agentId: string;
  userText: string;
  manifest: AgentManifest;
  docContext?: string;
  docVersion?: string;
  model?: string;
  hasPersonalData?: boolean;
  retrieve?: (q: string) => Promise<{ text: string; score: number }[]>;
}

export interface PipelineResult {
  allowed: boolean;
  reason?: string;
  answer?: string;
  citations?: { doc: string }[];
  cacheHit: boolean;
  model: string;
  traceId: string;
}

export const sharedExactCache = new ExactCache<string>(300_000);

export async function runPipeline(input: PipelineInput): Promise<PipelineResult> {
  const tracer = new Tracer(input.tenantId, input.agentId);
  const spanInput = tracer.span("input", { length: input.userText.length });
  const policy: GuardrailPolicy = input.manifest.guardrailPolicy;
  const inCheck = checkInput(input.userText, policy);
  spanInput.end();
  if (!inCheck.allowed) {
    const s = tracer.span("guardrail", { reason: inCheck.reason });
    s.end();
    return { allowed: false, reason: inCheck.reason, cacheHit: false, model: "none", traceId: tracer.traceId };
  }

  const complexity = classifyComplexity({ text: input.userText, hasTools: input.manifest.routing.allowTools, hasRag: input.manifest.routing.allowRag });
  const model = input.model ?? (complexity === "simple" ? "claude-haiku" : complexity === "medium" ? "claude-sonnet" : "claude-opus");

  const cacheKey = buildExactCacheKey({ tenantId: input.tenantId, agentId: input.agentId, model, prompt: input.userText, docVersion: input.docVersion ?? "v0" });
  const cached = sharedExactCache.get(cacheKey);
  if (cached) {
    tracer.span("cache", { hit: true }).end();
    return { allowed: true, answer: cached, cacheHit: true, model, traceId: tracer.traceId };
  }
  tracer.span("cache", { hit: false }).end();

  let docText = input.docContext ?? "";
  let citations: { doc: string }[] = [];
  if (input.manifest.routing.allowRag && input.retrieve) {
    const spanR = tracer.span("retrieval", {});
    const results = await input.retrieve(input.userText);
    spanR.end();
    if (results.length > 0) {
      docText = results.map((r) => r.text).join("\n");
      citations = results.map((_, i) => ({ doc: `chunk-${i}` }));
    }
  }

  const prompt = docText ? `${sanitizeForPromptInjectionDelimiter(docText)}\n\nDomanda: ${input.userText}` : input.userText;

  // Simulated model call (real wiring plugs the LLM provider here).
  const answer = `Risposta a: ${input.userText}`;
  const outCheck = checkOutput(answer, policy);
  if (!outCheck.allowed) {
    tracer.span("output-guardrail", { reason: outCheck.reason }).end();
    return { allowed: false, reason: outCheck.reason, cacheHit: false, model, traceId: tracer.traceId };
  }

  sharedExactCache.set(cacheKey, answer);
  tracer.span("output", { length: answer.length }).end();
  return { allowed: true, answer, citations, cacheHit: false, model, traceId: tracer.traceId };
}
