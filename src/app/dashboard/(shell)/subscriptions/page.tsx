import { redirect } from "next/navigation";
import Link from "next/link";
import { getSessionUser } from "@/lib/supabase/server";
import { resolveIsAdmin } from "@/lib/admin-access";
import { accountIdentityFromUser } from "@/lib/account-identity";
import { createAdminClient } from "@/lib/supabase/admin";
import DashboardShell from "@/components/DashboardShell";
import { getLocale } from "@/lib/i18n/locale";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { DATE_LOCALES } from "@/lib/i18n/constants";
import { CreditCard, Calendar, CheckCircle2, XCircle, Clock, Receipt, ExternalLink, ShieldCheck, AlertCircle } from "@/components/icons";
import { billingManageCopy, isBillingNotice } from "@/lib/i18n/billing-manage";
import { t } from "@/lib/i18n/interpolate";
import { currentPlan, subscriptionState, type UserAgentRow } from "@/lib/billing/plan-change";
import { agentDisplayName } from "@/lib/agents/display-name";
import { readAgentNames } from "@/lib/agents/agent-settings-store";
import PlanControls from "@/components/PlanControls";

export default async function SubscriptionsPage({
 searchParams,
}: {
 searchParams: Promise<{ billing?: string }>;
}) {
 const { billing } = await searchParams;
 const locale = await getLocale();
 const manage = billingManageCopy(locale);
 const notice = isBillingNotice(billing) ? billing : null;
 const noticeIsError = notice === "portal_unavailable" || notice === "cancel_error";
 const dict = getDictionary(locale);
 const user = await getSessionUser();
 // Admin: accesso a tutti gli agenti, nessun billing Stripe/PayPal.
 const isAdmin = await resolveIsAdmin(user);

 const effectiveId = user?.id ?? null;
 const email = user?.email ?? "";

 const db = createAdminClient();
 let active: Array<{ agent_slug: string; status: string; activated_at: string | null; current_period_end: string | null; stripe_subscription_id: string | null; config: Record<string, unknown> | null }> = [];
 let history: Array<{ agent_slug: string; status: string; activated_at: string | null; cancelled_at: string | null; current_period_end: string | null }> = [];
 let allSubs: Array<{ agent_id: string; status: string; stripe_subscription_id: string | null; created_at: string }> = [];

 if (db && effectiveId) {
 const [{ data: ua }, { data: subs }] = await Promise.all([
 db.from("user_agents").select("agent_slug, status, activated_at, current_period_end, cancelled_at, stripe_subscription_id, config").eq("user_id", effectiveId).order("activated_at", { ascending: false }),
 db.from("subscriptions").select("agent_id, status, stripe_subscription_id, created_at").eq("user_id", effectiveId).order("created_at", { ascending: false }).limit(20),
 ]);
 const rows = (ua ?? []) as Array<{ agent_slug: string; status: string; activated_at: string | null; current_period_end: string | null; cancelled_at: string | null; stripe_subscription_id: string | null; config: Record<string, unknown> | null }>;
 active = rows.filter((r) => subscriptionState(r) !== "ended");
 // Stripe può non averci avvisato della chiusura: qui conta la scadenza, non lo stato salvato.
 const expired = rows.filter((r) => r.status === "active" && subscriptionState(r) !== "active");
 history = rows.map((r) => (expired.includes(r) ? { ...r, status: manage.expired } : r));
 allSubs = ((subs ?? []) as typeof allSubs).map((s) =>
 s.status === "active" && expired.some((r) => r.stripe_subscription_id === s.stripe_subscription_id && r.agent_slug === s.agent_id)
 ? { ...s, status: manage.expired }
 : s,
 );
 }

 const current = active.filter((r) => subscriptionState(r) === "active");
 const plan = currentPlan(current as UserAgentRow[]);

 const names = effectiveId ? await readAgentNames(effectiveId) : {};
 const agentName = (slug: string) => agentDisplayName(slug, locale, names);
 const statusLabel = (status: string) =>
 status === "active" ? dict.dashboard.active : status.startsWith("cancel") ? dict.agentRuns.statusCancelled : status;
 const formatDate = (iso: string | null) => {
 if (!iso) return "—";
 try {
 return new Date(iso).toLocaleDateString(DATE_LOCALES[locale], { day: "numeric", month: "short", year: "numeric" });
 } catch {
 return iso;
 }
 };

 return (
 <DashboardShell email={email} account={accountIdentityFromUser(user)}>
 <section className="px-4 pb-16 pt-8 sm:px-6 lg:px-8">
 <div className="mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)]">
 <div className="mb-6">
 <h1 className="text-3xl font-bold tracking-tight text-[var(--ink)]">{dict.subscriptionsPage.mySubscriptions}</h1>
 <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--ink-muted)]">
 {dict.subscriptionsPage.subscriptionsDesc}
 </p>
 </div>

 {notice && (
 <div
 role={noticeIsError ? "alert" : "status"}
 className={`mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-6 ${noticeIsError ? "border-amber-500/30 bg-amber-500/10 text-amber-200" : "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"}`}
 >
 {noticeIsError ? <AlertCircle size={16} className="mt-1 shrink-0" aria-hidden /> : <CheckCircle2 size={16} className="mt-1 shrink-0" aria-hidden />}
 {manage.notices[notice]}
 </div>
 )}

 {/* Piano attivo: cambio piano / agenti sull'abbonamento esistente. */}
 {plan && !isAdmin && <PlanControls tier={plan.tier} agents={plan.agents} />}

 {/* Billing actions — nascoste agli admin: nessun checkout Stripe/PayPal. */}
 {!isAdmin && (
 <div className="mb-6 grid gap-4 sm:grid-cols-2">
 <div className="rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]"><CreditCard size={18} className="text-brand-400" /> {dict.subscriptionsPage.billing}</h2>
 <p className="mt-2 text-sm text-[var(--ink-muted)]">{dict.subscriptionsPage.billingDesc}</p>
 <div className="mt-4 flex flex-wrap gap-2">
 <Link href="/api/billing/portal" className="o3d-button o3d-button--white inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold">
 {dict.subscriptionsPage.manageOnStripe} <ExternalLink size={14} />
 </Link>
 <Link href="/cart" className="o3d-button o3d-button--white inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold">
 {dict.subscriptionsPage.goToCart}
 </Link>
 </div>
 <p className="mt-3 text-xs text-[var(--ink-faint)]">{dict.subscriptionsPage.paypalNote}</p>
 </div>
 <div className="rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]"><Receipt size={18} className="text-emerald-400" /> {dict.subscriptionsPage.invoiceHistory}</h2>
 <p className="mt-2 text-sm text-[var(--ink-muted)]">{dict.subscriptionsPage.invoiceHistoryDesc}</p>
 <p className="mt-3 text-xs text-[var(--ink-faint)]">{dict.subscriptionsPage.localHistory}</p>
 </div>
 </div>
 )}
 {isAdmin && (
 <div className="mb-6 flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
 <ShieldCheck size={20} className="shrink-0 text-emerald-400" />
 <p className="text-sm font-semibold text-emerald-200">
 {dict.subscriptionsPage.adminNoBilling}
 </p>
 </div>
 )}

 {/* Attivi */}
 <div className="rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="text-lg font-bold text-[var(--ink)] flex items-center gap-2"><CheckCircle2 size={18} className="text-emerald-400" /> {`${dict.subscriptionsPage.active} (${current.length})`}</h2>
 {active.length === 0 ? (
 <p className="mt-4 text-sm text-[var(--ink-faint)]">{dict.subscriptionsPage.noActiveSubscriptions} <Link href="/agents" className="font-bold text-brand-400 hover:underline">{dict.subscriptionsPage.browseAgents}</Link></p>
 ) : (
 <div className="mt-4 grid gap-3 sm:grid-cols-2">
 {active.map((s) => {
 const cfg = (s.config ?? {}) as Record<string, unknown>;
 const isPaypal = Boolean(cfg.paypal);
 const isStripe = !isPaypal && Boolean(s.stripe_subscription_id?.startsWith("sub_"));
 const cancelling = cfg.cancelAtPeriodEnd === true;
 const unrenewed = subscriptionState(s) === "unrenewed";
 return (
 <div key={s.agent_slug} className={`flex flex-col rounded-xl border p-4 ${cancelling || unrenewed ? "border-amber-500/25 bg-amber-500/5" : "border-emerald-500/20 bg-emerald-500/5"}`}>
 <p className="text-sm font-bold text-[var(--ink)]">{agentName(s.agent_slug)}</p>
 <p className={`flex items-center gap-1 text-xs ${cancelling || unrenewed ? "text-amber-200" : "text-emerald-300"}`}>
 <Calendar size={12} aria-hidden />
 {dict.subscriptionsPage.activeSince} {formatDate(s.activated_at)}, {t(unrenewed ? manage.expiredOn : cancelling ? manage.endsOn : manage.renewsOn, { date: formatDate(s.current_period_end) })}
 </p>
 <div className="mt-1 flex flex-wrap gap-1">
 {isPaypal && <span className="inline-flex rounded-full surface-tint px-2 py-0.5 text-xs font-bold text-[var(--ink-muted)]">PayPal</span>}
 {!!cfg.stripeSubscriptionItemId && <span className="inline-flex rounded-full surface-tint px-2 py-0.5 text-xs font-bold text-[var(--ink-muted)]">Stripe</span>}
 </div>
 {isStripe && !isAdmin && (
 <form action="/api/billing/cancel" method="post" className="mt-3 border-t border-line-hair pt-3">
 <input type="hidden" name="agent_slug" value={s.agent_slug} />
 <input type="hidden" name="action" value={cancelling ? "resume" : "cancel"} />
 <button
 type="submit"
 className="o3d-button o3d-button--white o3d-button--sm inline-flex items-center justify-center rounded-full px-3 py-1.5 text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
 >
 {cancelling ? manage.resume : manage.cancel}
 </button>
 {!cancelling && !unrenewed && <p className="mt-1.5 text-[11px] leading-4 text-[var(--ink-faint)]">{manage.cancelConfirmHint}</p>}
 </form>
 )}
 </div>
 );
 })}
 </div>
 )}
 </div>

 {/* Storico */}
 <div className="mt-6 rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="text-lg font-bold text-[var(--ink)] flex items-center gap-2"><Clock size={18} className="text-[var(--ink-muted)]" /> {dict.subscriptionsPage.subscriptionHistory}</h2>
 {history.length === 0 ? (
 <p className="mt-4 text-sm text-[var(--ink-faint)]">{dict.subscriptionsPage.noHistory}</p>
 ) : (
 <>
 {/* Su mobile la tabella a 4 colonne costringe a scroll
 orizzontale: card label-valore sotto sm, tabella da sm in su. */}
 <ul className="mt-4 space-y-3 sm:hidden">
 {history.map((h) => (
 <li
 key={`${h.agent_slug}-${h.activated_at}`}
 className="rounded-xl border border-line-hair surface-tint-quiet p-4"
 >
 <div className="flex items-center justify-between gap-2">
 <p className="truncate text-sm font-bold text-[var(--ink)]">{agentName(h.agent_slug)}</p>
 <span
 className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${h.status === "active" ? "bg-emerald-500/15 text-emerald-300" : h.status === "canceled" ? "bg-red-500/15 text-red-300" : "surface-tint text-[var(--ink-muted)]"}`}
 >
 {statusLabel(h.status)}
 </span>
 </div>
 <p className="mt-2 text-xs text-[var(--ink-muted)]">
 {dict.subscriptionsPage.tableActivated}: {formatDate(h.activated_at)}
 <br />
 {dict.subscriptionsPage.tableExpires}: {formatDate(h.current_period_end)}
 </p>
 </li>
 ))}
 </ul>
 <div className="mt-4 hidden overflow-x-auto sm:block">
 <table className="w-full text-start text-sm">
 <thead className="text-xs text-[var(--ink-faint)]">
 <tr><th className="py-2">{dict.subscriptionsPage.tableAgent}</th><th className="py-2">{dict.subscriptionsPage.tableStatus}</th><th className="py-2">{dict.subscriptionsPage.tableActivated}</th><th className="py-2">{dict.subscriptionsPage.tableExpires}</th></tr>
 </thead>
 <tbody className="divide-y divide-line-hair">
 {history.map((h) => (
 <tr key={`${h.agent_slug}-${h.activated_at}`} className="text-[var(--ink-quiet)]">
 <td className="py-2 font-bold text-[var(--ink)]">{agentName(h.agent_slug)}</td>
 <td className="py-2"><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${h.status === "active" ? "bg-emerald-500/15 text-emerald-300" : h.status === "canceled" ? "bg-red-500/15 text-red-300" : "surface-tint text-[var(--ink-muted)]"}`}>{statusLabel(h.status)}</span></td>
 <td className="py-2">{formatDate(h.activated_at)}</td>
 <td className="py-2">{formatDate(h.current_period_end)}</td>
 </tr>
 ))}
 </tbody>
 </table>
 </div>
 </>
 )}
 {allSubs.length > 0 && (
 <div className="mt-4">
 <p className="text-xs font-bold text-[var(--ink-faint)]">{dict.subscriptionsPage.tableTransactions}</p>
 <ul className="mt-2 space-y-1 text-xs text-[var(--ink-faint)]">
 {allSubs.map((s) => (
 <li key={s.stripe_subscription_id ?? `${s.agent_id}-${s.created_at}`} className="flex justify-between">
 <span>{agentName(s.agent_id)}, {statusLabel(s.status)}</span><span>{formatDate(s.created_at)}</span>
 </li>
 ))}
 </ul>
 </div>
 )}
 <div className="mt-4 flex flex-wrap gap-2">
 <Link href="/api/billing/portal" className="o3d-button o3d-button--white o3d-button--sm inline-flex items-center justify-center rounded-full px-4 py-2 text-xs font-bold">{dict.subscriptionsPage.manageBilling}</Link>
 <Link href="/agents" className="o3d-button o3d-button--sm inline-flex items-center justify-center rounded-full bg-brand-500 px-4 py-2 text-xs font-bold text-[var(--ink)] hover:bg-brand-400">{dict.subscriptionsPage.addAgent}</Link>
 </div>
 </div>

 {false && (
 <p className="mt-4 text-xs text-amber-300">Mock admin: nessun dato reale su DB.</p>
 )}
 </div>
 </section>
 </DashboardShell>
 );
}
