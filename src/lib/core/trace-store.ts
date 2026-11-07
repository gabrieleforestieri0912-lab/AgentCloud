// Trace store dei pilastri: persistente su Supabase, con retention.
//
// Ogni trace viene sanitizzato prima della scrittura (`sanitizeTrace`): le
// chiavi che sembrano segreti diventano [REDACTED], le email/SSN diventano
// placeholder e le stringhe sono troncate. Il DB non vede mai token o PII
// evidenti, anche se un chiamante passa attributi sbagliati.

import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import { sanitizeTrace, type Trace } from "./tracing";

export interface TraceStore {
  record(trace: Trace): Promise<void>;
  getTraces(tenantId: string, limit?: number): Promise<Trace[]>;
  clear(tenantId: string): Promise<void>;
}

export function traceRetentionDays(): number {
  const raw = Number(process.env.TRACE_RETENTION_DAYS ?? "30");
  return Number.isFinite(raw) && raw > 0 ? Math.min(raw, 365) : 30;
}

const MAX_IN_MEMORY_PER_TENANT = 200;

/** Store in memoria per dev/test, con retention a tempo e a conteggio. */
export class InMemoryTraceStore implements TraceStore {
  private store = new Map<string, Trace[]>();
  constructor(
    private readonly retentionDays: number = traceRetentionDays(),
    private readonly maxPerTenant: number = MAX_IN_MEMORY_PER_TENANT,
  ) {}

  private prune(tenantId: string): Trace[] {
    const cutoff = Date.now() - this.retentionDays * 24 * 60 * 60 * 1000;
    const arr = (this.store.get(tenantId) ?? []).filter(
      (t) => new Date(t.startedAt).getTime() >= cutoff,
    );
    const trimmed = arr.slice(-this.maxPerTenant);
    this.store.set(tenantId, trimmed);
    return trimmed;
  }

  async record(trace: Trace): Promise<void> {
    const safe = sanitizeTrace(trace);
    const arr = this.prune(safe.tenantId);
    arr.push(safe);
    if (arr.length > this.maxPerTenant) arr.shift();
    this.store.set(safe.tenantId, arr);
  }

  async getTraces(tenantId: string, limit = 50): Promise<Trace[]> {
    return this.prune(tenantId).slice(-limit).reverse();
  }

  async clear(tenantId: string): Promise<void> {
    this.store.delete(tenantId);
  }
}

type TraceRow = {
  trace_id: string;
  tenant_id: string;
  agent_id: string;
  started_at: string;
  spans: unknown;
};

/** Store di produzione su Supabase. */
export class SupabaseTraceStore implements TraceStore {
  constructor(
    private readonly db: SupabaseClient,
    private readonly retentionDays: number = traceRetentionDays(),
  ) {}

  async record(trace: Trace): Promise<void> {
    const safe = sanitizeTrace(trace);
    const { error } = await this.db.from("agent_traces").upsert(
      {
        trace_id: safe.traceId,
        tenant_id: safe.tenantId,
        agent_id: safe.agentId,
        started_at: safe.startedAt,
        spans: safe.spans,
      },
      { onConflict: "trace_id" },
    );
    if (error) {
      throw new Error(`trace store write failed: ${error.message}`);
    }
    await this.cleanup(safe.tenantId);
  }

  private async cleanup(tenantId: string): Promise<void> {
    const cutoff = new Date(
      Date.now() - this.retentionDays * 24 * 60 * 60 * 1000,
    ).toISOString();
    try {
      await this.db
        .from("agent_traces")
        .delete()
        .eq("tenant_id", tenantId)
        .lt("started_at", cutoff);
    } catch {
      // Retention best-effort: un cleanup fallito non perde il trace appena scritto.
    }
  }

  async getTraces(tenantId: string, limit = 50): Promise<Trace[]> {
    const safeLimit = Math.min(Math.max(limit, 1), 500);
    const { data, error } = await this.db
      .from("agent_traces")
      .select("trace_id, tenant_id, agent_id, started_at, spans")
      .eq("tenant_id", tenantId)
      .order("started_at", { ascending: false })
      .limit(safeLimit);
    if (error || !data) return [];
    return (data as TraceRow[]).map((row) => ({
      traceId: row.trace_id,
      tenantId: row.tenant_id,
      agentId: row.agent_id,
      startedAt: row.started_at,
      spans: Array.isArray(row.spans) ? (row.spans as Trace["spans"]) : [],
    }));
  }

  async clear(tenantId: string): Promise<void> {
    await this.db.from("agent_traces").delete().eq("tenant_id", tenantId);
  }
}

let memoryStore: InMemoryTraceStore | null = null;

export function getTraceStore(): TraceStore {
  const db = createAdminClient();
  if (db) return new SupabaseTraceStore(db);
  memoryStore ??= new InMemoryTraceStore();
  return memoryStore;
}

// Wrapper storici: la route /api/traces li usa con await.
export async function recordTrace(trace: Trace): Promise<void> {
  await getTraceStore().record(trace);
}

export async function getTraces(tenantId: string, limit = 50): Promise<Trace[]> {
  return getTraceStore().getTraces(tenantId, limit);
}

export async function clearTraces(tenantId: string): Promise<void> {
  await getTraceStore().clear(tenantId);
}
