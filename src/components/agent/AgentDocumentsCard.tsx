"use client";

import { useEffect, useId, useState } from "react";
import { FileText, X } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import { extractDocumentText } from "@/lib/chat-attachments";
import { agentDocumentsCopy } from "@/lib/i18n/agent-documents";

type Doc = { docId: string; source: string };

/** Documenti dell'agente: il testo si estrae nel browser, il file non lascia il computer. */
export default function AgentDocumentsCard({ agentSlug }: { agentSlug: string }) {
  const { locale } = useLanguage();
  const copy = agentDocumentsCopy(locale);
  const url = `/api/agents/${agentSlug}/documents`;
  const inputId = useId();
  const [docs, setDocs] = useState<Doc[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(url, { cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<{ documents: Doc[] }>) : null))
      .then((data) => setDocs(data?.documents ?? []))
      .catch(() => setDocs([]));
  }, [url]);

  async function add(file: File) {
    setBusy(true);
    setError("");
    try {
      const plain = /\.(txt|md|csv)$/i.test(file.name);
      const text = await (plain ? file.text() : extractDocumentText(file)).catch(() => "");
      if (!text.trim()) return setError(copy.unreadable);
      // Stesso nome = versione nuova dello stesso documento.
      const docId = docs?.find((d) => d.source === file.name)?.docId ?? crypto.randomUUID();
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ docId, source: file.name, text }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setDocs((list) => [{ docId, source: file.name }, ...(list ?? []).filter((d) => d.docId !== docId)]);
    } catch {
      setError(copy.error);
    } finally {
      setBusy(false);
    }
  }

  async function remove(docId: string) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${url}?docId=${encodeURIComponent(docId)}`, { method: "DELETE" });
      if (!res.ok) throw new Error(String(res.status));
      setDocs((list) => (list ?? []).filter((d) => d.docId !== docId));
    } catch {
      setError(copy.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-line surface-glass-60 p-5 sm:p-6" aria-labelledby={`${inputId}t`}>
      <h2 id={`${inputId}t`} className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
        <FileText size={16} className="text-brand-400" /> {copy.title}
      </h2>
      <p className="mt-1 max-w-prose text-sm text-[var(--ink-muted)]">{copy.hint}</p>
      {docs && docs.length > 0 ? (
        <ul className="mt-4 divide-y divide-[var(--line)]">
          {docs.map((doc) => (
            <li key={doc.docId} className="flex items-center justify-between gap-3 py-2 text-sm text-[var(--ink)]">
              <span className="min-w-0 truncate">{doc.source}</span>
              <button
                type="button"
                disabled={busy}
                onClick={() => void remove(doc.docId)}
                aria-label={copy.remove.replace("{name}", doc.source)}
                className="touch-target rounded-lg p-1.5 text-[var(--ink-muted)] hover:surface-tint-hover hover:text-[var(--ink)] disabled:opacity-50"
              >
                <X size={14} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        docs && <p className="mt-4 text-sm text-[var(--ink-faint)]">{copy.empty}</p>
      )}
      <label
        htmlFor={inputId}
        className={`mt-4 inline-flex cursor-pointer rounded-full border border-line px-4 py-1.5 text-sm font-bold text-[var(--ink)] transition-colors hover:surface-tint-soft-hover has-focus-visible:outline-2 has-focus-visible:outline-brand-500 ${busy ? "pointer-events-none opacity-50" : ""}`}
      >
        {busy ? copy.adding : copy.add}
        <input
          id={inputId}
          type="file"
          accept=".pdf,.docx,.txt,.md,.csv"
          disabled={busy}
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void add(file);
          }}
        />
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-red-400">{error}</p>}
    </section>
  );
}
