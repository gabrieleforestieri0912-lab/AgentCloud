"use client";

import { useEffect, useMemo, useState } from "react";
import { ShieldAlert } from "@/components/icons";

import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { lineDiff, type DiffRow } from "@/lib/workspace/line-diff";
import type { DesktopApprovalCard, DesktopApprovalsBridge } from "@/types/desktop";

const MAX_ROWS = 80;

/** Righe cambiate con 2 righe di contesto, come un diff unificato compatto. */
function compactRows(rows: DiffRow[]): Array<DiffRow | "gap"> {
  const keep = new Set<number>();
  rows.forEach((r, i) => {
    if (r.type === "change") for (let k = i - 2; k <= i + 2; k++) keep.add(k);
  });
  const out: Array<DiffRow | "gap"> = [];
  rows.forEach((r, i) => {
    if (keep.has(i)) out.push(r);
    else if (out.at(-1) !== "gap") out.push("gap");
  });
  return out;
}

/**
 * Card di approvazione in chat (human-in-the-loop) per le azioni dell'app
 * desktop: mostra comando, URL o diff esatti e lascia scegliere Consenti una
 * volta / Consenti sempre per questo progetto / Rifiuta con un feedback per
 * l'agente. Le azioni critiche non arrivano qui: le chiede la finestra di
 * sistema, che la pagina non può cliccare.
 */
export default function ApprovalCard({ bridge, copy }: { bridge: DesktopApprovalsBridge; copy: ChatToolsCopy["env"] }) {
  const [card, setCard] = useState<DesktopApprovalCard | null>(null);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    const offRequest = bridge.onRequest((c) => {
      setCard(c);
      setFeedback("");
    });
    const offCancelled = bridge.onCancelled((id) => setCard((c) => (c?.id === id ? null : c)));
    // Aggancio: da qui in poi il desktop chiede con la card; recupera quella già aperta.
    void bridge.attach().then((c) => c && setCard(c));
    return () => {
      offRequest();
      offCancelled();
    };
  }, [bridge]);

  const diff = useMemo(() => {
    if (card?.preview?.kind !== "diff") return null;
    const rows = compactRows(lineDiff(card.preview.before, card.preview.after));
    return { shown: rows.slice(0, MAX_ROWS), hidden: Math.max(0, rows.length - MAX_ROWS) };
  }, [card]);

  if (!card) return null;

  const respond = (decision: "once" | "always" | "deny") => {
    void bridge.respond(card.id, decision, decision === "deny" ? feedback : "");
    setCard(null);
  };
  const preview = card.preview;

  return (
    <div
      role="alertdialog"
      aria-label={card.title}
      className="mb-2 w-full rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] p-3"
    >
      <div className="flex items-start gap-2">
        <ShieldAlert size={16} className="mt-0.5 shrink-0 text-amber-500" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-[var(--ink)]">{card.title}</p>
          {card.agent !== "main" && (
            <p className="text-[11px] text-[var(--ink-muted)]">{copy.approvalRequestedBy.replace("{agent}", card.agent)}</p>
          )}
          {card.detail && <p className="mt-0.5 whitespace-pre-wrap text-xs text-[var(--ink-muted)]">{card.detail}</p>}
        </div>
      </div>

      {preview && preview.kind !== "diff" && (
        <pre className="mt-2 max-h-40 overflow-auto rounded-lg surface-tint-soft p-2 font-mono text-xs text-[var(--ink)] whitespace-pre-wrap break-all">
          {preview.kind === "command" ? `$ ${preview.text}` : preview.text}
        </pre>
      )}
      {preview?.kind === "diff" && diff && (
        <div className="mt-2 max-h-64 overflow-auto rounded-lg border border-line font-mono text-[11px] leading-5">
          <div className="sticky top-0 border-b border-line surface-raised px-2 py-1 text-[var(--ink-muted)]">{preview.path}</div>
          {diff.shown.map((row, i) =>
            row === "gap" ? (
              <div key={i} className="px-2 text-[var(--ink-faint)]">…</div>
            ) : row.type === "same" ? (
              <div key={i} className="whitespace-pre px-2 text-[var(--ink-muted)]">{`  ${row.left}`}</div>
            ) : (
              <div key={i}>
                {row.left !== null && <div className="whitespace-pre bg-red-500/10 px-2 text-red-600 dark:text-red-400">{`- ${row.left}`}</div>}
                {row.right !== null && <div className="whitespace-pre bg-emerald-500/10 px-2 text-emerald-700 dark:text-emerald-400">{`+ ${row.right}`}</div>}
              </div>
            ),
          )}
          {diff.hidden > 0 && <div className="px-2 py-1 text-[var(--ink-faint)]">{copy.approvalMore.replace("{n}", String(diff.hidden))}</div>}
        </div>
      )}

      <input
        type="text"
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && feedback.trim() && respond("deny")}
        placeholder={copy.approvalFeedback}
        aria-label={copy.approvalFeedback}
        maxLength={500}
        className="mt-2 h-8 w-full rounded-lg border border-line bg-transparent px-2 text-xs text-[var(--ink)] outline-none focus:border-[var(--brand)]"
      />
      <div className="mt-2 flex flex-wrap items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() => respond("deny")}
          className="h-8 rounded-lg border border-line px-3 text-xs font-semibold text-[var(--ink)] hover:surface-tint-soft-hover"
        >
          {copy.approvalDeny}
        </button>
        {card.rememberable && (
          <button
            type="button"
            onClick={() => respond("always")}
            className="h-8 rounded-lg border border-line px-3 text-xs font-semibold text-[var(--ink)] hover:surface-tint-soft-hover"
          >
            {copy.approvalAllowAlways}
          </button>
        )}
        <button
          type="button"
          onClick={() => respond("once")}
          autoFocus
          className="h-8 rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-500"
        >
          {copy.approvalAllowOnce}
        </button>
      </div>
    </div>
  );
}
