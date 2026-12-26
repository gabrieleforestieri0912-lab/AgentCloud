"use client";

/**
 * Azioni in attesa di approvazione, dove l'utente già si trova.
 *
 * Due varianti con gli stessi dati e le stesse decisioni:
 *  - "chat": riepilogo sopra la casella ("3 azioni in attesa · Rivedi") che
 *    si apre in un elenco con Approva / Rifiuta. Assorbe anche la conferma
 *    della chat in corso (prima era una barra a sé che spariva al cambio
 *    chat), così tutto ciò che aspetta l'utente sta in un posto solo;
 *  - "bell": sezione in cima al pannello della campanella.
 *
 * Fonte: GET /api/agents/approvals (RLS sul tenant). Le decisioni passano da
 * PATCH /api/agents/approvals/[id]; dopo ognuna un evento allinea le altre
 * istanze aperte (campanella e chat).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, ShieldCheck, X } from "@/components/icons";
import { useAgentNames } from "@/hooks/useAgentNames";
import { AGENTS, localizeAgent, type AgentNames } from "@/lib/agents";
import { getToolLabel, summarizeToolInput } from "@/lib/agent-activity";
import type { Locale } from "@/lib/i18n/constants";
import { t } from "@/lib/i18n/interpolate";
import { agentOpsCopy } from "@/lib/i18n/agent-ops";

const CHANGED_EVENT = "agentcloud:approvals-changed";
const POLL_MS = 30_000;

type ApprovalItem = {
  id: string;
  agent_slug: string;
  azione: { tool: string; input?: Record<string, unknown>; label?: string };
  created_at: string;
};

type Decision = "approved" | "rejected";

export type InlineApproval = {
  toolName: string;
  agentName?: string;
  /** Riepilogo degli argomenti (destinatari, sconto, oggetto…). */
  detail?: string;
  /** Testo che partirà davvero (corpo dell'email), da leggere prima di approvare. */
  preview?: string;
  /** Comando da eseguire: sempre visibile per intero, mai troncato. */
  command?: string;
  onApprove: () => void;
  onReject: () => void;
};

type Props = {
  variant: "chat" | "bell";
  locale: Locale;
  /** Conferma della conversazione aperta (solo variante chat). */
  inline?: InlineApproval | null;
};

function agentName(slug: string, locale: Locale, names: AgentNames): string {
  const agent = AGENTS.find((a) => a.slug === slug);
  return agent ? localizeAgent(agent, locale, names).shortName : slug;
}

export function notifyApprovalsChanged(): void {
  try {
    window.dispatchEvent(new Event(CHANGED_EVENT));
  } catch {
    // Ambiente senza window: niente da allineare.
  }
}

