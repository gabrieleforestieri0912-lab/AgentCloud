"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, File, Folder } from "@/components/icons";

import { highlightCode, loadHighlighter, type Highlighter } from "@/lib/code-highlight";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { languageForPath } from "@/lib/workspace/artifacts";
import { listFolder, readFolderFile, type FileEntry, type FileProblem } from "@/lib/workspace/folder-files";
import { onSandboxActivity, sandboxClient } from "@/lib/workspace/sandbox-client";
import type { DesktopFoldersBridge, DesktopLinkedFolder } from "@/types/desktop";

type Copy = ChatToolsCopy["files"];
type Place = "folder" | "sandbox";

type Listing = { path: string; entries: FileEntry[]; capped: boolean; error: "stopped" | "error" | null };
type Preview = { path: string; content: string | null; truncated: boolean; problem: FileProblem | null };

/** Da dove arrivano i file: la cartella del computer o la sandbox della chat. */
type Source = {
  root: string;
  list: (dir: string) => Promise<{ entries: FileEntry[]; capped: boolean }>;
  read: (path: string) => Promise<Omit<Preview, "path">>;
};

/**
 * Pannello File: cartella del computer collegata (app desktop) e cartelle
 * della sandbox, con anteprima in sola lettura; sotto (passato come
 * `children`) gli Output della chat.
 */
export default function FilesView({
  conversationId,
  sandboxEnabled,
  folders,
  folder,
  agentRunning,
  copy,
  children,
}: {
  conversationId: string | null;
  sandboxEnabled: boolean;
  folders: DesktopFoldersBridge | null;
  folder: DesktopLinkedFolder | null;
  /** A fine risposta la cartella si rilegge: l'agente può averla cambiata. */
  agentRunning: boolean;
  copy: Copy;
  children?: React.ReactNode;
}) {
  const [dirs, setDirs] = useState<Record<Place, string>>({ folder: ".", sandbox: "." });
  const [open, setOpen] = useState<{ place: Place; path: string } | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => onSandboxActivity(() => setTick((t) => t + 1)), []);

  const folderId = folder?.id;
  const folderName = folder?.name;
  const folderSource = useMemo<Source | null>(
    () =>
      folders && folderId && folderName
        ? { root: folderName, list: (dir) => listFolder(folders, folderId, dir), read: (path) => readFolderFile(folders, folderId, path) }
        : null,
    [folders, folderId, folderName],
  );
  const sandboxSource = useMemo<Source | null>(
    () =>
      sandboxEnabled && conversationId
        ? {
            root: "workspace",
            list: async (dir) => ({
              capped: false,
              entries: (await sandboxClient.files(conversationId, dir)).entries.map((e) => ({ ...e, size: e.dir ? null : formatSize(e.size) })),
            }),
            read: async (path) => {
              const r = await sandboxClient.file(conversationId, path);
              return { content: r.content, truncated: r.truncated, problem: r.binary ? "binary" : null };
            },
          }
        : null,
    [sandboxEnabled, conversationId],
  );
  const sources: Record<Place, Source | null> = { folder: folderSource, sandbox: sandboxSource };
  const refresh: Record<Place, unknown> = { folder: agentRunning, sandbox: tick };

  const openSource = open && sources[open.place];
  if (open && openSource) {
    return <FilePreview source={openSource} path={open.path} refresh={refresh[open.place]} copy={copy} onBack={() => setOpen(null)} />;
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      {(["folder", "sandbox"] as const).map((place) => {
        const source = sources[place];
        return (
          source && (
            <FileList
              key={place}
              source={source}
              dir={dirs[place]}
              refresh={refresh[place]}
              copy={copy}
              onDir={(dir) => setDirs((d) => ({ ...d, [place]: dir }))}
              onFile={(path) => setOpen({ place, path })}
            />
          )
        );
      })}
      {children && (
        <section className="mt-2 flex min-h-64 flex-1 flex-col border-t border-line">
          <h3 className="px-4 pb-1 pt-3 text-[11px] font-semibold text-[var(--ink-muted)]">{copy.outputs}</h3>
          {children}
        </section>
      )}
    </div>
  );
}

