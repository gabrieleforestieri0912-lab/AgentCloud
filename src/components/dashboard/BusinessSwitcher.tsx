"use client";

/**
 * Selettore dell'attività in alto a sinistra della dashboard (vedi
 * lib/businesses.ts): mostra l'attività attiva, permette di cambiarla e di
 * aggiungerne una. La prima è inclusa in ogni piano; dalla seconda serve il Pro.
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, Lock, Pencil, Plus } from "lucide-react";
import { businessInitials, writeActiveBusinessLocal, type Business } from "@/lib/businesses";
import { fetchBrain } from "@/lib/business-brain";
import { useLanguage } from "../LanguageProvider";

const COPY = {
  it: {
    add: "Aggiungi la tua attività",
    addAnother: "Aggiungi attività",
    proNeeded: "Con il piano Pro puoi gestire più attività",
    upgrade: "Passa a Pro",
    edit: "Modifica profilo",
    name: "Nome dell'attività",
    namePlaceholder: "Es. Studio Yoga Luna",
    website: "Sito (facoltativo)",
    websitePlaceholder: "www.tuosito.it",
    save: "Aggiungi",
    cancel: "Annulla",
    error: "Non sono riuscito a salvarla. Riprova.",
    menu: "Le tue attività",
  },
  en: {
    add: "Add your business",
    addAnother: "Add business",
    proNeeded: "With the Pro plan you can manage several businesses",
    upgrade: "Upgrade to Pro",
    edit: "Edit profile",
    name: "Business name",
    namePlaceholder: "e.g. Luna Yoga Studio",
    website: "Website (optional)",
    websitePlaceholder: "www.yoursite.com",
    save: "Add",
    cancel: "Cancel",
    error: "Couldn't save it. Try again.",
    menu: "Your businesses",
  },
};

type State = { businesses: Business[]; activeId: string | null; canAdd: boolean };

export default function BusinessSwitcher() {
  const { locale } = useLanguage();
  const t = locale === "it" ? COPY.it : COPY.en;
  const [state, setState] = useState<State | null>(null);
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const load = () =>
    fetch("/api/businesses", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: State | null) => {
        if (!data) return;
        setState(data);
        if (data.activeId) writeActiveBusinessLocal(data.activeId);
      })
      .catch(() => {});

  useEffect(() => {
    void load();
  }, []);

  // Chiusura al clic fuori o con Esc.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const active = state?.businesses.find((b) => b.id === state.activeId) ?? null;
  const hasAny = Boolean(state && state.businesses.length > 0);

  async function choose(id: string) {
    if (!state || id === state.activeId) return setOpen(false);
    setState({ ...state, activeId: id });
    writeActiveBusinessLocal(id);
    setOpen(false);
    await fetch("/api/businesses", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ activeId: id }),
    }).catch(() => {});
    void fetchBrain(id);
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(false);
    try {
      const res = await fetch("/api/businesses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, website }),
      });
      if (!res.ok) throw new Error("save failed");
      const data = (await res.json()) as { activeId: string };
      writeActiveBusinessLocal(data.activeId);
      setAdding(false);
      setName("");
      setWebsite("");
      setOpen(false);
      await load();
      void fetchBrain(data.activeId);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          if (!hasAny) setAdding(true);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex max-w-[16rem] items-center gap-2.5 rounded-full border border-line surface-glass-80 py-1 pe-3 ps-1 shadow-lg shadow-black/10 backdrop-blur-xl transition-colors hover:border-line-strong"
      >
        <span
          aria-hidden="true"
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold ${
            active ? "bg-brand-500 text-white" : "surface-tint text-[var(--ink-muted)]"
          }`}
        >
          {active ? businessInitials(active.name) : <Plus size={14} />}
        </span>
        <span className="truncate text-sm font-bold tracking-tight text-[var(--ink)]">
          {active ? active.name : t.add}
        </span>
        <ChevronDown size={14} aria-hidden="true" className="shrink-0 text-[var(--ink-muted)]" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t.menu}
          className="menu-panel absolute start-0 top-[calc(100%+8px)] z-modal w-[300px] overflow-hidden p-2 text-[var(--ink)]"
        >
          {hasAny && (
            <ul className="space-y-0.5">
              {state!.businesses.map((b) => (
                <li key={b.id}>
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={b.id === state!.activeId}
                    onClick={() => void choose(b.id)}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-start text-sm font-semibold hover:surface-tint-soft-hover"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-500/15 text-[11px] font-bold text-brand-300">
                      {businessInitials(b.name)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{b.name}</span>
                      {b.website && (
                        <span className="block truncate text-xs font-normal text-[var(--ink-faint)]">
                          {b.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                        </span>
                      )}
                    </span>
                    {b.id === state!.activeId && <Check size={15} className="shrink-0 text-brand-400" />}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {hasAny && active && (
            <Link
              href={`/dashboard/brain?project=${encodeURIComponent(active.id)}`}
              onClick={() => setOpen(false)}
              className="mt-1 flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-semibold text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
            >
              <Pencil size={14} aria-hidden="true" />
              {t.edit}
            </Link>
          )}

          <div className={hasAny ? "mt-1 border-t border-line pt-1" : ""}>
            {state && !state.canAdd ? (
              <div className="rounded-xl px-2.5 py-2">
                <p className="flex items-center gap-2 text-sm font-semibold text-[var(--ink-muted)]">
                  <Lock size={14} aria-hidden="true" />
                  {t.addAnother}
                  <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-[10px] font-bold text-brand-300">Pro</span>
                </p>
                <p className="mt-1 text-xs leading-5 text-[var(--ink-faint)]">{t.proNeeded}</p>
                <Link
                  href="/plans"
                  onClick={() => setOpen(false)}
                  className="mt-2 inline-flex rounded-full bg-brand-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-600"
                >
                  {t.upgrade}
                </Link>
              </div>
            ) : adding ? (
              <form onSubmit={(e) => void add(e)} className="space-y-2 p-1.5">
                <label className="block text-xs font-semibold text-[var(--ink-muted)]">
                  {t.name}
                  <input
                    autoFocus
                    required
                    minLength={2}
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t.namePlaceholder}
                    className="mt-1 h-9 w-full rounded-lg border border-line surface-tint px-2.5 text-sm text-[var(--ink)] outline-none focus:border-brand-400"
                  />
                </label>
                <label className="block text-xs font-semibold text-[var(--ink-muted)]">
                  {t.website}
                  <input
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder={t.websitePlaceholder}
                    className="mt-1 h-9 w-full rounded-lg border border-line surface-tint px-2.5 text-sm text-[var(--ink)] outline-none focus:border-brand-400"
                  />
                </label>
                {error && <p role="alert" className="text-xs text-amber-300">{t.error}</p>}
                <div className="flex justify-end gap-2 pt-1">
                  {hasAny && (
                    <button
                      type="button"
                      onClick={() => setAdding(false)}
                      className="rounded-full px-3 py-1.5 text-xs font-bold text-[var(--ink-muted)] hover:text-[var(--ink)]"
                    >
                      {t.cancel}
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={busy || name.trim().length < 2}
                    className="rounded-full bg-brand-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-600 disabled:opacity-50"
                  >
                    {t.save}
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-semibold text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
              >
                <Plus size={14} aria-hidden="true" />
                {t.addAnother}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
