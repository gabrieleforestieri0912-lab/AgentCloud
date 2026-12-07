import { redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import BusinessBrainEditor from "@/components/brain/BusinessBrainEditor";
import { accountIdentityFromUser } from "@/lib/account-identity";
import { getSessionUser } from "@/lib/supabase/server";

type PageProps = { searchParams: Promise<{ project?: string | string[] }> };

/**
 * Business Brain: contesto aziendale dell'account ("default") o di un
 * progetto della chat (?project=<id>).
 */
export default async function BusinessBrainPage({ searchParams }: PageProps) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/dashboard/brain");
  const { project } = await searchParams;
  const projectId = (typeof project === "string" && project) || "default";
  return (
    <DashboardShell email={user.email ?? ""} account={accountIdentityFromUser(user)}>
      <BusinessBrainEditor projectId={projectId} />
    </DashboardShell>
  );
}