function FileList({
  source,
  dir,
  refresh,
  copy,
  onDir,
  onFile,
}: {
  source: Source;
  dir: string;
  refresh: unknown;
  copy: Copy;
  onDir: (dir: string) => void;
  onFile: (path: string) => void;
}) {
  const [listing, setListing] = useState<Listing | null>(null);

  useEffect(() => {
    let alive = true;
    source
      .list(dir)
      .then((r) => alive && setListing({ path: dir, ...r, error: null }))
      .catch((e: { status?: number }) => alive && setListing({ path: dir, entries: [], capped: false, error: e.status === 409 ? "stopped" : "error" }));
    return () => {
      alive = false;
    };
  }, [source, dir, refresh]);

  const crumbs = dir === "." ? [] : dir.split("/");
  const current = listing?.path === dir ? listing : null;

  return (
    <section className="shrink-0 px-2 pt-3">
      <nav className="flex flex-wrap items-center gap-0.5 px-2 pb-1 text-xs" aria-label={source.root}>
        <button type="button" onClick={() => onDir(".")} className="rounded px-1 font-semibold text-[var(--ink)] hover:surface-tint-soft-hover">
          {source.root}
        </button>
        {crumbs.map((part, i) => (
          <span key={i} className="flex items-center gap-0.5">
            <ChevronRight size={12} className="text-[var(--ink-muted)]" aria-hidden="true" />
            <button
              type="button"
              onClick={() => onDir(crumbs.slice(0, i + 1).join("/"))}
              className="rounded px-1 text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
            >
              {part}
            </button>
          </span>
        ))}
      </nav>
      {!current ? (
        <p className="px-2 py-3 text-xs text-[var(--ink-muted)]">{copy.loading}</p>
      ) : current.error ? (
        <p className="px-2 py-3 text-xs text-[var(--ink-muted)]">{copy[current.error]}</p>
      ) : current.entries.length === 0 ? (
        <p className="px-2 py-3 text-xs text-[var(--ink-muted)]">{copy.empty}</p>
      ) : (
        <ul>
          {current.entries.map((e) => (
            <li key={e.path}>
              <button
                type="button"
                onClick={() => (e.dir ? onDir(e.path) : onFile(e.path))}
                className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-start hover:surface-tint-soft-hover"
              >
                {e.dir ? (
                  <Folder size={14} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                ) : (
                  <File size={14} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                )}
                <span className="min-w-0 flex-1 truncate text-[13px] text-[var(--ink)]">{e.name}</span>
                {e.size && <span className="shrink-0 text-[11px] tabular-nums text-[var(--ink-muted)]">{e.size}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {current?.capped && <p className="px-2 py-2 text-[11px] text-[var(--ink-muted)]">{copy.capped}</p>}
    </section>
  );
}

function FilePreview({ source, path, refresh, copy, onBack }: { source: Source; path: string; refresh: unknown; copy: Copy; onBack: () => void }) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [hljs, setHljs] = useState<Highlighter | null>(null);

  useEffect(() => {
    void loadHighlighter().then(setHljs);
  }, []);

  useEffect(() => {
    let alive = true;
    source
      .read(path)
      .then((r) => alive && setPreview({ path, ...r }))
      .catch(() => alive && setPreview({ path, content: null, truncated: false, problem: "error" }));
    return () => {
      alive = false;
    };
  }, [source, path, refresh]);

  const p = preview?.path === path ? preview : null;
  const language = languageForPath(path);
  const html = hljs && language && p?.content ? highlightCode(hljs, language, p.content) : null;
  const pre = "m-0 min-w-max p-3 font-mono text-[12px] leading-[1.55] text-[var(--ink)]";

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-line px-2">
        <button
          type="button"
          onClick={onBack}
          aria-label={copy.back}
          title={copy.back}
          className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
        >
          <ChevronLeft size={15} />
        </button>
        <span className="min-w-0 truncate font-mono text-xs text-[var(--ink)]" title={path}>
          {path}
        </span>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        {!p ? (
          <p className="p-4 text-xs text-[var(--ink-muted)]">{copy.loading}</p>
        ) : p.problem ? (
          <p className="p-4 text-xs text-[var(--ink-muted)]">{copy[p.problem]}</p>
        ) : (
          <>
            {html ? (
              <pre className={pre}>
                <code className="hljs" dangerouslySetInnerHTML={{ __html: html }} />
              </pre>
            ) : (
              <pre className={pre}>{p.content}</pre>
            )}
            {p.truncated && <p className="px-3 pb-3 text-[11px] text-[var(--ink-muted)]">{copy.truncated}</p>}
          </>
        )}
      </div>
    </div>
  );
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
