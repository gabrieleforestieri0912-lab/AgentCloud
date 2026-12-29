import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import BusinessProfileForm from "@/components/brain/BusinessProfileForm";
import BusinessSettings from "@/components/brain/BusinessSettings";
import { accountIdentityFromUser } from "@/lib/account-identity";
import { isBusinessId } from "@/lib/businesses";
import { brainCopy } from "@/lib/i18n/brain";
import { getLocale } from "@/lib/i18n/locale";
import { getSessionUser } from "@/lib/supabase/server";

type PageProps = { searchParams: Promise<{ project?: string | string[] }> };

/**
 * Business Brain: profilo delle attività (?project=<id> ne apre una, altrimenti
 * quella attiva) o contesto di un progetto della chat.
 */
export default async function BusinessBrainPage({ searchParams }: PageProps) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/dashboard/brain");
  const { project } = await searchParams;
  const projectId = (typeof project === "string" && project) || undefined;
  const copy = brainCopy(await getLocale());
  return (
    <DashboardShell email={user.email ?? ""} account={accountIdentityFromUser(user)}>
      <div className="mx-auto w-full max-w-3xl px-4 pb-24 sm:px-6">
        <header className="pt-10 pb-6 sm:pt-14">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)]">{copy.title}</h1>
          <p className="mt-1 max-w-xl text-sm text-[var(--ink-muted)]">{copy.subtitle}</p>
        </header>
        <div className="rounded-2xl border border-line surface-glass-60 p-5 sm:p-6">
          {projectId && !isBusinessId(projectId) ? (
            <BusinessProfileForm projectId={projectId} />
          ) : (
            <BusinessSettings key={projectId} initialId={projectId} />
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
