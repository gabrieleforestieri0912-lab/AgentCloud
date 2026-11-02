"use client";

/**
 * DashboardCharts — Grafici e diagrammi della dashboard.
 *
 * Usa Recharts per visualizzare:
 * - Bar chart: esecuzioni giornaliere ultimi 7 giorni
 * - Area chart: token utilizzati per giorno
 * - Pie chart: distribuzione uso per agente
 * - Stat cards: riepilogo numerico
 */
import { useMemo } from "react";
import { DATE_LOCALES, type Locale } from "@/lib/i18n/constants";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  BarChart3,
  Activity,
  Coins,
  Zap,
  TrendingUp,
  TrendingDown,
} from "lucide-react";
import { useLanguage } from "./LanguageProvider";

type DailyPoint = {
  label: string;
  date: string;
  runs: number;
  tokens: number;
};

type AgentUsage = {
  slug: string;
  name: string;
  runs: number;
  tokens: number;
};

type DashboardChartsProps = {
  daily: DailyPoint[];
  totalTokens: number;
  totalRuns: number;
  estimatedCostCents: number;
  overageCents: number;
  locale: Locale;
  agentUsage?: AgentUsage[];
};

const PIE_COLORS = [
  "#6366f1", // indigo
  "#8b5cf6", // violet
  "#ec4899", // pink
  "#f43f5e", // rose
  "#f97316", // orange
  "#eab308", // yellow
  "#22c55e", // green
  "#14b8a6", // teal
  "#06b6d4", // cyan
  "#3b82f6", // blue
];

function formatCurrency(cents: number, locale: Locale) {
  return (cents / 100).toLocaleString(DATE_LOCALES[locale], {
    style: "currency",
    currency: "EUR",
  });
}

function formatCompact(n: number, locale: Locale) {
  if (n >= 1_000_000)
    return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return n.toLocaleString(DATE_LOCALES[locale]);
}

type TooltipPayloadEntry = { color?: string; name?: string; value: number };
function CustomTooltip({ active, payload, label, locale }: { active?: boolean; payload?: TooltipPayloadEntry[]; label?: string; locale?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/80 bg-white/95 backdrop-blur-xl px-4 py-3 shadow-xl">
      <p className="text-xs font-bold text-neutral-900 mb-1">{label}</p>
      {payload.map((entry: TooltipPayloadEntry, i: number) => (
        <p key={i} className="text-xs text-neutral-400">
          <span style={{ color: entry.color }} className="font-bold">
            {entry.name}:{" "}
          </span>
          {entry.value.toLocaleString(DATE_LOCALES[(locale ?? "en") as Locale])}
        </p>
      ))}
    </div>
  );
}

