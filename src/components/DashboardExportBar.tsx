"use client";

/**
 * DashboardExportBar — Barra di esportazione per la dashboard.
 *
 * Mostra pulsanti PDF e Looker Studio per esportare i dati della dashboard.
 */

import ExportReportButton from "./ExportReportButton";
import { useLanguage } from "./LanguageProvider";

type DashboardExportBarProps = {
 agentName: string;
 agentSlug: string;
 totalRuns: number;
 totalTokens: number;
 estimatedCostCents: number;
 daily: Array<{ date: string; runs: number; tokens: number }>;
};

export default function DashboardExportBar({
 agentName,
 agentSlug,
 totalRuns,
 totalTokens,
 estimatedCostCents,
 daily,
}: DashboardExportBarProps) {
 const { dict } = useLanguage();
 const eb = dict.dashboardExportBar;
 return (
 <div className="flex items-center justify-between rounded-lg border border-line-hair surface-raised p-4">
 <div>
 <p className="text-sm font-bold text-[var(--ink)]">{eb.title}</p>
 <p className="text-xs text-[var(--ink-faint)]">{eb.desc}</p>
 </div>
 <ExportReportButton
 type="dashboard"
 stats={{
 agentName,
 totalRuns,
 totalTokens,
 estimatedCostCents,
 daily,
 }}
 agentName={agentName}
 agentSlug={agentSlug}
 />
 </div>
 );
}
