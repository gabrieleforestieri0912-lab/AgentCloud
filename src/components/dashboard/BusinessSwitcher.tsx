"use client";

/**
 * Selettore dell'attività in alto a sinistra della dashboard (vedi
 * lib/businesses.ts): mostra l'attività attiva, permette di cambiarla e di
 * aggiungerne una. La prima è inclusa in ogni piano; dalla seconda serve il Pro.
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, Globe, Lock, Pencil, Plus } from "@/components/icons";
import { writeActiveBusinessLocal, type Business } from "@/lib/businesses";
import { fetchBrain } from "@/lib/business-brain";
import { useLanguage } from "../LanguageProvider";

type State = { businesses: Business[]; activeId: string | null; canAdd: boolean };

/** Logo del sito dell'attività; finché non arriva, o se manca, il mappamondo come nel browser. */
function BusinessLogo({ business }: { business: Business }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <span
      aria-hidden="true"
      className={`flex h-7 w-7 shrink-0 items-center justify-center overflow-hidden rounded-lg ${
        loaded ? "bg-white" : "surface-tint text-[var(--ink-muted)]"
      }`}
    >
      {!loaded && <Globe size={16} />}
      {business.website && (
        // eslint-disable-next-line @next/next/no-img-element -- logo di siti terzi, dimensione fissa
        <img
          // `v` cambia con il sito: la cache del browser non mostra il logo vecchio.
          src={`/api/businesses/logo?id=${business.id}&v=${encodeURIComponent(business.website)}`}
          alt=""
          width={28}
          height={28}
          onLoad={() => setLoaded(true)}
          className={loaded ? "h-full w-full object-contain" : "hidden"}
        />
      )}
    </span>
  );
}

export default function BusinessSwitcher() {
  const { dict } = useLanguage();
  const t = dict.businessSwitcher;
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
        aria-label={active ? active.name : t.add}
        className={`touch-target flex max-w-[16rem] items-center gap-2.5 rounded-full border border-line surface-glass-80 py-1 pe-3 ps-1 shadow-lg shadow-black/10 backdrop-blur-xl transition-colors hover:border-line-strong ${
          // Finché non si sa se c'è un'attività, "Aggiungi" lampeggerebbe anche a chi ne ha già una.
          state ? "" : "[&>span]:opacity-0"
        }`}
      >
        {active ? (
          <BusinessLogo key={`${active.id} ${active.website}`} business={active} />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center text-[var(--ink-muted)]"
          >
            <Plus size={16} />
          </span>
        )}
        <span className="truncate text-sm font-bold tracking-tight max-sm:hidden text-[var(--ink)]">
          {active ? active.name : t.add}
        </span>
        <ChevronDown size={14} aria-hidden="true" className="shrink-0 text-[var(--ink-muted)]" />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={t.menu}
          className="menu-panel absolute start-0 top-[calc(100%+8px)] z-modal w-[300px] max-h-[calc(100dvh-5rem)] overflow-y-auto p-1.5 text-[var(--ink)] max-sm:w-[calc(100vw-2rem)]"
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
                    className="menu-row"
                  >
                    <BusinessLogo business={b} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{b.name}</span>
                      {b.website && (
                        <span className="block truncate text-xs font-normal text-[var(--ink-faint)]">
                          {b.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                        </span>
                      )}
                    </span>
                    {b.id === state!.activeId && <Check className="menu-mark text-brand-500" />}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {hasAny && active && (
            <Link
              href={`/dashboard/brain?project=${encodeURIComponent(active.id)}`}
              onClick={() => setOpen(false)}
              className="menu-row"
            >
              <Pencil className="mx-[5px]" />
              {t.edit}
            </Link>
          )}

          {hasAny && <div className="menu-line" />}
          <div>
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
                  className="o3d-button o3d-button--sm mt-2 items-center justify-center inline-flex rounded-full bg-brand-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-600"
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
                    className="o3d-button o3d-button--sm inline-flex items-center justify-center rounded-full bg-brand-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-600 disabled:opacity-50"
                  >
                    {t.save}
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="menu-row"
              >
                <Plus className="mx-[5px]" />
                {t.addAnother}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