export default function DashboardCharts({
  daily,
  totalTokens,
  totalRuns,
  estimatedCostCents,
  overageCents,
  locale,
  agentUsage = [],
}: DashboardChartsProps) {
  const { dict } = useLanguage();
  const dc = dict.dashboardCharts;
  const maxRuns = Math.max(1, ...daily.map((d) => d.runs));
  const maxTokens = Math.max(1, ...daily.map((d) => d.tokens));

  // Calcola trend (confronto prima vs seconda metà della settimana)
  const half = Math.floor(daily.length / 2);
  const firstHalf = daily.slice(0, half);
  const secondHalf = daily.slice(half);
  const runsFirstHalf = firstHalf.reduce((sum, d) => sum + d.runs, 0);
  const runsSecondHalf = secondHalf.reduce((sum, d) => sum + d.runs, 0);
  const trend =
    runsFirstHalf === 0
      ? 0
      : Math.round(
          ((runsSecondHalf - runsFirstHalf) / runsFirstHalf) * 100
        );

  // Pie data per agent usage
  const pieData = useMemo(() => {
    if (agentUsage.length === 0) return [];
    return agentUsage.map((a) => ({
      name: a.name,
      value: a.runs,
    }));
  }, [agentUsage]);

  return (
    <div className="space-y-6">
      {/* Stat cards row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Runs */}
        <div className="rounded-2xl border border-white/80 bg-white/70 backdrop-blur-xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15">
              <Activity size={18} className="text-brand-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">
                {formatCompact(totalRuns, locale)}
              </p>
              <p className="text-xs text-neutral-500">
                {dc.runsLabel}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {trend > 0 ? (
              <TrendingUp size={12} className="text-emerald-400" />
            ) : trend < 0 ? (
              <TrendingDown size={12} className="text-red-400" />
            ) : null}
            <span
              className={`text-xs font-bold ${
                trend > 0
                  ? "text-emerald-400"
                  : trend < 0
                  ? "text-red-400"
                  : "text-neutral-500"
              }`}
            >
              {trend > 0 ? `+${trend}%` : trend < 0 ? `${trend}%` : "—"}
            </span>
            <span className="text-xs text-neutral-500">
              {dc.vsFirstHalf}
            </span>
          </div>
        </div>

        {/* Tokens */}
        <div className="rounded-2xl border border-white/80 bg-white/70 backdrop-blur-xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/15">
              <Coins size={18} className="text-purple-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">
                {formatCompact(totalTokens, locale)}
              </p>
              <p className="text-xs text-neutral-500">
                {dc.tokensUsed}
              </p>
            </div>
          </div>
          <p className="text-xs text-neutral-500">
            {dc.thisMonth}
          </p>
        </div>

        {/* Cost */}
        <div className="rounded-2xl border border-white/80 bg-white/70 backdrop-blur-xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15">
              <Zap size={18} className="text-emerald-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">
                {formatCurrency(estimatedCostCents, locale)}
              </p>
              <p className="text-xs text-neutral-500">
                {dc.estimatedCost}
              </p>
            </div>
          </div>
          <p className="text-xs text-neutral-500">
            {dc.includedInPlan}
          </p>
        </div>

        {/* Overage */}
        <div className="rounded-2xl border border-white/80 bg-white/70 backdrop-blur-xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15">
              <BarChart3 size={18} className="text-orange-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-neutral-900">
                {formatCurrency(overageCents, locale)}
              </p>
              <p className="text-xs text-neutral-500">
                {dc.overage}
              </p>
            </div>
          </div>
          <p className="text-xs text-neutral-500">
            {overageCents === 0 ? dc.noOverage : dc.extraCharges}
          </p>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Runs bar chart */}
        <div className="rounded-2xl border border-white/80 bg-white/70 backdrop-blur-xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <h3 className="flex items-center gap-2 text-sm font-bold text-neutral-900 mb-4">
            <BarChart3 size={16} className="text-brand-400" />
            {dc.runsLast7}
          </h3>

          {daily.every((d) => d.runs === 0) ? (
            <p className="py-16 text-center text-sm text-neutral-500">
              {dc.noRuns}
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={daily} barCategoryGap="20%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#737373", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: "#737373", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={35}
                />
                <Tooltip content={<CustomTooltip locale={locale} />} />
                <Bar
                  dataKey="runs"
                  name={dc.runs}
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Agent usage pie chart */}
        <div className="rounded-2xl border border-white/80 bg-white/70 backdrop-blur-xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <h3 className="flex items-center gap-2 text-sm font-bold text-neutral-900 mb-4">
            <Zap size={16} className="text-purple-400" />
            {dc.usageByAgent}
          </h3>

          {pieData.length === 0 ? (
            <p className="py-16 text-center text-sm text-neutral-500">
              {dc.noUsage}
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {pieData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  content={<CustomTooltip locale={locale} />}
                />
              </PieChart>
            </ResponsiveContainer>
          )}

          {/* Legend */}
          {pieData.length > 0 && (
            <div className="mt-3 space-y-1.5">
              {pieData.slice(0, 5).map((entry, i) => (
                <div key={entry.name} className="flex items-center gap-2 text-xs">
                  <div
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: PIE_COLORS[i % PIE_COLORS.length] }}
                  />
                  <span className="truncate text-neutral-400 flex-1">
                    {entry.name}
                  </span>
                  <span className="font-bold text-neutral-900">{entry.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Token usage area chart */}
      {daily.some((d) => d.tokens > 0) && (
        <div className="rounded-2xl border border-white/80 bg-white/70 backdrop-blur-xl p-5 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
          <h3 className="flex items-center gap-2 text-sm font-bold text-neutral-900 mb-4">
            <Coins size={16} className="text-purple-400" />
            {dc.tokensPerDay}
          </h3>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={daily}>
              <defs>
                <linearGradient id="tokenGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
              <XAxis
                dataKey="label"
                tick={{ fill: "#737373", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#737373", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={50}
                tickFormatter={(v) => formatCompact(v, locale)}
              />
              <Tooltip content={<CustomTooltip locale={locale} />} />
              <Area
                type="monotone"
                dataKey="tokens"
                name={dc.tokensUsed}
                stroke="#8b5cf6"
                strokeWidth={2}
                fill="url(#tokenGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
