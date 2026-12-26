import { redirect } from "next/navigation";
import { BarChart3 } from "@/components/icons";
import { getSessionUser } from "@/lib/supabase/server";
import { resolveIsAdmin } from "@/lib/admin-access";
import { createAdminClient } from "@/lib/supabase/admin";
import { countBySource, type SignupSourceId } from "@/lib/attribution";
import AppHeader from "@/components/AppHeader";

export const dynamic = "force-dynamic";

const PERIODS = [7, 30, 90] as const;
const DAY = 86_400_000;
const PAGE_SIZE = 1000;
const MAX_PAGES = 20;

const NAMES: Record<SignupSourceId | "unknown", string> = {
  youtube: "YouTube",
  tiktok: "TikTok",
  instagram: "Instagram",
  x: "X / Twitter",
  reddit: "Reddit",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  google: "Ricerca Google",
  ai_assistant: "ChatGPT o altra AI",
  friend: "Passaparola",
  other: "Altro",
  unknown: "Non indicata",
};

// La lettura dell'orologio vive fuori dal render (react-hooks/purity), come
// nella dashboard.
function daysAgo(days: number): Date {
  return new Date(Date.now() - days * DAY);
}

/**
 * Registrazioni per canale di provenienza (vedi lib/attribution.ts): quante
 * arrivano da YouTube, TikTok, Instagram, X, Reddit… negli ultimi 7/30/90
 * giorni. Solo admin.
 */
export default async function AdminSourcesPage() {
  const user = await getSessionUser();
  if (!(await resolveIsAdmin(user))) redirect("/login");

  const db = createAdminClient();
  if (!db) return <div className="p-8 text-[var(--ink)]">DB non configurato</div>;

  const users: { created_at: string; app_metadata?: Record<string, unknown> | null }[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: PAGE_SIZE });
    if (error || !data) break;
    users.push(...data.users.map((u) => ({ created_at: u.created_at, app_metadata: u.app_metadata })));
    if (data.users.length < PAGE_SIZE) break;
  }

  const byPeriod = PERIODS.map((days) => countBySource(users, daysAgo(days)));
  const sources = [...new Set(byPeriod.flatMap((rows) => rows.map((r) => r.source)))];
  const value = (period: number, source: string) =>
    byPeriod[period].find((r) => r.source === source)?.signups ?? 0;
  sources.sort((a, b) => value(2, b) - value(2, a));
  const totals = byPeriod.map((rows) => rows.reduce((sum, r) => sum + r.signups, 0));

  return (
    <main className="min-h-dvh surface-base">
      <AppHeader variant="dashboard" title="Provenienza — Admin" subtitle={user?.email ?? ""} />
      <section className="px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[var(--container-narrow)]">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400">
              <BarChart3 size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[var(--ink)]">Registrazioni per canale</h1>
              <p className="text-sm text-[var(--ink-faint)]">
                Dal browser dell&apos;app social usata per registrarsi o dalla risposta a &quot;Come ci hai conosciuto?&quot;.
              </p>
            </div>
          </div>

          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line-strong text-start text-[var(--ink-muted)]">
                <th scope="col" className="py-2 text-start font-semibold">Canale</th>
                {PERIODS.map((days) => (
                  <th key={days} scope="col" className="py-2 text-end font-semibold tabular-nums">
                    {days} giorni
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sources.map((source) => (
                <tr key={source} className="border-b border-line">
                  <th scope="row" className="py-2.5 text-start font-medium text-[var(--ink)]">
                    {NAMES[source as SignupSourceId | "unknown"] ?? source}
                  </th>
                  {PERIODS.map((days, i) => (
                    <td key={days} className="py-2.5 text-end tabular-nums text-[var(--ink-quiet)]">
                      {value(i, source)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <th scope="row" className="py-2.5 text-start font-bold text-[var(--ink)]">Totale</th>
                {totals.map((total, i) => (
                  <td key={PERIODS[i]} className="py-2.5 text-end font-bold tabular-nums text-[var(--ink)]">
                    {total}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
          <p className="mt-4 text-xs text-[var(--ink-faint)]">
            Gli account creati prima di questa funzione risultano &quot;Non indicata&quot;.
          </p>
        </div>
      </section>
    </main>
  );
}
