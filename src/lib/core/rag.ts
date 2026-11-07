// Shared RAG core. Agents configure; never reimplement.

export interface RagChunk {
  tenantId: string;
  agentId: string;
  docId: string;
  source: string;
  page?: number;
  chunkIndex: number;
  text: string;
  embedding?: number[];
  createdAt: string;
}

export interface RagRetrievalResult {
  chunk: RagChunk;
  score: number;
}

export interface RagQuery {
  tenantId: string;
  agentId: string;
  query: string;
  topK: number;
  minSimilarity: number;
}

export interface RagRetriever {
  retrieve(q: RagQuery): Promise<RagRetrievalResult[]>;
}

/** Normalize prompt for cache/exact keys. */
export function normalizePrompt(input: string): string {
  return input.trim().toLowerCase().replace(/\s+/g, " ");
}

/** Chunk text into overlapping windows. */
export function chunkText(text: string, size = 500, overlap = 50): string[] {
  const clean = text.replace(/\r\n/g, "\n").trim();
  if (clean.length <= size) return clean ? [clean] : [];
  const out: string[] = [];
  let i = 0;
  while (i < clean.length) {
    out.push(clean.slice(i, i + size));
    i += size - overlap;
    if (i + overlap >= clean.length) break;
  }
  if (out[out.length - 1] !== clean.slice(Math.max(0, clean.length - size))) {
    const tail = clean.slice(Math.max(0, clean.length - size));
    if (tail && tail !== out[out.length - 1]) out.push(tail);
  }
  return out;
}

/** Build citation list from retrieval results. */
export function buildCitations(results: RagRetrievalResult[]): { doc: string; page?: number; chunk: number }[] {
  const seen = new Set<string>();
  const out: { doc: string; page?: number; chunk: number }[] = [];
  for (const r of results) {
    const key = `${r.chunk.docId}:${r.chunk.chunkIndex}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ doc: r.chunk.docId, page: r.chunk.page, chunk: r.chunk.chunkIndex });
  }
  return out;
}

/** Decide if retrieval is sufficient (anti-hallucination). */
export function hasSufficientContext(results: RagRetrievalResult[], minSimilarity: number): boolean {
  return results.length > 0 && results[0].score >= minSimilarity;
}
