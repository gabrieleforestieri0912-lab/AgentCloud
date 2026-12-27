"use client";

/**
 * Sezione "Competenze installate" della dashboard.
 *
 * Per competenza: agente, attivazioni e ultimo uso. Il toggle abilita/disabilita una
 * competenza senza toccare il resto della pagina (PATCH
 * `/api/agents/[id]/skills`).
 */

import { t as fill } from "@/lib/i18n/interpolate";
import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import WidgetCard from "@/components/dashboard/WidgetCard";
import Switch from "@/components/ui/Switch";
import { DATE_LOCALES } from "@/lib/i18n/constants";
import type { SkillsSummary } from "@/lib/skills/metrics";
import { RiskBadge } from "@/components/skills/PluginsCatalog";

/**
 * Sottoinsieme del dizionario usato dalla sezione dashboard.
 *
 * Dichiarato qui invece di importare il tipo completo: la sezione non deve
 * poter usare una chiave di `/skills` per errore (il compilatore gliele
 * renderebbe disponibili senza accorgersene).
 */
type DashboardSkillsDict = {
 dashboardTitle: string;
 dashboardUses: string;
 dashboardEmptyBody: string;
 lastUse: string;
 neverUsed: string;
 enable: string;
 disable: string;
 toggleError: string;
 ownerUser: string;
 browseSkills: string;
 riskLow: string;
 riskMedium: string;
 riskHigh: string;
};

export default function DashboardSkills({
 summary,
 dict,
 agentNames,
}: {
 summary: SkillsSummary;
 dict: DashboardSkillsDict;
 /** Nome dell'agente per slug, compreso quello scelto dall'utente. */
 agentNames: Record<string, string>;
}) {
 const { locale } = useLanguage();
 const [items, setItems] = useState(summary.installed);
 const [busy, setBusy] = useState<string | null>(null);
 const [error, setError] = useState<string | null>(null);

 async function toggle(installedId: string, agentSlug: string, enabled: boolean) {
 setBusy(installedId);
 setError(null);
 // Ottimistico: il toggle deve rispondere subito, il rollback c'è.
 setItems((prev) =>
 prev.map((s) => (s.installedId === installedId ? { ...s, enabled } : s)),
 );
 try {
 const res = await fetch(
 `/api/agents/${encodeURIComponent(agentSlug)}/skills?skill_id=${encodeURIComponent(installedId)}`,
 {
 method: "PATCH",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ skill_id: installedId, enabled }),
 },
 );
 if (!res.ok) throw new Error("toggle failed");
 } catch {
 setItems((prev) =>
 prev.map((s) => (s.installedId === installedId ? { ...s, enabled: !enabled } : s)),
 );
 setError(dict.toggleError);
 } finally {
 setBusy(null);
 }
 }

 const dates = new Intl.DateTimeFormat(DATE_LOCALES[locale], { day: "numeric", month: "short" });
 const browse = (
 <Link href="/skills" className="text-sm font-semibold text-brand-400 hover:underline">
 {dict.browseSkills}
 </Link>
 );

 return (
 <WidgetCard title={dict.dashboardTitle} action={browse}>
 {error && <p role="alert" className="mb-3 text-sm font-semibold text-red-400">{error}</p>}
 {items.length === 0 ? (
 <p className="max-w-prose text-sm text-[var(--ink-muted)]">{dict.dashboardEmptyBody}</p>
 ) : (
 <ul className="divide-y divide-[var(--line)]">
 {items.map((skill) => (
 <li key={skill.installedId} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
 <div className="grid min-w-0 flex-1 gap-x-6 gap-y-2 @3xl:grid-cols-[minmax(0,1fr)_14rem]">
 <div className="min-w-0">
 <div className="flex flex-wrap items-center gap-2">
 <p className="text-sm font-bold text-[var(--ink)]">{skill.name}</p>
 <RiskBadge risk={skill.risk} dict={dict} />
 {skill.owner === "user" && <span className="text-xs text-[var(--ink-muted)]">{dict.ownerUser}</span>}
 </div>
 <p className="mt-1 line-clamp-2 max-w-prose text-sm text-[var(--ink-muted)]">{skill.description}</p>
 </div>
 <div className="text-sm text-[var(--ink-muted)]">
 <p className="font-semibold text-[var(--ink)]">{agentNames[skill.agentSlug] ?? skill.agentSlug}</p>
 <p>{skill.uses > 0 ? fill(dict.dashboardUses, { n: skill.uses }) : dict.neverUsed}</p>
 {skill.lastUsedAt && <p>{dict.lastUse} {dates.format(new Date(skill.lastUsedAt))}</p>}
 </div>
 </div>
 <Switch
 checked={skill.enabled}
 onChange={(next) => {
 if (busy !== skill.installedId) void toggle(skill.installedId, skill.agentSlug, next);
 }}
 label={`${skill.enabled ? dict.disable : dict.enable}: ${skill.name}`}
 />
 </li>
 ))}
 </ul>
 )}
 </WidgetCard>
 );
}
