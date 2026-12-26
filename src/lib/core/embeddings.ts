// Embedding provider condiviso dal pilastro RAG.
//
// Produzione: endpoint OpenAI-compatibile (`/embeddings`) configurato via env.
// Dev/test: provider deterministico a hash, così ingest e retrieval restano
// esercitabili senza chiavi e senza rete. Il provider attivo è UNO solo per
// processo: mescolare dimensioni diverse renderebbe il coseno senza senso.
//
// Nessuna chiave o testo viene loggato da questo modulo.

export interface EmbeddingProvider {
  /** Identità stabile (provider + modello), utile per debug e versioning. */
  readonly id: string;
  readonly dimensions: number;
  embed(texts: string[]): Promise<number[][]>;
}

const DEFAULT_HASH_DIM = 256;

/**
 * Provider deterministico: token hashati in un vettore normalizzato.
 * Non è semantico come un modello vero, ma è stabile e riproducibile: gli
 * stessi testi producono gli stessi vettori su ogni processo.
 */
export class HashingEmbeddingProvider implements EmbeddingProvider {
  readonly id = "hash";
  readonly dimensions: number;

  constructor(dimensions = DEFAULT_HASH_DIM) {
    this.dimensions = dimensions;
  }

  async embed(texts: string[]): Promise<number[][]> {
    return texts.map((text) => hashEmbedding(text, this.dimensions));
  }
}

function hashEmbedding(text: string, dim: number): number[] {
  const vec = new Array<number>(dim).fill(0);
  const tokens = text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  for (const token of tokens) {
    let h = 2166136261;
    for (let i = 0; i < token.length; i++) {
      h ^= token.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    const idx = (h >>> 0) % dim;
    vec[idx] += 1;
  }
  let norm = 0;
  for (const v of vec) norm += v * v;
  norm = Math.sqrt(norm);
  if (norm === 0) return vec;
  return vec.map((v) => v / norm);
}

type OpenAIEmbeddingResponse = {
  data?: { embedding?: number[]; index?: number }[];
};

export class OpenAIEmbeddingProvider implements EmbeddingProvider {
  readonly id: string;
  readonly dimensions: number;
  private readonly baseUrl: string;
  private readonly apiKey: string;
  private readonly model: string;

  constructor(opts: {
    baseUrl: string;
    apiKey: string;
    model: string;
    dimensions?: number;
  }) {
    this.baseUrl = opts.baseUrl.replace(/\/$/, "");
    this.apiKey = opts.apiKey;
    this.model = opts.model;
    this.dimensions = opts.dimensions ?? 1536;
    this.id = `openai:${opts.model}`;
  }

  async embed(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20_000);
    try {
      const res = await fetch(`${this.baseUrl}/embeddings`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({ model: this.model, input: texts }),
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new Error(`embedding request failed (${res.status})`);
      }
      const json = (await res.json()) as OpenAIEmbeddingResponse;
      const rows = json.data ?? [];
      const out = new Array<number[] | undefined>(texts.length);
      rows.forEach((row, i) => {
        const index = typeof row.index === "number" ? row.index : i;
        if (Array.isArray(row.embedding)) out[index] = row.embedding;
      });
      if (out.some((v) => !Array.isArray(v) || v.length === 0)) {
        throw new Error("embedding response incomplete");
      }
      return out as number[][];
    } finally {
      clearTimeout(timeout);
    }
  }
}

function envAny(...names: string[]): string | undefined {
  for (const name of names) {
    const value = process.env[name];
    if (value && value.trim()) return value.trim();
  }
  return undefined;
}

/**
 * Provider effettivo. `EMBEDDINGS_PROVIDER=hash|openai` forza una scelta;
 * altrimenti si usa OpenAI quando c'è una chiave dedicata, hash senza. La
 * chiave della chat (XT_*, LLM_*) non vale: quel fornitore non ha `/embeddings`
 * e ogni caricamento fallirebbe con 404.
 */
export function getEmbeddingProvider(): EmbeddingProvider {
  const forced = (process.env.EMBEDDINGS_PROVIDER ?? "").trim().toLowerCase();
  if (forced === "hash") return new HashingEmbeddingProvider();

  const apiKey = envAny(
    "EMBEDDINGS_API_KEY",
    "OPENAI_API_KEY",
  );
  if (forced === "openai" || apiKey) {
    if (!apiKey) {
      throw new Error("EMBEDDINGS_PROVIDER=openai but no embedding API key is set");
    }
    const baseUrl =
      envAny("EMBEDDINGS_API_BASE", "OPENAI_API_BASE") ??
      "https://api.openai.com/v1";
    const model = envAny("EMBEDDINGS_MODEL") ?? "text-embedding-3-small";
    const dims = Number(envAny("EMBEDDINGS_DIMENSIONS") ?? "") || 1536;
    return new OpenAIEmbeddingProvider({ baseUrl, apiKey, model, dimensions: dims });
  }
  return new HashingEmbeddingProvider();
}
