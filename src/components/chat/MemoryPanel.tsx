"use client";

/** Istruzioni salvate dall'utente (o dagli agenti per suo conto), valide per tutti gli agenti. */

import { useEffect, useState, type FormEvent } from "react";
import { Brain, Trash2 } from "@/components/icons";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";

const URL_PATH = "/api/user/instructions";
type Instruction = { id: string; text: string };

export default function MemoryPanel({ copy }: { copy: ChatToolsCopy["memory"] }) {
  const [items, setItems] = useState<Instruction[] | null>(null);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(URL_PATH)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((data: { instructions: Instruction[] }) => alive && setItems(data.instructions))
      .catch(() => {
        if (!alive) return;
        setItems([]);
        setError(copy.error);
      });
    return () => {
      alive = false;
    };
  }, [copy.error]);

  async function add(e: FormEvent) {
    e.preventDefault();
    if (!draft.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(URL_PATH, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: draft }),
      });
      const data = (await res.json().catch(() => ({}))) as { instruction?: Instruction; error?: string };
      if (!res.ok || !data.instruction) {
        setError(data.error === "secret" ? copy.secret : data.error === "full" ? copy.full : copy.error);
        return;
      }
      const saved = data.instruction;
      setItems((prev) => [...(prev ?? []).filter((i) => i.id !== saved.id), saved]);
      setDraft("");
    } catch {
      setError(copy.error);
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    setError(null);
    const res = await fetch(`${URL_PATH}?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => null);
    if (res?.ok) setItems((prev) => (prev ?? []).filter((i) => i.id !== id));
    else setError(copy.error);
  }

  return (
    <section aria-labelledby="memory-title" className="rounded-xl border border-line-hair surface-sunken-50 p-4">
      <h3 id="memory-title" className="flex items-center gap-3 text-sm font-bold text-[var(--ink)]">
        <Brain size={16} className="shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
        {copy.title}
      </h3>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">{copy.hint}</p>
      {items?.length === 0 && !error && <p className="mt-3 text-sm text-[var(--ink-faint)]">{copy.empty}</p>}
      {items && items.length > 0 && (
        <ul className="mt-3 divide-y divide-line-hair">
          {items.map((item) => (
            <li key={item.id} className="flex items-start gap-3 py-2.5">
              <span className="min-w-0 flex-1 break-words text-sm text-[var(--ink)]">{item.text}</span>
              <button
                type="button"
                onClick={() => void remove(item.id)}
                aria-label={`${copy.remove}: ${item.text}`}
                title={copy.remove}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--ink-faint)] transition-colors hover:surface-tint-soft-hover hover:text-red-400"
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={(e) => void add(e)} className="mt-3 flex gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={500}
          placeholder={copy.placeholder}
          aria-label={copy.placeholder}
          className="min-h-10 min-w-0 flex-1 rounded-xl border border-line bg-transparent px-3 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        />
        <button
          type="submit"
          disabled={!draft.trim() || busy}
          className="o3d-button o3d-button--sm min-h-10 shrink-0 rounded-full bg-brand-500 px-4 text-sm font-bold text-[var(--ink)] disabled:opacity-50"
        >
          {copy.add}
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-400">
          {error}
        </p>
      )}
    </section>
  );
}
