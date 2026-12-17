import type { Metadata } from "next";
import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import { DashboardVisitorsDetail } from "@/components/visitors/SiteVisitors";
import { accountIdentityFromUser } from "@/lib/account-identity";
import { visitorsCopy } from "@/lib/i18n/visitors";
import { getLocale } from "@/lib/i18n/locale";
import { getSessionUser } from "@/lib/supabase/server";

/** Visitatori dei siti pubblicati: globo, paesi, pagine, provenienza, dispositivi. */
export async function generateMetadata(): Promise<Metadata> {
  return { title: visitorsCopy(await getLocale()).title, robots: { index: false, follow: false } };
}

export default async function VisitorsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/dashboard/visitors");
  const copy = visitorsCopy(await getLocale());
  return (
    <DashboardShell email={user.email ?? ""} account={accountIdentityFromUser(user)}>
      <div className="px-4 pb-16 sm:px-6 lg:px-8">
        <h1 className="mx-auto max-w-6xl pb-6 pt-10 text-2xl font-bold tracking-tight text-[var(--ink)] sm:pt-14">{copy.title}</h1>
        <DashboardVisitorsDetail />
      </div>
    </DashboardShell>
  );
}
