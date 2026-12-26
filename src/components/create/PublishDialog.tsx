"use client";

/**
 * "Pubblica": mette un sito della tela online, gratis, su <slug>.<dominio dei siti>
 * (API /api/sites). Ripubblicare con lo stesso indirizzo aggiorna il sito.
 */
import { useEffect, useRef, useState } from "react";
import { Check, Copy, ExternalLink, Globe, Loader2, X } from "@/components/icons";
import { t } from "@/lib/i18n/interpolate";
import type { CreateCopy } from "@/lib/i18n/create";
import { isValidSlug, slugify } from "@/lib/sites";
import type { BoardItem } from "@/lib/create/board";

type Site = { slug: string; url: string };
type Info = { domain: string | null; limit: number; sites: Site[] };
type ErrorKey = keyof CreateCopy["publish"]["errors"];

const focusRing = "focus-visible:outline-2 focus-visible:outline-[var(--accent-from)]";

export default function PublishDialog({
  item,
  copy,
  onClose,
  onPublished,
}: {
  item: BoardItem;
  copy: CreateCopy;
  onClose: () => void;
  onPublished: (slug: string) => void;
}) {
  const p = copy.publish;
  const ref = useRef<HTMLDialogElement>(null);
  const [info, setInfo] = useState<Info | null>(null);
  const [slug, setSlug] = useState(item.publishedSlug ?? slugify(item.title));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ErrorKey | null>(null);
  const [liveUrl, setLiveUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    ref.current?.showModal();
    fetch("/api/sites", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<Info>) : Promise.reject()))
      .then((data) => {
        setInfo(data);
        if (!data.domain) setError("not_configured");
      })
      .catch(() => setError("generic"));
  }, []);

  const mine = info?.sites.some((s) => s.slug === slug) ?? false;
  const valid = isValidSlug(slug);

  const publish = async () => {
    if (!valid) return setError("invalid_slug");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/sites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, title: item.title, html: item.content }),
      });
      const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error && data.error in p.errors ? (data.error as ErrorKey) : "generic");
        return;
      }
      setLiveUrl(data.url);
      setInfo((i) => (i && !mine ? { ...i, sites: [...i.sites, { slug, url: data.url! }] } : i));
      onPublished(slug);
    } catch {
      setError("generic");
    } finally {
      setBusy(false);
    }
  };

  const copyLink = async () => {
    if (!liveUrl) return;
    await navigator.clipboard.writeText(liveUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      aria-labelledby="publish-title"
      className="m-auto w-[min(460px,calc(100vw-32px))] rounded-2xl border border-[var(--line)] bg-[var(--card)] p-0 text-[var(--txt)] shadow-2xl backdrop:bg-[#0B0F1A]/40"
    >
      <div className="flex items-center gap-2 border-b border-[var(--line)] px-5 py-4">
        <Globe className="h-4 w-4 text-[var(--accent-from)]" />
        <h2 id="publish-title" className="text-sm font-semibold">{p.title}</h2>
        <button type="button" onClick={() => ref.current?.close()} aria-label={copy.close} title={copy.close} className={`ml-auto grid h-7 w-7 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-tint)] hover:text-[var(--txt)] ${focusRing}`}>
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-4 px-5 py-4">
        <p className="text-sm text-[var(--muted)]">{p.intro}</p>

        {!info && !error ? (
          <p className="flex items-center gap-2 text-sm text-[var(--muted)]">
            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
            {p.loading}
          </p>
        ) : info?.domain ? (
          <label className="block">
            <span className="text-xs font-medium text-[var(--muted)]">{p.nameLabel}</span>
            <div className="mt-1 flex items-center rounded-xl border border-[var(--line)] focus-within:border-[var(--accent-from)]">
              <input
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
                  setError(null);
                  setLiveUrl(null);
                }}
                maxLength={32}
                spellCheck={false}
                aria-invalid={!valid}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 font-mono text-sm outline-none"
              />
              <span className="shrink-0 pr-3 font-mono text-sm text-[var(--muted)]">.{info.domain}</span>
            </div>
            <span className="mt-1.5 block text-xs text-[var(--muted)]">
              {t(p.used, { n: info.sites.length, limit: info.limit })}
            </span>
          </label>
        ) : null}

        {error && (
          <p role="alert" className="text-sm text-red-500">
            {t(p.errors[error], { limit: info?.limit ?? 0 })}
          </p>
        )}

        {liveUrl && (
          <div className="rounded-xl border border-[var(--line)] bg-[var(--surface-tint-soft)] p-3">
            <p className="text-xs font-medium text-[var(--muted)]">{p.live}</p>
            <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="mt-1 block truncate font-mono text-sm text-[var(--accent-from)] underline underline-offset-2">
              {liveUrl}
            </a>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => void copyLink()} className={`flex h-8 items-center gap-1.5 rounded-lg border border-[var(--line)] px-2.5 text-[13px] hover:bg-[var(--surface-tint)] ${focusRing}`}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? p.copied : p.copy}
              </button>
              <a href={liveUrl} target="_blank" rel="noopener noreferrer" className={`flex h-8 items-center gap-1.5 rounded-lg border border-[var(--line)] px-2.5 text-[13px] hover:bg-[var(--surface-tint)] ${focusRing}`}>
                <ExternalLink className="h-4 w-4" />
                {p.openSite}
              </a>
            </div>
          </div>
        )}
      </div>

      {info?.domain && (
        <div className="flex justify-end gap-2 border-t border-[var(--line)] px-5 py-3">
          <button type="button" onClick={() => ref.current?.close()} className={`h-9 rounded-xl px-3.5 text-sm text-[var(--muted)] hover:bg-[var(--surface-tint)] hover:text-[var(--txt)] ${focusRing}`}>
            {copy.close}
          </button>
          <button
            type="button"
            onClick={() => void publish()}
            disabled={busy || !valid}
            className={`flex h-9 items-center gap-2 rounded-xl bg-[var(--accent-from)] px-4 text-sm font-medium text-[#FFFFFF] transition-opacity disabled:opacity-50 ${focusRing} focus-visible:outline-offset-2`}
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />}
            {busy ? p.working : mine ? p.update : p.submit}
          </button>
        </div>
      )}
    </dialog>
  );
}
