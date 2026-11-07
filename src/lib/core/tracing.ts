// Shared tracing core (OTel-compatible, scrubbed).

export interface Span {
  name: string;
  startMs: number;
  endMs?: number;
  attributes: Record<string, unknown>;
  error?: string;
}

export interface Trace {
  traceId: string;
  tenantId: string;
  agentId: string;
  spans: Span[];
  startedAt: string;
}

export function newTraceId(): string {
  return crypto.randomUUID();
}

export class Tracer {
  private trace: Trace;
  constructor(tenantId: string, agentId: string) {
    this.trace = { traceId: newTraceId(), tenantId, agentId, spans: [], startedAt: new Date().toISOString() };
  }
  get traceId() { return this.trace.traceId; }
  get value() { return this.trace; }
  span(name: string, attrs: Record<string, unknown> = {}): { end: (err?: unknown) => void } {
    const s: Span = { name, startMs: Date.now(), attributes: scrub(attrs) };
    this.trace.spans.push(s);
    return {
      end: (err?: unknown) => {
        s.endMs = Date.now();
        if (err) s.error = String(err).slice(0, 200);
      },
    };
  }
}

const SECRET_KEYS = /token|secret|password|apikey|authorization|cookie|credential/i;
export function scrubAttributes(obj: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SECRET_KEYS.test(k)) out[k] = "[REDACTED]";
    else if (typeof v === "string") out[k] = scrubPii(v).slice(0, 500);
    else out[k] = v;
  }
  return out;
}
const scrub = scrubAttributes;

/**
 * Copia di un trace pronta per la persistenza: nessun attributo segreto,
 * nessuna PII evidente, stringhe troncate. Il chiamante non può bypassarla.
 */
export function sanitizeTrace(trace: Trace): Trace {
  return {
    traceId: trace.traceId,
    tenantId: trace.tenantId,
    agentId: trace.agentId,
    startedAt: trace.startedAt,
    spans: trace.spans.map((s) => ({
      name: s.name,
      startMs: s.startMs,
      endMs: s.endMs,
      attributes: scrubAttributes(s.attributes ?? {}),
      error: s.error ? scrubPii(s.error).slice(0, 200) : undefined,
    })),
  };
}

export function scrubPii(text: string): string {
  return text
    .replace(/\b\d{3}-\d{2}-\d{4}\b/g, "[SSN]")
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z]{2,}\b/gi, "[EMAIL]");
}
