// Shared in-memory vector store (per-tenant). Production swaps to FAISS/Chroma/pgvector.

export interface VectorDoc {
  id: string;
  tenantId: string;
  agentId: string;
  text: string;
  embedding: number[];
  meta: { docId: string; source: string; page?: number; chunkIndex: number; createdAt: string };
}

export function cosine(a: number[], b: number[]): number {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i]*b[i]; na += a[i]*a[i]; nb += b[i]*b[i]; }
  const d = Math.sqrt(na)*Math.sqrt(nb);
  return d === 0 ? 0 : dot / d;
}

export class VectorStore {
  private docs: VectorDoc[] = [];
  add(d: VectorDoc) { this.docs.push(d); }
  removeByDoc(tenantId: string, agentId: string, docId: string) {
    this.docs = this.docs.filter((d) => !(d.tenantId === tenantId && d.agentId === agentId && d.meta.docId === docId));
  }
  search(tenantId: string, agentId: string, queryEmb: number[], topK: number, minSim: number) {
    return this.docs
      .filter((d) => d.tenantId === tenantId && d.agentId === agentId)
      .map((d) => ({ doc: d, score: cosine(queryEmb, d.embedding) }))
      .filter((r) => r.score >= minSim)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }
  size() { return this.docs.length; }
}

// Singleton per process (swap with persistent store in prod).
export const defaultVectorStore = new VectorStore();
