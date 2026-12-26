import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTitle from "@/components/ui/PageTitle";
import BrandLogo from "@/components/BrandLogo";
import { getLocale } from "@/lib/i18n/locale";
import { DATE_LOCALES } from "@/lib/i18n/constants";
import { getDictionary, t } from "@/lib/i18n/dictionaries";
import { pageSeo } from "@/lib/seo";
import { INTEGRATIONS } from "@/lib/integrations";
import { getIntegrationDescription } from "@/lib/i18n/integrations";
import { getSessionUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ArrowRight, Sparkles, Plug, Clock3, CheckCircle2, Link2, Unlink } from "@/components/icons";

export async function generateMetadata(): Promise<Metadata> {
 const locale = await getLocale();
 const dict = getDictionary(locale);
 const title = `${dict.integrationsPage.integrationsLabel}: Gmail, Shopify, Slack, HubSpot`;
 const description = dict.integrationsPage.metaDescription;
 return pageSeo({ title, description, path: "/integrations", locale });
}

export default async function IntegrationsPage() {
 const locale = await getLocale();
 const dict = getDictionary(locale);
 // "2 min" / "2 minuti" scritti come vuole la lingua, per i passi di ogni scheda.
 const minutes = (unitDisplay: "short" | "long") =>
 new Intl.NumberFormat(DATE_LOCALES[locale], { style: "unit", unit: "minute", unitDisplay }).format(2);

 // Check real connection status
 const user = await getSessionUser();
 const connectedProviders: Record<string, boolean> = {};

 if (user?.id) {
 const admin = createAdminClient();
 if (admin) {
 // Check Shopify connections
 const { data: shopifyRows } = await admin
 .from("shopify_connections")
 .select("shop_domain")
 .eq("user_id", user.id)
 .is("uninstalled_at", null)
 .limit(1);
 if (shopifyRows && shopifyRows.length > 0) {
 connectedProviders["shopify"] = true;
 }

 // Check Google connections
 const { data: googleRow } = await admin
 .from("google_connections")
 .select("user_id")
 .eq("user_id", user.id)
 .maybeSingle();
 if (googleRow) {
 connectedProviders["gmail"] = true;
 connectedProviders["googlecalendar"] = true;
 }

 // Check generic integrations (tenant_integrations)
 const { data: tenantRows } = await admin
 .from("tenant_integrations")
 .select("provider")
 .eq("tenant_id", user.id)
 .eq("status", "connected");
 for (const row of tenantRows ?? []) {
 connectedProviders[row.provider.toLowerCase()] = true;
 }
 }
 }

  // Un marchio puo' comparire in due categorie (Mailchimp, per esempio):
  // sullo sfoglio ogni tool compare una volta sola, altrimenti React si
  // ritrova due chiavi uguali e la griglia puo' duplicare o saltare card.
  const seenBrands = new Set<string>();
  const available = INTEGRATIONS.filter((i) => {
    if (!i.available || seenBrands.has(i.brand)) return false;
    seenBrands.add(i.brand);
    return true;
  });
  // Stessa regola per i tool in arrivo: un marchio una volta sola.
  const seenComing = new Set<string>();
  const comingSoon = INTEGRATIONS.filter((i) => {
    if (i.available || seenComing.has(i.brand)) return false;
    seenComing.add(i.brand);
    return true;
  });

 return (
 <main className="relative min-h-dvh overflow-x-hidden surface-base">
 {/* Sfondo — stesso linguaggio della landing e di /agents: il gradiente scuro
 con radiali e hairline vive nel layer fisso; le bolle (z-0) stanno sopra
 il gradiente e sotto il contenuto (z-10), altrimenti resterebbero
 coperte da un fondo opaco. Replica la homepage 1:1. */}
 <div className="pointer-events-none fixed inset-0">
 <div className="absolute inset-0 dark-gradient-main" />
 <div className="absolute inset-0 opacity-[0.35] page-aurora" />
 </div>

 <Navbar />
 <section className="relative z-content px-4 pb-16 pt-28 sm:px-6 lg:px-8">
 <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)]">
 <div className="mb-10 text-center">
 <div className="mb-4 flex items-center justify-center gap-2">
 <Plug size={13} className="text-brand-400" />
 <span className="text-xs font-bold text-brand-400">
 {dict.integrationsPage.integrationsLabel}
 </span>
 </div>
 <PageTitle title={dict.integrationsPage.connectYourTools} />
 <p className="mx-auto mt-3 max-w-2xl text-lg leading-8 text-[var(--ink-muted)]">
 {dict.integrationsPage.integrationsDesc}
 </p>
 <div className="mt-6 flex justify-center gap-3">
 <Link
 href="/agents"
 className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:bg-brand-400"
 >
 {dict.integrationsPage.browseAgents} <ArrowRight size={14} />
 </Link>
 <Link href="/contact"
 className="inline-flex items-center gap-2 rounded-full border border-line surface-tint px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover"
 >
 <Sparkles size={14} /> {dict.integrationsPage.requestDemo}
 </Link>
 </div>
 <p className="mx-auto mt-3 max-w-2xl text-xs text-[var(--ink-faint)]">{dict.integrationsPage.guideIntro}</p>
 </div>

 <div className="mb-8 flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
 <CheckCircle2 size={16} className="text-emerald-400" />
 {`${dict.integrationsPage.availableNow} · ${available.length}`}
 </div>
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
 {available.map((app) => {
 const isConnected = connectedProviders[app.brand.toLowerCase()] || false;
 return (
 <div
 key={app.brand}
 className="relative rounded-xl border border-line-hair surface-raised p-5 flex flex-col"
 >
 {user && (
 <div className="absolute end-3 top-3">
 {isConnected ? (
 <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
 <Link2 size={10} />
 {dict.integrationsGrid.connectedStatus}
 </span>
 ) : (
 <span className="inline-flex items-center gap-1 rounded-full bg-neutral-500/15 px-2 py-0.5 text-[10px] font-bold text-[var(--ink-faint)]">
 <Unlink size={10} />
 {dict.integrationsGrid.notConnected}
 </span>
 )}
 </div>
 )}
 <div className="flex h-10 w-10 items-center justify-center rounded-lg surface-tint">
 <BrandLogo slug={app.brand} size={22} />
 </div>
 <h3 className="mt-3 font-bold text-[var(--ink)]">{app.name}</h3>
 <p className="flex flex-wrap items-center gap-x-1.5 text-xs font-semibold text-[var(--ink-faint)]">
 <span>{app.category}</span>
 {/* Requisito di Fase 4: rendere visibile che il collegamento
 è gratuito. Solo se non è già collegato. */}
 {!isConnected && (
 <span
 title={dict.integrationsGrid.freeBadgeTitle}
 className="inline-flex items-center rounded-full bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300"
 >
 {dict.integrationsGrid.freeBadge}
 </span>
 )}
 </p>
 <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">{getIntegrationDescription(app.description, dict.integrationDescriptions)}</p>
 {/* Guida integrata nel flusso — 3 passi sempre visibili, non un bottone a parte */}
 <ol className="mt-3 space-y-1.5 rounded-xl border border-line-hair surface-tint-faint p-3">
 <li className="flex gap-2 text-xs leading-5 text-[var(--ink-quiet)]"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-bold text-neutral-900">1</span><span>{t(dict.integrationsPage.stepChoose, { name: app.name })}</span></li>
 <li className="flex gap-2 text-xs leading-5 text-[var(--ink-quiet)]"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-500 text-[10px] font-bold text-[var(--ink)]">2</span><span>{t(dict.integrationsPage.stepAuth, { time: minutes("short") })}</span></li>
 <li className="flex gap-2 text-xs leading-5 text-[var(--ink-muted)]"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line surface-sunken text-[10px] font-bold">3</span><span>{dict.integrationsPage.stepUse}</span></li>
 </ol>
 <Link
 href={user ? "/dashboard/connections" : (app.agentSlug ? `/agents/${app.agentSlug}` : "/agents")}
 className="mt-3 inline-flex items-center justify-center gap-1.5 rounded-full bg-brand-500 px-4 py-2 text-sm font-bold text-[var(--ink)] hover:bg-brand-400"
 >
 {isConnected ? dict.integrationsPage.manageButton : t(dict.integrationsPage.connectButton, { time: minutes("long") })} <ArrowRight size={14} />
 </Link>
 </div>
 );
 })}
 </div>

 <div className="mt-10 flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
 <Clock3 size={16} className="text-amber-400" />
 {`${dict.integrationsPage.comingSoon} · ${comingSoon.length}`}
 </div>
 <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mt-4">
 {comingSoon.map((app) => (
 <Link
 key={app.brand}
 href="/contact"
 className="rounded-xl border border-line-hair surface-glass-60 p-5 hover:border-line-hover hover:surface-hover-raised transition-colors"
 >
 <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg surface-tint opacity-80">
 <BrandLogo slug={app.brand} size={22} />
 </div>
 <h3 className="font-bold text-[var(--ink)]">{app.name}</h3>
 <p className="text-xs font-semibold text-[var(--ink-faint)]">{app.category}</p>
 <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">{getIntegrationDescription(app.description, dict.integrationDescriptions)}</p>
 <span className="mt-3 inline-flex rounded-full bg-amber-500/15 px-2 py-1 text-xs font-bold text-amber-300">
 {dict.integrationsPage.comingSoon}
 </span>
 </Link>
 ))}
 </div>
 </div>
 </section>
 <Footer />
 </main>
 );
}
