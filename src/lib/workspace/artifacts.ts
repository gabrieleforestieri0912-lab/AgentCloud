/**
 * Output e artefatti del workspace: ogni file che l'agente scrive nella
 * cartella e ogni report dei sotto-agenti, raccolti e versionati (v1, v2…)
 * per la scheda "Output" del pannello.
 *
 * shortcut: vive in memoria (si perde ricaricando la pagina); se servirà
 * ritrovarli tra le sessioni, salvarli per conversazione nel database.
 */
import { useSyncExternalStore } from "react";

export type ArtifactKind = "file" | "report";

export type ArtifactVersion = {
  version: number;
  content: string;
  /** "main" o l'id del sotto-agente che l'ha prodotto. */
  agent: string;
  createdAt: number;
};

export type Artifact = {
  /** "file:<folderId>:<path>" o "report:<id>". */
  key: string;
  kind: ArtifactKind;
  title: string;
  /** Percorso nella cartella (solo file). */
  path: string | null;
  folderId: string | null;
  /** Scritto nella copia sandbox: va applicato alla cartella. */
  sandbox: boolean;
  versions: ArtifactVersion[];
  updatedAt: number;
};

const MAX_ARTIFACTS = 60;
const MAX_VERSIONS = 20;
const MAX_CONTENT = 500_000;

let artifacts: Artifact[] = [];
const listeners = new Set<() => void>();

function publish(next: Artifact[]): void {
  artifacts = next;
  for (const l of listeners) l();
}

export function recordArtifact(input: {
  key: string;
  kind: ArtifactKind;
  title: string;
  content: string;
  agent?: string;
  path?: string | null;
  folderId?: string | null;
  sandbox?: boolean;
}): void {
  const content = input.content.slice(0, MAX_CONTENT);
  const existing = artifacts.find((a) => a.key === input.key);
  const last = existing?.versions.at(-1);
  if (last && last.content === content) return;
  const version: ArtifactVersion = {
    version: (last?.version ?? 0) + 1,
    content,
    agent: input.agent ?? "main",
    createdAt: Date.now(),
  };
  const next: Artifact = {
    key: input.key,
    kind: input.kind,
    title: input.title,
    path: input.path ?? existing?.path ?? null,
    folderId: input.folderId ?? existing?.folderId ?? null,
    sandbox: input.sandbox ?? existing?.sandbox ?? false,
    versions: [...(existing?.versions ?? []), version].slice(-MAX_VERSIONS),
    updatedAt: version.createdAt,
  };
  publish([next, ...artifacts.filter((a) => a.key !== input.key)].slice(0, MAX_ARTIFACTS));
}

/** Dopo "Applica alla cartella": i file di quella cartella non sono più in sandbox. */
export function markApplied(folderId: string, path?: string): void {
  publish(artifacts.map((a) => (a.folderId === folderId && (!path || a.path === path) ? { ...a, sandbox: false } : a)));
}

export function subscribeArtifacts(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getArtifacts(): Artifact[] {
  return artifacts;
}

const EMPTY: Artifact[] = [];
export function useArtifacts(): Artifact[] {
  return useSyncExternalStore(subscribeArtifacts, getArtifacts, () => EMPTY);
}

export function resetArtifactsForTests(): void {
  publish([]);
}

/** Linguaggio per l'evidenziazione, dall'estensione del file. */
export function languageForPath(path: string | null): string | undefined {
  const ext = path?.split(".").pop()?.toLowerCase();
  const map: Record<string, string> = {
    ts: "typescript", tsx: "typescript", js: "javascript", jsx: "javascript", mjs: "javascript", cjs: "javascript",
    py: "python", rb: "ruby", go: "go", rs: "rust", java: "java", kt: "kotlin", swift: "swift", php: "php",
    cs: "csharp", c: "c", h: "c", cpp: "cpp", css: "css", scss: "scss", html: "xml", xml: "xml", svg: "xml",
    json: "json", yml: "yaml", yaml: "yaml", md: "markdown", sh: "bash", sql: "sql", toml: "ini",
  };
  return ext ? map[ext] : undefined;
}
