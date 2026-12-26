"use client";

/**
 * Schermata approvazioni + livelli di autonomia (Fase 4) — dashboard/approvals.
 *
 * Ogni azione proposta si vede IN CHIARO (tool + payload mascherato di
 * segreti — non ne contiene: sono mai nel DB), con tre decisioni:
 * approva · rifiuta · modifica e approva. La modifica azzera il contatore
 * D12. Nella fascia sotto, lo stato di autonomia per agente: il sistema
 * PROPONE la promozione dopo 10 approvazioni senza modifiche, ma chi
 * conferma è sempre l'utente (bottone dedicato).
 */

import { t as fill } from "@/lib/i18n/interpolate";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, X, Pencil, ShieldCheck, SlidersHorizontal, Sparkles } from "@/components/icons";
import { agentSettingsCopy } from "@/lib/i18n/agent-settings";
import { toUrgency } from "@/lib/agents/urgency";
import { urgencyCopy } from "@/lib/i18n/urgency";
import { useLanguage } from "@/components/LanguageProvider";
import type { AutonomyLevel } from "@/types/agents-db";
export type ApprovalView = {
 id: string;
 run_id: string;
 agent_slug: string;
 stato: "pending" | "approved" | "rejected" | "edited";
 azione: { tool: string; input: Record<string, unknown>; label?: string };
 created_at: string;
};

export type AutonomyView = {
 id: string;
 agent_slug: string;
 azione: string | null;
 livello: AutonomyLevel;
 approvazioni_consecutive_ok: number;
 promozioneSuggerita: boolean;
};

const LEVELS: AutonomyLevel[] = ["L0", "L1", "L2", "L3"];

function levelLabel(level: AutonomyLevel, t: Record<string, string>): string {
 return t[level.toLowerCase()] ?? level;
}

