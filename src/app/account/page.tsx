import { redirect } from "next/navigation";

import { getSessionUser } from "@/lib/supabase/server";
import { accountIdentityFromUser } from "@/lib/account-identity";
import { resolveIsAdmin } from "@/lib/admin-access";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import AccountClient from "./account-client";
import SettingsClient from "../settings/settings-client";
import SettingsShell from "@/components/SettingsShell";
import DangerZone from "./danger-zone";
import { t } from "@/lib/i18n/interpolate";
import SetupPreferences from "@/components/SetupPreferences";
import { listShopifyConnections } from "@/lib/shopify/connections";
import { getGoogleConnectionSummary } from "@/lib/google/connections";
import { createAdminClient } from "@/lib/supabase/admin";
import { AGENTS, localizeAgent } from "@/lib/agents";
import BusinessSettings from "@/components/brain/BusinessSettings";
import { BUSINESS_SETTINGS_COPY } from "@/lib/i18n/business-settings";
import { KeyRound, Store } from "@/components/icons";

export default async function AccountPage() {
 const locale = await getLocale();

 const user = await getSessionUser();
 if (!user) redirect("/login");

 const email = user.email ?? "";
 const fullName =
 typeof user.user_metadata?.full_name === "string"
 ? user.user_metadata.full_name
 : "";
 const firstName = fullName.split(" ")[0] || email.split("@")[0] || "Utente";
 const isAdmin = await resolveIsAdmin(user);
 const createdAt =
 (user as unknown as { created_at?: string })?.created_at ?? null;

 let plan: string | null = null;
 let shopifyShops: string[] = [];
 let googleEmail: string | null = null;

 const db = createAdminClient(); if (db) {
 const { data: agents } = await db
 .from("user_agents")
 .select("agent_slug")
 .eq("user_id", user.id)
 .limit(1);
 const slug: string | null = agents?.[0]?.agent_slug ?? null;
 const agent = AGENTS.find((a) => a.slug === slug);
 plan = agent ? localizeAgent(agent, locale).name : slug;
 }
 shopifyShops = (await listShopifyConnections(user.id).catch(() => []))
 .filter((c) => c.connected)
 .map((c) => c.shopDomain);
 const g = await getGoogleConnectionSummary(user.id).catch(() => null);
 googleEmail = g?.googleEmail ?? null;

 const dict = getDictionary(locale);

 return (
 <SettingsShell email={email} account={accountIdentityFromUser(user)}>
 <div>
 <h1 className="text-3xl font-bold text-[var(--ink)]">
 {dict.accountPage.title}
 </h1>
 <p className="mt-2 text-[var(--ink-muted)]">
 {dict.accountPage.subtitle}
 </p>

 <div className="mt-6">
 <AccountClient
 initialEmail={email}
 initialName={fullName}
 firstName={firstName}
 isAdmin={isAdmin}
 isMock={false}
 createdAt={createdAt}
 plan={plan}
 shopifyShops={shopifyShops}
 googleEmail={googleEmail}
 locale={locale}
 />
 </div>

 <section id="business" aria-labelledby="business-title" className="mt-6 scroll-mt-24 rounded-2xl border border-line-hair surface-raised p-6">
 <h2 id="business-title" className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
 <Store size={16} className="text-[var(--ink-faint)]" aria-hidden />
 {BUSINESS_SETTINGS_COPY[locale].tab}
 </h2>
 <p className="mb-5 mt-2 max-w-[70ch] text-sm text-[var(--ink-muted)]">
 {BUSINESS_SETTINGS_COPY[locale].hint}
 </p>
 <BusinessSettings />
 </section>

 {/* Area riservata: la generazione di credenziali non è più inlinea */}
 <div id="developer" className="mt-6 scroll-mt-24 rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
 <KeyRound size={16} className="text-[var(--ink-faint)]" aria-hidden />
 {dict.accountPage.apiAreaTitle}
 </h2>
 <p className="mt-2 max-w-[70ch] text-sm text-[var(--ink-muted)]">
 {dict.accountPage.apiAreaDesc}
 </p>
 <a
 href="/account/developer"
 className="mt-4 inline-flex rounded-full border border-line surface-tint px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover"
 >
 {dict.accountPage.apiAreaOpen}
 </a>
 </div>

 {/* Preferenze: chat, lingua, notifiche, aspetto, privacy e dati */}
 <div id="preferences" className="mt-12 scroll-mt-24 space-y-6">
 <div>
 <h2 className="text-2xl font-bold text-[var(--ink)]">{dict.accountPage.navPreferences}</h2>
 <p className="mt-1 text-sm text-[var(--ink-muted)]">{t(dict.chat.settingsPageDesc, { email })}</p>
 </div>
 <SetupPreferences />
 <SettingsClient email={email} />
 </div>

 <div className="mt-12">
 <DangerZone />
 </div>
 </div>
 </SettingsShell>
 );
}
