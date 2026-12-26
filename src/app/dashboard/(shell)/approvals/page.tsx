import { redirect } from "next/navigation";
import { readAgentNames } from "@/lib/agents/agent-settings-store";
import { getSessionUser, createClient } from "@/lib/supabase/server";
import DashboardShell from "@/components/DashboardShell";
import ApprovalsManager, {
 type ApprovalView,
 type AutonomyView,
} from "@/components/ApprovalsManager";
import { accountIdentityFromUser } from "@/lib/account-identity";
import { PROMOTION_THRESHOLD } from "@/lib/agents/autonomy";
import { getAgentBySlug, localizeAgent } from "@/lib/agents";
import { sortByUrgency } from "@/lib/agents/urgency";
import { getLocale } from "@/lib/i18n/locale";

/**
 * Pagina Approvazioni (Fase 4): le proposte d'azione degli agenti L1 aspettano
 * una decisione umana qui. Server component: carica approvazioni (client
 * utente, quindi la RLS filtra già per tenant) e righe di autonomia con lo
 * stesso client — nessun dato altrui attraversa la pagina.
 */
export default async function ApprovalsPage() {
 const user = await getSessionUser();
 if (!user) redirect("/login");

 const client = await createClient();
 const locale = await getLocale();
 const [names, approvalsRows, autonomyRows, ownedRows] = await Promise.all([
 readAgentNames(user.id),
 client
 .from("agent_approvals")
 .select("*")
 .eq("tenant_id", user.id)
 .order("created_at", { ascending: false })
 .limit(100),
 client
 .from("agent_autonomy")
 .select("*")
 .eq("tenant_id", user.id)
 .order("agent_slug"),
 client
 .from("user_agents")
 .select("agent_slug")
 .eq("user_id", user.id)
 .eq("status", "active"),
 ]);
 // Agenti attivi: ognuno ha un link alle sue impostazioni (livello,
 // conferme, budget), anche prima di avere righe di autonomia.
 const agentNames = [...new Set((ownedRows.data ?? []).map((r) => String(r.agent_slug)))].map((slug) => {
 const agent = getAgentBySlug(slug);
 return { slug, name: agent ? localizeAgent(agent, locale, names).shortName : slug };
 });

 const rows = (approvalsRows.data ?? []) as ApprovalView[];
 const pending = sortByUrgency(rows.filter((r) => r.stato === "pending"), (r) => r.azione.input?.urgency);
 const decided = rows
 .filter((r) => r.stato !== "pending")
 .slice(0, 30);
 const autonomy = (autonomyRows.data ?? []) as AutonomyView[];

 return (
 <DashboardShell
 email={user?.email ?? ""}
 account={accountIdentityFromUser(user)}
 >
 <ApprovalsManager
 pending={pending}
 decided={decided}
 autonomy={autonomy}
 promotionThreshold={PROMOTION_THRESHOLD}
 agents={agentNames}
 />
 </DashboardShell>
 );
}