export default function PendingApprovals({ variant, locale, inline = null }: Props) {
  const copy = agentOpsCopy(locale).approvals;
  const agentNames = useAgentNames();
  const [items, setItems] = useState<ApprovalItem[]>([]);
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [done, setDone] = useState<Record<string, Decision>>({});
  const [error, setError] = useState<string | null>(null);
  const alive = useRef(true);
  // Senza sessione (401) non c'è niente da chiedere: si smette di interrogare.
  const signedOut = useRef(false);

  const load = useCallback(async () => {
    if (signedOut.current) return;
    try {
      const res = await fetch("/api/agents/approvals", { cache: "no-store" });
      if (res.status === 401) signedOut.current = true;
      if (!res.ok) return;
      const data = (await res.json()) as { pending?: ApprovalItem[] };
      if (alive.current) setItems(Array.isArray(data.pending) ? data.pending : []);
    } catch {
      // Rete assente: resta l'ultimo elenco noto.
    }
  }, []);

  useEffect(() => {
    alive.current = true;
    queueMicrotask(() => void load());
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, POLL_MS);
    const onChanged = () => void load();
    window.addEventListener(CHANGED_EVENT, onChanged);
    window.addEventListener("focus", onChanged);
    return () => {
      alive.current = false;
      clearInterval(timer);
      window.removeEventListener(CHANGED_EVENT, onChanged);
      window.removeEventListener("focus", onChanged);
    };
  }, [load]);

  async function decide(id: string, decision: Decision) {
    setBusyId(id);
    setError(null);
    try {
      const res = await fetch(`/api/agents/approvals/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      // 404: già decisa altrove (altra scheda, pagina Approvazioni).
      if (!res.ok && res.status !== 404) throw new Error(String(res.status));
      setDone((d) => ({ ...d, [id]: decision }));
      // L'esito resta visibile un attimo, poi la riga esce.
      setTimeout(() => {
        setItems((list) => list.filter((i) => i.id !== id));
        notifyApprovalsChanged();
      }, 1200);
    } catch {
      setError(copy.error);
    } finally {
      setBusyId(null);
    }
  }

  const total = items.length + (inline ? 1 : 0);
  if (total === 0) return null;
  // Una conferma della chat aperta blocca la risposta: l'elenco si apre.
  const expanded = open || (variant === "chat" && Boolean(inline));
  const countLabel = total === 1 ? copy.pendingOne : t(copy.pendingMany, { n: total });

  const buttons = (onApprove: () => void, onReject: () => void, busy: boolean) => (
    <div className="flex shrink-0 gap-1.5">
      <button
        type="button"
        disabled={busy}
        onClick={onApprove}
        className="o3d-button o3d-button--green o3d-button--sm inline-flex items-center justify-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:opacity-50 text-fixed-white"
      >
        <Check size={12} aria-hidden /> {copy.approve}
      </button>
      <button
        type="button"
        disabled={busy}
        onClick={onReject}
        className="o3d-button o3d-button--white o3d-button--sm inline-flex items-center justify-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50"
      >
        <X size={12} aria-hidden /> {copy.reject}
      </button>
    </div>
  );

  const list = (
    <ul aria-label={copy.listLabel}>
      {inline && (
        <li className="flex items-center gap-3 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold text-amber-300">{copy.thisChat}</p>
            <p className="truncate text-xs font-semibold text-[var(--ink)]">
              {inline.agentName
                ? t(copy.proposes, { agent: inline.agentName, action: getToolLabel(inline.toolName, locale) })
                : getToolLabel(inline.toolName, locale)}
            </p>
            {inline.detail && <p className="truncate text-[11px] text-[var(--ink-faint)]">{inline.detail}</p>}
            {inline.command !== undefined && (
              <pre dir="ltr" className="mt-1 whitespace-pre-wrap break-all rounded-lg border border-line-hair p-2 font-mono text-[11px] leading-5 text-[var(--ink)]">
                {inline.command}
              </pre>
            )}
            {inline.preview && (
              <details className="mt-1">
                <summary className="cursor-pointer text-[11px] font-semibold text-[var(--ink-muted)]">{copy.previewLabel}</summary>
                <p className="mt-1 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg border border-line-hair p-2 text-[11px] leading-5 text-[var(--ink-muted)]">
                  {inline.preview}
                </p>
              </details>
            )}
          </div>
          {buttons(inline.onApprove, inline.onReject, false)}
        </li>
      )}
      {items.map((item) => {
        const decided = done[item.id];
        const action = item.azione?.label || getToolLabel(item.azione?.tool ?? "", locale);
        const detail = summarizeToolInput(item.azione?.input);
        const rawPreview = item.azione?.input?.body ?? item.azione?.input?.message ?? item.azione?.input?.text;
        const preview = typeof rawPreview === "string" ? rawPreview : null;
        return (
          <li key={item.id} className="flex items-center gap-3 border-t border-line-hair py-2.5 first:border-t-0">
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-semibold text-[var(--ink-faint)]">{agentName(item.agent_slug, locale, agentNames)}</p>
              <p className="truncate text-xs font-semibold text-[var(--ink)]">{action}</p>
              {detail && <p className="truncate text-[11px] text-[var(--ink-muted)]">{detail}</p>}
              {preview && (
                <details className="mt-1">
                  <summary className="cursor-pointer text-[11px] font-semibold text-[var(--ink-muted)]">{copy.previewLabel}</summary>
                  <p className="mt-1 max-h-40 overflow-y-auto whitespace-pre-wrap rounded-lg border border-line-hair p-2 text-[11px] leading-5 text-[var(--ink-muted)]">
                    {preview}
                  </p>
                </details>
              )}
            </div>
            {decided ? (
              <span
                role="status"
                className={`shrink-0 text-[11px] font-bold ${decided === "approved" ? "text-emerald-300" : "text-[var(--ink-muted)]"}`}
              >
                {decided === "approved" ? copy.approved : copy.rejected}
              </span>
            ) : (
              buttons(
                () => void decide(item.id, "approved"),
                () => void decide(item.id, "rejected"),
                busyId === item.id,
              )
            )}
          </li>
        );
      })}
    </ul>
  );

  if (variant === "bell") {
    return (
      <section aria-label={copy.listLabel} className="mb-2 rounded-xl border border-amber-500/25 bg-amber-500/[0.07] px-3 py-2">
        <p className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
          <ShieldCheck size={13} aria-hidden /> {countLabel}
        </p>
        <div className="mt-1 max-h-56 overflow-y-auto">{list}</div>
        {error && <p role="alert" className="mt-1 text-[11px] text-red-300">{error}</p>}
        <Link href="/dashboard/approvals" className="mt-1 inline-block text-[11px] font-bold text-[var(--ink-muted)] underline-offset-2 hover:text-[var(--ink)] hover:underline">
          {copy.openAll}
        </Link>
      </section>
    );
  }

  return (
    <section
      aria-label={copy.listLabel}
      className="mb-3 overflow-hidden rounded-2xl border border-amber-500/25 bg-amber-500/[0.07]"
    >
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setOpen((v) => !v)}
        disabled={variant === "chat" && Boolean(inline)}
        className="flex w-full items-center gap-2 px-3.5 py-2 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400 disabled:cursor-default"
      >
        <span className="relative flex h-2 w-2 shrink-0" aria-hidden>
          <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-60 motion-safe:animate-ping" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-400" />
        </span>
        <span className="min-w-0 flex-1 truncate text-xs font-bold text-amber-100">{countLabel}</span>
        {!(variant === "chat" && inline) && (
          <span className="flex items-center gap-1 text-[11px] font-bold text-amber-200">
            {expanded ? copy.hide : copy.review}
            <ChevronDown size={13} aria-hidden className={`transition-transform ${expanded ? "rotate-180" : ""}`} />
          </span>
        )}
      </button>
      {expanded && (
        <div className="border-t border-amber-500/20 px-3.5 pb-2">
          <div className="max-h-60 overflow-y-auto">{list}</div>
          {error && <p role="alert" className="text-[11px] text-red-300">{error}</p>}
          {items.length > 0 && (
            <Link href="/dashboard/approvals" className="mt-1 inline-block text-[11px] font-bold text-amber-200/80 underline-offset-2 hover:text-amber-100 hover:underline">
              {copy.openAll}
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