export default function ApprovalsManager({
 pending,
 decided,
 autonomy,
 promotionThreshold,
 agents = [],
}: {
 pending: ApprovalView[];
 decided: ApprovalView[];
 autonomy: AutonomyView[];
 promotionThreshold: number;
 /** Agenti attivi dell'account, con link alle loro impostazioni. */
 agents?: { slug: string; name: string }[];
}) {
 const { dict, locale } = useLanguage();
 const settingsLabel = agentSettingsCopy(locale).settingsLink;
 const agentName = (slug: string) => agents.find((a) => a.slug === slug)?.name ?? slug;
 const t = dict.agentApprovals;
 const router = useRouter();
 const [editing, setEditing] = useState<string | null>(null);
 const [editValue, setEditValue] = useState("");
 const [busy, setBusy] = useState(false);
 const [error, setError] = useState("");

 // L'edit resta attivo solo se l'approvazione è ancora nella lista (una
 // decisione e router.refresh() la rimuovono da `pending`): derivato, con
 // niente effetti-che-resettano.
 const activeEditing = pending.some((p) => p.id === editing) ? editing : null;

 const decide = async (
 id: string,
 decision: "approved" | "rejected" | "edited",
 action?: { input: unknown },
 ) => {
 setBusy(true);
 setError("");
 try {
 const response = await fetch(`/api/agents/approvals/${id}`, {
 method: "PATCH",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ decision, ...(action ? { action } : {}) }),
 });
 if (!response.ok) {
 const data = (await response.json()) as { error?: string };
 setError(data.error === "not_found" ? t.decisionApproved : t.errorGeneric);
 return;
 }
 router.refresh();
 } finally {
 setBusy(false);
 }
 };

 const setLevel = async (
 slug: string,
 action: string | null,
 level: AutonomyLevel,
 ) => {
 setBusy(true);
 setError("");
 try {
 const response = await fetch("/api/agents/autonomy", {
 method: "PATCH",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ agentSlug: slug, action: action ?? "", livello: level }),
 });
 if (!response.ok) {
 setError(t.errorGeneric);
 return;
 }
 router.refresh();
 } finally {
 setBusy(false);
 }
 };

 const grouped = autonomy.reduce<Record<string, AutonomyView[]>>((map, row) => {
 (map[row.agent_slug] ??= []).push(row);
 return map;
 }, {});

 return (
 <div className="mx-auto w-full max-w-5xl px-4 pb-24 sm:px-6 lg:px-8">
 <header className="pt-10 pb-8 sm:pt-14">
 <div className="flex items-start gap-3">
 <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15">
 <ShieldCheck size={20} className="text-amber-400" />
 </div>
 <div>
 <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">{t.title}</h1>
 <p className="mt-1 max-w-xl text-sm text-[var(--ink-muted)]">{t.subtitle}</p>
 </div>
 </div>
 </header>

 {error && (
 <div role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
 {error}
 </div>
 )}

 <section>
 {pending.length === 0 ? (
 <div className="rounded-2xl border border-dashed border-line-fine surface-tint-faint px-6 py-12 text-center">
 <Check size={26} className="mx-auto text-emerald-500/70" aria-hidden />
 <p className="mt-3 text-sm font-semibold text-[var(--ink-quiet)]">{t.empty}</p>
 <p className="mx-auto mt-1 max-w-md text-sm text-[var(--ink-faint)]">{t.emptyHint}</p>
 </div>
 ) : (
 <ul className="space-y-3">
 {pending.map((p) => (
 <li key={p.id} className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] p-5">
 <div className="flex flex-wrap items-start justify-between gap-3">
 <div className="min-w-0">
 <p className="text-xs font-semibold text-amber-300">
 {agentName(p.agent_slug)}
 {typeof p.azione.input?.urgency === "string" && (
 <span
 className={`ms-2 rounded-full px-2 py-0.5 ${
 p.azione.input.urgency === "high" ? "bg-red-500/15 text-red-300 [html.light_&]:text-red-700" : "surface-tint-soft text-[var(--ink-muted)]"
 }`}
 >
 {urgencyCopy(locale)[toUrgency(p.azione.input.urgency)]}
 </span>
 )}
 </p>
 <h2 className="mt-0.5 text-base font-semibold text-[var(--ink)]">
 {t.proposeTool}: <span className="font-mono text-brand-300">{p.azione.tool}</span>
 </h2>
 </div>
 <div className="flex flex-wrap gap-1.5">
 <button
 type="button"
 disabled={busy}
 onClick={() => decide(p.id, "approved")}
 className="o3d-button o3d-button--green inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold disabled:opacity-40 text-fixed-white"
 >
 <Check size={14} /> {t.approve}
 </button>
 <button
 type="button"
 disabled={busy}
 onClick={() => decide(p.id, "rejected")}
 className="o3d-button o3d-button--white inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-red-300! disabled:opacity-40 [html.light_&]:text-red-700!"
 >
 <X size={14} /> {t.reject}
 </button>
 <button
 type="button"
 disabled={busy}
 onClick={() => {
 setEditing(activeEditing === p.id ? null : p.id);
 setEditValue(JSON.stringify(p.azione.input ?? {}, null, 2));
 }}
 aria-pressed={activeEditing === p.id}
 className={`o3d-button o3d-button--white inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold disabled:opacity-40 ${
 activeEditing === p.id ? "border-brand-500!" : ""
 }`}
 >
 <Pencil size={14} /> {t.editApprove}
 </button>
 </div>
 </div>
 <pre className="mt-3 overflow-x-auto rounded-xl surface-tint-hair p-3 text-xs text-[var(--ink-quiet)]" aria-label={t.payload}>
 {JSON.stringify(p.azione.input ?? {}, null, 2)}
 </pre>
 {activeEditing === p.id && (
 <div className="mt-3">
 <textarea
 rows={6}
 value={editValue}
 onChange={(e) => setEditValue(e.target.value)}
 className="w-full resize-y rounded-xl border border-line-fine surface-tint-hair px-3 py-2 font-mono text-xs text-[var(--ink)] focus:border-brand-400/60 focus:outline-none"
 aria-label={t.modificarLabel}
 />
 <div className="mt-2 flex items-center gap-3">
 <button
 type="button"
 disabled={busy}
 onClick={() => {
 try {
 const input = JSON.parse(editValue) as unknown;
 decide(p.id, "edited", { input });
 } catch {
 setError(t.errorGeneric);
 }
 }}
 className="o3d-button inline-flex items-center justify-center rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-[var(--ink)] hover:bg-brand-400 disabled:opacity-40"
 >
 {t.approveModified}
 </button>
 <p className="text-xs text-[var(--ink-muted)]">{t.disableDecided}</p>
 </div>
 </div>
 )}
 </li>
 ))}
 </ul>
 )}
 </section>

 {decided.length > 0 && (
 <details className="mt-6">
 <summary className="cursor-pointer text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-emphasis)]">
 {t.decisionApproved} ({decided.length})
 </summary>
 <ul className="mt-3 space-y-1.5">
 {decided.map((d) => (
 <li key={d.id} className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
 <span
 className={`h-2 w-2 shrink-0 rounded-full ${
 d.stato === "approved"
 ? "bg-emerald-500"
 : d.stato === "edited"
 ? "bg-brand-500"
 : "bg-red-500"
 }`}
 aria-hidden
 />
 <span className="font-semibold text-[var(--ink-quiet)]">{d.agent_slug}</span>
 <span aria-hidden>·</span>
 <code className="rounded surface-tint-muted px-1.5 py-0.5 font-mono text-xs">{d.azione.tool}</code>
 </li>
 ))}
 </ul>
 </details>
 )}

 <section className="mt-10">
 <h2 className="text-lg font-bold tracking-tight text-[var(--ink)]">{t.autonomyTitle}</h2>
 <p className="mt-1 max-w-2xl text-sm text-[var(--ink-muted)]">{t.autonomySubtitle}</p>
 {agents.length > 0 && (
 <div className="mt-4 flex flex-wrap gap-2">
 {agents.map((a) => (
 <Link
 key={a.slug}
 href={`/agents/${a.slug}/settings`}
 className="o3d-button o3d-button--white o3d-button--sm inline-flex items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold"
 >
 <SlidersHorizontal size={13} /> {a.name} · {settingsLabel}
 </Link>
 ))}
 </div>
 )}
 {Object.entries(grouped).length === 0 ? (
 agents.length === 0 && <p className="mt-4 text-sm text-[var(--ink-faint)]">{t.empty}</p>
 ) : (
 <ul className="mt-4 space-y-3">
 {Object.entries(grouped).map(([slug, rows]) => (
 <li key={slug} className="rounded-2xl border border-line surface-glass-50 p-5">
 <div className="flex flex-wrap items-center justify-between gap-2">
 <h3 className="text-sm font-bold text-[var(--ink)]">
 <Link href={`/agents/${slug}/settings`} className="hover:underline">{agentName(slug)}</Link>
 </h3>
 {(rows.some((r) => r.promozioneSuggerita) ||
 rows.some(
 (r) =>
 r.approvazioni_consecutive_ok >= promotionThreshold &&
 !r.promozioneSuggerita,
 )) && (
 <div className="flex flex-wrap items-center gap-2 rounded-xl border border-brand-400/30 bg-brand-500/10 px-3 py-2">
 <Sparkles size={14} className="text-brand-300" />
 <p className="text-xs text-[var(--ink-quiet)]">{t.promotionSuggested}</p>
 <button
 type="button"
 disabled={busy}
 onClick={() => setLevel(slug, null, "L2")}
 className="o3d-button o3d-button--sm inline-flex items-center justify-center rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-[var(--ink)] hover:bg-brand-400 disabled:opacity-40"
 >
 {t.promoteActionButton}
 </button>
 </div>
 )}
 </div>
 <ul className="mt-3 space-y-2">
 {(rows.find((r) => r.azione === null) ? [rows.find((r) => r.azione === null)!] : []).map((row) => (
 <div key={row.id} className="flex flex-wrap items-center gap-2">
 <span className="text-xs text-[var(--ink-faint)]">{t.default}:</span>
 <span className="text-xs text-[var(--ink-quiet)]">{levelLabel(row.livello, t)}</span>
 <span className="text-xs text-[var(--ink-faint)]">
 ·{" "}{fill(t.consecutive, { n: row.approvazioni_consecutive_ok })}
 </span>
 <span className="ms-auto flex gap-1">
 {LEVELS.map((level) => (
 <button
 key={level}
 type="button"
 disabled={busy || row.livello === level}
 onClick={() => setLevel(slug, null, level)}
 className={`rounded-lg border px-2 py-1 text-xs font-semibold transition-colors ${
 row.livello === level
 ? "border-brand-400/60 bg-brand-500/15 text-brand-300"
 : "border-line-fine text-neutral-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
 }`}
 >
 {level}
 </button>
 ))}
 </span>
 </div>
 ))}
 {rows.filter((r) => r.azione !== null).map((row) => (
 <div key={row.id} className="flex flex-wrap items-center gap-2">
 <span className="text-xs text-[var(--ink-faint)]">{t.perAction}:</span>
 <code className="rounded surface-tint-muted px-1.5 py-0.5 font-mono text-xs text-brand-300">{row.azione}</code>
 <span className="text-xs text-[var(--ink-quiet)]">{levelLabel(row.livello, t)}</span>
 <span className="ms-auto flex gap-1">
 {LEVELS.map((level) => (
 <button
 key={level}
 type="button"
 disabled={busy || row.livello === level}
 onClick={() => setLevel(slug, row.azione, level)}
 className={`rounded-lg border px-2 py-1 text-xs font-semibold transition-colors ${
 row.livello === level
 ? "border-brand-400/60 bg-brand-500/15 text-brand-300"
 : "border-line-fine text-neutral-500 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
 }`}
 >
 {level}
 </button>
 ))}
 </span>
 </div>
 ))}
 </ul>
 </li>
 ))}
 </ul>
 )}
 </section>
 </div>
 );
}
