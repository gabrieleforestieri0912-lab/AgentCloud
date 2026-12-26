"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, File, Folder } from "@/components/icons";

import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { onSandboxActivity, sandboxClient, type SandboxEntry } from "@/lib/workspace/sandbox-client";

type Copy = ChatToolsCopy["files"];

type Listing = { path: string; entries: SandboxEntry[] | null; error: "stopped" | "failed" | null };
type Preview = { path: string; content: string | null; truncated: boolean; binary: boolean; error: boolean };

/**
 * Pannello File: cartelle della sandbox con anteprima in sola lettura; sotto
 * (passato come `children`) gli Output della chat.
 */
export default function FilesView({
  conversationId,
  sandboxEnabled,
  copy,
  children,
}: {
  conversationId: string | null;
  sandboxEnabled: boolean;
  copy: Copy;
  children?: React.ReactNode;
}) {
  const [dir, setDir] = useState(".");
  const [listing, setListing] = useState<Listing | null>(null);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [openFile, setOpenFile] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => onSandboxActivity(() => setTick((t) => t + 1)), []);

  useEffect(() => {
    if (!conversationId || !sandboxEnabled) return;
    let alive = true;
    sandboxClient
      .files(conversationId, dir)
      .then((r) => alive && setListing({ path: dir, entries: r.entries, error: null }))
      .catch((e: { status?: number }) => alive && setListing({ path: dir, entries: null, error: e.status === 409 ? "stopped" : "failed" }));
    return () => {
      alive = false;
    };
  }, [conversationId, sandboxEnabled, dir, tick]);

  useEffect(() => {
    if (!openFile || !conversationId) return;
    let alive = true;
    sandboxClient
      .file(conversationId, openFile)
      .then((r) => alive && setPreview({ path: openFile, ...r, error: false }))
      .catch(() => alive && setPreview({ path: openFile, content: null, truncated: false, binary: false, error: true }));
    return () => {
      alive = false;
    };
  }, [openFile, conversationId]);

  if (openFile) {
    const p = preview?.path === openFile ? preview : null;
    return (
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="flex h-9 shrink-0 items-center gap-1 border-b border-line px-2">
          <button
            type="button"
            onClick={() => setOpenFile(null)}
            aria-label={copy.back}
            title={copy.back}
            className="flex h-7 w-7 items-center justify-center rounded-md text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
          >
            <ChevronLeft size={15} />
          </button>
          <span className="min-w-0 truncate font-mono text-xs text-[var(--ink)]">{openFile}</span>
        </div>
        <div className="min-h-0 flex-1 overflow-auto">
          {!p ? (
            <p className="p-4 text-xs text-[var(--ink-muted)]">{copy.loading}</p>
          ) : p.error ? (
            <p className="p-4 text-xs text-[var(--ink-muted)]">{copy.error}</p>
          ) : p.binary ? (
            <p className="p-4 text-xs text-[var(--ink-muted)]">{copy.binary}</p>
          ) : (
            <>
              <pre className="m-0 min-w-max p-3 font-mono text-[12px] leading-[1.55] text-[var(--ink)]">{p.content}</pre>
              {p.truncated && <p className="px-3 pb-3 text-[11px] text-[var(--ink-muted)]">{copy.truncated}</p>}
            </>
          )}
        </div>
      </div>
    );
  }

  const crumbs = dir === "." ? [] : dir.split("/");
  const current = listing?.path === dir ? listing : null;

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
      {sandboxEnabled && conversationId && (
        <section className="px-2 pt-3">
          <nav className="flex flex-wrap items-center gap-0.5 px-2 pb-1 text-xs" aria-label={copy.title}>
            <button type="button" onClick={() => setDir(".")} className="rounded px-1 font-semibold text-[var(--ink)] hover:surface-tint-soft-hover">
              workspace
            </button>
            {crumbs.map((part, i) => (
              <span key={i} className="flex items-center gap-0.5">
                <ChevronRight size={12} className="text-[var(--ink-muted)]" aria-hidden="true" />
                <button
                  type="button"
                  onClick={() => setDir(crumbs.slice(0, i + 1).join("/"))}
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
            <p className="px-2 py-3 text-xs text-[var(--ink-muted)]">{current.error === "stopped" ? copy.stopped : copy.error}</p>
          ) : current.entries?.length === 0 ? (
            <p className="px-2 py-3 text-xs text-[var(--ink-muted)]">{copy.empty}</p>
          ) : (
            <ul>
              {current.entries?.map((e) => (
                <li key={e.path}>
                  <button
                    type="button"
                    onClick={() => (e.dir ? setDir(e.path) : setOpenFile(e.path))}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-start hover:surface-tint-soft-hover"
                  >
                    {e.dir ? (
                      <Folder size={14} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                    ) : (
                      <File size={14} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                    )}
                    <span className="min-w-0 flex-1 truncate text-[13px] text-[var(--ink)]">{e.name}</span>
                    {!e.dir && <span className="shrink-0 text-[11px] tabular-nums text-[var(--ink-muted)]">{formatSize(e.size)}</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      {children && (
        <section className="mt-2 flex min-h-0 flex-1 flex-col border-t border-line">
          <h3 className="px-4 pb-1 pt-3 text-[11px] font-semibold text-[var(--ink-muted)]">{copy.outputs}</h3>
          {children}
        </section>
      )}
    </div>
  );
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
