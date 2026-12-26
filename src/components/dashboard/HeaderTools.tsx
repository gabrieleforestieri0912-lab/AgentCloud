"use client";

/**
 * Strumenti dell'header della dashboard: ricerca (anche con Ctrl+K / ⌘K),
 * invito per gli amici e "Serve aiuto?".
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Copy, CornerDownLeft, MessageCircleQuestion, Search, X } from "@/components/icons";
import { t as fill } from "@/lib/i18n/interpolate";
import { useLanguage } from "../LanguageProvider";
import { GiftIcon, GiftScene } from "./GiftArt";

export type SearchItem = { href: string; label: string };

const iconButton =
  "touch-target relative flex h-8 w-8 items-center justify-center rounded-full text-[var(--ink-muted)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]";

export function HeaderSearch({ items }: { items: SearchItem[] }) {
  const { dict } = useLanguage();
  const t = dict.headerTools;
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);

  const all = useMemo(() => [{ href: "/chat", label: t.newChat }, ...items, { href: "/help", label: t.helpCenter }], [items, t]);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? all.filter((i) => i.label.toLowerCase().includes(q)) : all;
  }, [all, query]);

  // Ctrl+K / ⌘K apre la ricerca da qualsiasi pagina della dashboard.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const close = () => {
    setOpen(false);
    setQuery("");
    setIndex(0);
  };
  const go = (href: string) => {
    close();
    router.push(href);
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={t.search} title={`${t.search} (Ctrl+K)`} className={iconButton}>
        <Search size={17} />
      </button>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-modal flex items-start justify-center p-4 pt-[12vh]" role="dialog" aria-modal="true" aria-label={t.search}>
            <div className="absolute inset-0 overlay-mid backdrop-blur-sm" onClick={close} />
            <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-line surface-raised shadow-2xl">
              <div className="flex items-center gap-2 border-b border-line px-4">
                <Search size={16} aria-hidden="true" className="shrink-0 text-[var(--ink-faint)]" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setIndex(0);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") close();
                    else if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setIndex((i) => Math.min(i + 1, results.length - 1));
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setIndex((i) => Math.max(i - 1, 0));
                    } else if (e.key === "Enter" && results[index]) {
                      e.preventDefault();
                      go(results[index].href);
                    }
                  }}
                  placeholder={t.searchPlaceholder}
                  aria-label={t.searchPlaceholder}
                  className="h-12 min-w-0 flex-1 bg-transparent text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)]"
                />
                <button type="button" onClick={close} aria-label="Esc" className={iconButton}>
                  <X size={14} />
                </button>
              </div>
              <ul className="max-h-[50vh] overflow-y-auto p-2" role="listbox">
                {results.length === 0 ? (
                  <li className="px-3 py-6 text-center text-sm text-[var(--ink-faint)]">{t.noResults}</li>
                ) : (
                  results.map((item, i) => (
                    <li key={`${item.href}-${item.label}`} role="option" aria-selected={i === index}>
                      <button
                        type="button"
                        onMouseEnter={() => setIndex(i)}
                        onClick={() => go(item.href)}
                        className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-start text-sm font-semibold ${
                          i === index ? "surface-tint-soft-hover text-[var(--ink)]" : "text-[var(--ink-muted)]"
                        }`}
                      >
                        {item.label}
                        {i === index && <CornerDownLeft size={13} aria-hidden="true" className="text-[var(--ink-faint)]" />}
                      </button>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export function InviteButton() {
  const { dict } = useLanguage();
  const t = dict.headerTools;
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState<string | null>(null);
  // Crediti per invito: valgono solo durante la prova (null = niente da promettere).
  const [perReferral, setPerReferral] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || code !== null) return;
    void fetch("/api/agent/limit", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { inviteCode?: string | null; bonus?: { perReferral?: number }; trial?: object | null; onFreePlan?: boolean } | null) => {
        if (data?.inviteCode) setCode(data.inviteCode);
        if (data?.trial && !data.onFreePlan && data.bonus?.perReferral) setPerReferral(data.bonus.perReferral);
      })
      .catch(() => {});
  }, [open, code]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      rootRef.current?.querySelector("button")?.focus();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const link = typeof window !== "undefined" ? `${window.location.origin}/signup${code ? `?ref=${encodeURIComponent(code)}` : ""}` : "";

  return (
    <div ref={rootRef} className="sm:relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-label={t.invite} title={t.invite} aria-expanded={open} className={iconButton}>
        <GiftIcon />
      </button>
      {open && (
        <div role="dialog" aria-label={t.invite} className="menu-panel absolute end-0 top-[calc(100%+8px)] z-modal w-[330px] !bg-[var(--card)] overflow-hidden max-sm:w-[calc(100vw-2rem)] text-[var(--ink)]">
          <GiftScene />
          <div className="px-5 pb-4 pt-4">
            <p className="text-lg font-bold leading-tight">{t.invite}</p>
            <p className="mt-1.5 text-sm leading-snug text-[var(--ink-muted)]">{code && perReferral ? fill(t.inviteText, { n: perReferral }) : t.inviteNoCode}</p>
          </div>
          {/* Il tagliando da staccare: due intagli ai lati e la linea tratteggiata. */}
          <div className="relative border-t-2 border-dashed border-line px-5 py-4 before:absolute before:-start-2.5 before:-top-2.5 before:h-5 before:w-5 before:rounded-full before:bg-[var(--surface)] after:absolute after:-end-2.5 after:-top-2.5 after:h-5 after:w-5 after:rounded-full after:bg-[var(--surface)]">
            <p className="truncate text-xs text-[var(--ink-muted)]" dir="ltr">{link.replace(/^https?:\/\//, "")}</p>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard.writeText(link).then(() => setCopied(true)).catch(() => {});
              }}
              className="mt-2.5 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-brand-600 text-sm font-bold text-white transition-colors hover:bg-brand-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            >
              {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              <span aria-live="polite">{copied ? t.copied : t.copy}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function HelpLink() {
  const { dict } = useLanguage();
  const t = dict.headerTools;
  return (
    <Link
      href="/help"
      className="hidden items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-semibold text-[var(--ink-muted)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)] sm:inline-flex"
    >
      <MessageCircleQuestion size={16} aria-hidden="true" />
      {t.help}
    </Link>
  );
}
