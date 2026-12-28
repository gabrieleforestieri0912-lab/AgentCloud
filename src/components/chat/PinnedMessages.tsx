"use client";

import { useState } from "react";
import { ChevronDown, Pin, X } from "@/components/icons";
import { speakableText } from "@/lib/read-aloud";
import type { LocalMessage } from "./chat-model";

/** Risposte fissate della chat, sopra i messaggi: un clic porta alla risposta. */
export default function PinnedMessages({
  messages,
  copy,
  onOpen,
  onUnpin,
}: {
  messages: LocalMessage[];
  copy: { pinned: string; unpin: string };
  onOpen: (id: string) => void;
  onUnpin: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const pinned = messages.filter((m) => m.pinned);
  if (pinned.length === 0) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-14 z-content flex flex-col items-center px-3">
      <div className="pointer-events-auto max-w-full rounded-2xl border border-line bg-[var(--surface-raised)] text-xs shadow-lg">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-center gap-1.5 px-3 py-1.5 font-semibold text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)]"
        >
          <Pin size={13} fill="currentColor" aria-hidden />
          {copy.pinned} · {pinned.length}
          <ChevronDown size={13} aria-hidden className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <ul className="max-h-60 w-96 max-w-full overflow-y-auto border-t border-line p-1">
            {pinned.map((m) => (
              <li key={m.id} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpen(m.id);
                  }}
                  className="min-w-0 flex-1 truncate rounded-lg px-2 py-2 text-start text-[var(--ink)] transition-colors hover:surface-tint-soft-hover"
                >
                  {speakableText(m.content).slice(0, 120) || m.files?.map((f) => f.name).join(", ") || copy.pinned}
                </button>
                <button
                  type="button"
                  onClick={() => onUnpin(m.id)}
                  aria-label={copy.unpin}
                  title={copy.unpin}
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--ink-faint)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]"
                >
                  <X size={13} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
