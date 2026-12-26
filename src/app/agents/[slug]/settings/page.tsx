import { notFound, redirect } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import AgentSettingsPanel from "@/components/agent/AgentSettingsPanel";
import AgentDocumentsCard from "@/components/agent/AgentDocumentsCard";
import SupportInboxWatchCard from "@/components/agent/SupportInboxWatchCard";
import { accountIdentityFromUser } from "@/lib/account-identity";
import { getAgentBySlug, localizeAgent } from "@/lib/agents";
import { getManifest } from "@/lib/core/manifest-registry";
import { getLocale } from "@/lib/i18n/locale";
import { createClient, getSessionUser } from "@/lib/supabase/server";

/**
 * Impostazioni di un agente (autonomia, conferme, budget, notifiche).
 * Server component: verifica la sessione e se l'agente è attivo
 * sull'account; il pannello carica e salva i valori via API.
 */
export default async function AgentSettingsPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const agent = getAgentBySlug(slug);
  if (!agent) notFound();

  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/agents/${slug}/settings`)}`);

  const locale = await getLocale();
  const client = await createClient();
  const owned = client
    ? Boolean(
        (
          await client
            .from("user_agents")
            .select("agent_slug")
            .eq("user_id", user.id)
            .eq("agent_slug", slug)
            .eq("status", "active")
            .maybeSingle()
        ).data,
      )
    : false;

  return (
    <DashboardShell email={user.email ?? ""} account={accountIdentityFromUser(user)}>
      <AgentSettingsPanel
        agentSlug={slug}
        agentName={localizeAgent(agent, locale).name}
        owned={owned}
        extra={
          owned ? (
            <>
              {slug === "support-agent" && <SupportInboxWatchCard />}
              {getManifest(slug)?.routing.allowRag && <AgentDocumentsCard agentSlug={slug} />}
            </>
          ) : null
        }
      />
    </DashboardShell>
  );
}
