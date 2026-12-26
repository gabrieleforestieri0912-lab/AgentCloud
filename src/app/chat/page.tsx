import type { Metadata } from "next";
import ChatInterface from "@/components/ChatInterface";
import SignupSourceQuestion from "@/components/SignupSourceQuestion";
import { shouldAskSignupSource } from "@/lib/attribution";
import { GhostModeProvider } from "@/components/GhostModeProvider";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getSessionUser } from "@/lib/supabase/server";
import { accountIdentityFromUser } from "@/lib/account-identity";

import { pageSeo } from "@/lib/seo";
import { AGENT_RUNTIME } from "@/lib/agents/registry";
import { getAgentBySlug, getEnabledAgentSlugs, localizeAgent } from "@/lib/agents";
import { readAgentNames } from "@/lib/agents/agent-settings-store";
import { getOwnedAgentSlugs } from "@/lib/agents/ownership";
import { checkFreeUsage } from "@/lib/billing/free-usage";

// Pagina /chat: server component che decide l'accesso (utente Supabase oppure
// codice di accesso), risolve quali agenti mostrare nel selettore e passa
// query/agente iniziali alla ChatInterface client.
export async function generateMetadata(): Promise<Metadata> {
 const locale = await getLocale();
 const { chat } = getDictionary(locale);
 const title = chat.metaTitle;
 const description = chat.metaDescription;
 return pageSeo({ title, description, path: "/chat", locale });
}

export default async function ChatPage(props: {
 searchParams?: Promise<{ q?: string; agent?: string; start?: string }>;
}) {
 const locale = await getLocale();
 const dict = getDictionary(locale);
 const user = await getSessionUser();

 const searchParams = await props.searchParams;
 const initialQuery = searchParams?.q;
 const landingStart =
 searchParams?.start === "1" && Boolean(initialQuery?.trim());
 // Un agente senza motore (ancora "in arrivo") risponderebbe solo con un
 // errore: la chat si apre sull'assistente.
 const agentParam =
 typeof searchParams?.agent === "string" && AGENT_RUNTIME[searchParams.agent] ? searchParams.agent : undefined;

 // Gli admin / possessori del codice senza utente Supabase vedono in chat
 // l'intero catalogo (stessa gestione degli utenti normali, con cronologia).
 // Gli agenti posseduti dall'utente (abbonamento attivo in `user_agents`)
 // hanno la precedenza: chi li ha li vede sempre. Chi non possiede nulla
 // vede comunque gli agenti abilitati finché dura la prova gratuita.
 const agentNames = user ? await readAgentNames(user.id) : {};
 const displayName = (slug: string) => {
 const agent = getAgentBySlug(slug);
 return agent ? localizeAgent(agent, locale, agentNames).name : AGENT_RUNTIME[slug]?.name ?? slug;
 };
 let availableAgents: { slug: string; name: string }[] = [];
 let ownedAgentSlugs: string[] = [];
 let trialAgentSlugs: string[] = [];
 if (user) {
 ownedAgentSlugs = await getOwnedAgentSlugs(user.id, user);
 availableAgents = ownedAgentSlugs.map((slug) => ({
 slug,
 name: displayName(slug),
 }));
 }

 // Chi non possiede agenti non resta a botte ferme: la prova gratuita vale
 // per QUALSIASI agente (/api/agent/run non chiede il possesso, conta solo i
 // crediti della prova), quindi il selettore mostra l'elenco ristretto degli
 // agenti abilitati dai feature flag — il gateway vero resta la prova, non
 // l'acquisto. Finita la prova (piano Free) resta solo l'assistente.
 const onFreePlan = user && availableAgents.length === 0 ? (await checkFreeUsage(user.id)).onFreePlan : false;
 if (availableAgents.length === 0 && !onFreePlan) {
 trialAgentSlugs = getEnabledAgentSlugs()
	.filter((slug) => Boolean(AGENT_RUNTIME[slug]));
 availableAgents = trialAgentSlugs.map((slug) => ({
	slug,
	name: displayName(slug),
 }));
 }

 // La chat è sempre usabile con l'assistente generico, anche senza agenti acquistati
 if (availableAgents.length === 0) {
 availableAgents = [{ slug: "", name: dict.chat.assistantName }];
 }

 // Quando la CTA del marketplace apre la chat per un agente specifico
 // (/chat?agent=<slug>), mostriamo il nome (localizzato) dell'agente
 // nell'intestazione, così il visitatore sa con chi sta parlando — anche
 // prima di possederlo.
 const agentLabel = agentParam ? displayName(agentParam) : undefined;

 return (
 <main className="min-h-dvh">
 {/*
 Modalità Ghost (chat incognito): il provider tiene lo stato volatile
 della modalità (niente storage, niente URL). Al refresh o alla chiusura
 della tab tutto torna allo stato iniziale e la chat fantasma sparisce.
 */}
 <GhostModeProvider>
 <ChatInterface
 account={accountIdentityFromUser(user)}
 initialQuery={initialQuery}
 landingStart={landingStart}
 isAuthenticated={Boolean(user)}
 agentId={agentParam}
 agentLabel={agentLabel}
 availableAgents={availableAgents}
 agentNames={agentNames}
				 ownedAgentSlugs={ownedAgentSlugs}
				 trialAgentSlugs={trialAgentSlugs}
 />
 </GhostModeProvider>
 {/* Account nuovi: "Come ci hai conosciuto?" (lib/attribution.ts). */}
 {user && shouldAskSignupSource(user) && <SignupSourceQuestion />}
 </main>
 );
}
