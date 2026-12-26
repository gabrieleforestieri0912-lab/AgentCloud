"use client";

import { useEffect, useRef, useState } from "react";
import { CornerDownLeft, MessageSquareQuote, Square, X } from "@/components/icons";

import MarkdownText from "../MarkdownText";
import { withEphemeralFlag } from "@/lib/ghost-mode";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { readTextStream, sideChatMessages, type SideTurn } from "./side-chat";

export type SideChatSource = {
  /** Testo completo della risposta da cui viene il passaggio. */
  source: string;
  /** Passaggio selezionato. */
  quote: string;
};

/**
 * Pannello laterale della chat secondaria. Le domande partono come richieste
 * effimere: nulla viene salvato e la conversazione principale non cambia.
 * "Porta nella chat" copia l'ultima risposta nel composer principale.
 */
export default function SideChatPanel({
  target,
  copy,
  onClose,
  onInsert,
}: {
  target: SideChatSource;
  copy: ChatToolsCopy["sideChat"];
  onClose: () => void;
  onInsert: (text: string) => void;
}) {
  const [turns, setTurns] = useState<SideTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      abortRef.current?.abort();
    };
  }, [onClose]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [turns]);

  async function send() {
    const question = draft.trim();
    if (!question || busy) return;
    const history: SideTurn[] = [...turns, { role: "user", content: question }];
    setTurns([...history, { role: "assistant", content: "" }]);
    setDraft("");
    setError(false);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;
    const setAnswer = (text: string) =>
      setTurns((prev) => {
        const next = prev.slice();
        next[next.length - 1] = { role: "assistant", content: text };
        return next;
      });
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          withEphemeralFlag({ messages: sideChatMessages(target.source, target.quote, history) }, true),
        ),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) throw new Error("side chat failed");
      const full = await readTextStream(res.body, setAnswer);
      if (!full.trim()) throw new Error("empty");
    } catch {
      if (!controller.signal.aborted) {
        setError(true);
        // Toglie la bolla vuota: l'errore è mostrato sotto.
        setTurns((prev) => (prev[prev.length - 1]?.content ? prev : prev.slice(0, -1)));
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  const lastAnswer = [...turns].reverse().find((t) => t.role === "assistant" && t.content.trim());

  return (
    <aside
      role="dialog"
      aria-label={copy.title}
      className="fixed inset-y-0 end-0 z-modal flex w-full max-w-md flex-col border-s border-line surface-sunken shadow-2xl"
    >
      <header className="flex items-start gap-3 border-b border-line-hair px-4 py-3">
        <MessageSquareQuote size={18} className="mt-0.5 shrink-0 text-brand-400" aria-hidden />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold text-[var(--ink)]">{copy.title}</h2>
          <p className="text-xs text-[var(--ink-muted)]">{copy.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={copy.close}
          className="rounded-full p-1.5 text-[var(--ink-muted)] hover:surface-hover-chip hover:text-[var(--ink)]"
        >
          <X size={16} />
        </button>
      </header>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
        {target.quote.trim() && (
        <figure className="rounded-xl border border-line-hair surface-tint-faint px-3 py-2">
          <figcaption className="mb-1 text-[11px] font-bold uppercase tracking-wide text-[var(--ink-faint)]">
            {copy.quoted}
          </figcaption>
          <blockquote className="max-h-40 overflow-y-auto whitespace-pre-wrap border-s-2 border-brand-400 ps-3 text-sm text-[var(--ink)]">
            {target.quote}
          </blockquote>
        </figure>
        )}

        {turns.map((turn, i) => (
          <div key={i} className={turn.role === "user" ? "flex justify-end" : ""}>
            {turn.role === "user" ? (
              <p className="max-w-[85%] whitespace-pre-wrap rounded-2xl surface-tint-soft px-3 py-2 text-sm text-[var(--ink)]">
                <span className="sr-only">{copy.you}: </span>
                {turn.content}
              </p>
            ) : (
              <div className="text-sm text-[var(--ink)]">
                <span className="sr-only">{copy.assistant}: </span>
                {turn.content ? (
                  <MarkdownText text={turn.content} />
                ) : (
                  <span className="inline-flex gap-1" aria-hidden>
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--ink-faint)]" />
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--ink-faint)] [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--ink-faint)] [animation-delay:300ms]" />
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
        {error && (
          <p role="alert" className="text-sm text-amber-400">
            {copy.error}
          </p>
        )}
        <div ref={endRef} />
      </div>

      <footer className="border-t border-line-hair px-4 py-3">
        {lastAnswer && !busy && (
          <button
            type="button"
            onClick={() => onInsert(lastAnswer.content)}
            className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-line surface-tint px-3 py-1 text-xs font-bold text-[var(--ink)] hover:surface-tint-soft-hover"
          >
            <CornerDownLeft size={12} aria-hidden />
            {copy.insert}
          </button>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send();
          }}
          className="flex items-end gap-2"
        >
          <textarea
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void send();
              }
            }}
            rows={2}
            placeholder={copy.placeholder}
            aria-label={copy.placeholder}
            className="min-h-[44px] flex-1 resize-none rounded-xl border border-line surface-tint px-3 py-2 text-sm text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)] focus:border-brand-400"
          />
          {busy ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              aria-label={copy.stop}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-line px-3 text-xs font-bold text-[var(--ink)]"
            >
              <Square size={12} aria-hidden />
              {copy.stop}
            </button>
          ) : (
            <button
              type="submit"
              disabled={!draft.trim()}
              className="h-10 rounded-full bg-brand-500 px-4 text-xs font-bold text-white disabled:opacity-40"
            >
              {copy.send}
            </button>
          )}
        </form>
      </footer>
    </aside>
  );
}
