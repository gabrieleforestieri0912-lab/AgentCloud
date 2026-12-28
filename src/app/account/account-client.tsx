"use client";

// Client della pagina account: gestisce modifica nome, logout, eliminazione
// profilo e mostra piano/connessioni. Riceve dal server component i dati già
// verificati (isMock = admin via codice → nessuna scrittura sul DB).
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useLanguage } from "@/components/LanguageProvider";
import { useAccountSession } from "@/lib/use-account-session";
import { t } from "@/lib/i18n/interpolate";
import { DATE_LOCALES, type Locale } from "@/lib/i18n/constants";
import { User, Mail, Shield, CreditCard, Plug, LogOut, CheckCircle2, AlertCircle, Unplug, Loader2 } from "@/components/icons";
import AvatarImg from "@/components/AvatarImg";

export default function AccountClient({
 initialEmail,
 initialName,
 firstName,
 isAdmin,
 isMock,
 createdAt,
 plan,
 shopifyShops,
 googleEmail,
 locale,
}: {
 initialEmail: string;
 initialName: string;
 firstName: string;
 isAdmin: boolean;
 isMock: boolean;
 createdAt: string | null;
 plan: string | null;
 shopifyShops: string[];
 googleEmail: string | null;
 locale: Locale;
}) {
 const { dict } = useLanguage();
 const { avatarUrl } = useAccountSession();
 const [name, setName] = useState(initialName);
 const savedName = useRef(initialName);
 const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
 const [newEmail, setNewEmail] = useState("");
 const [updatingEmail, setUpdatingEmail] = useState(false);
 const [google, setGoogle] = useState<string | null>(googleEmail);
 const [disconnecting, setDisconnecting] = useState(false);

 // Il nome si salva da solo: poco dopo l'ultima battuta, o subito quando si
 // lascia il campo. L'email è un flusso separato via Supabase.
 useEffect(() => {
 if (name === savedName.current) return;
 const timer = window.setTimeout(() => {
 void handleSaveName();
 }, 800);
 return () => window.clearTimeout(timer);
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [name, isMock]);

 async function handleSaveName() {
 if (name === savedName.current) return;
 if (isMock) {
 setMsg({ kind: "err", text: dict.chat.accountMockError });
 return;
 }
 const previous = savedName.current;
 savedName.current = name;
 setMsg(null);
 try {
 const supabase = createClient();
 const { error } = await supabase.auth.updateUser({ data: { full_name: name } });
 if (error) throw error;
 setMsg({ kind: "ok", text: dict.chat.accountNameUpdated });
 } catch (e) {
 savedName.current = previous;
 setMsg({ kind: "err", text: e instanceof Error ? e.message : dict.common.genericError });
 }
 }

 async function handleSignOut() {
 try { await createClient().auth.signOut(); } catch {}
 // Il tema torna chiaro da solo: ci pensa ThemeProvider quando la sessione finisce.
 try { localStorage.removeItem("agentcloud_bg_style"); } catch {}
 window.location.replace("/");
 }

 async function handleUpdateEmail() {
 const value = newEmail.trim().toLowerCase();
 if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) || value === initialEmail.toLowerCase()) return;
 if (isMock) {
 setMsg({ kind: "err", text: dict.chat.accountMockError });
 return;
 }
 setUpdatingEmail(true);
 setMsg(null);
 try {
 const supabase = createClient();
 const { error } = await supabase.auth.updateUser({ email: value });
 if (error) throw error;
 setNewEmail("");
 setMsg({ kind: "ok", text: dict.chat.accountEmailUpdateSent });
 } catch (e) {
 setMsg({ kind: "err", text: e instanceof Error ? e.message : dict.common.genericError });
 } finally {
 setUpdatingEmail(false);
 }
 }

 async function handleGoogleDisconnect() {
 if (!confirm(dict.chat.accountDisconnectConfirm)) return;
 setDisconnecting(true);
 setMsg(null);
 try {
 const res = await fetch("/api/google/disconnect", { method: "POST" });
 if (!res.ok) throw new Error(`HTTP ${res.status}`);
 setGoogle(null);
 setMsg({ kind: "ok", text: dict.chat.accountSaved });
 } catch (e) {
 setMsg({ kind: "err", text: e instanceof Error ? e.message : dict.common.genericError });
 } finally {
 setDisconnecting(false);
 }
 }

 const initials = (initialName || initialEmail || "?")
 .split(/[\s@.]+/)
 .filter(Boolean)
 .slice(0, 2)
 .map((s) => s[0]?.toUpperCase())
 .join("") || "?";

 return (
 <div className="space-y-6">
 {/* Profilo */}
 <div id="profile" className="scroll-mt-24 rounded-2xl border border-line-hair surface-raised p-6">
 <div className="flex flex-wrap items-start gap-4">
 <div className="relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-brand-500/15 text-brand-300 text-lg font-bold">
 <span>{initials}</span>
 {avatarUrl && (
 <AvatarImg src={avatarUrl} className="absolute inset-0 h-full w-full object-cover" />
 )}
 </div>
 <div className="min-w-0 flex-1 basis-40">
 <h2 className="text-lg font-bold text-[var(--ink)] flex items-center gap-2">
 <User size={16} className="text-[var(--ink-faint)]" aria-hidden />
 {dict.chat.accountProfile}
 {isAdmin && <span className="rounded-full bg-brand-500/15 px-2 py-0.5 text-xs font-bold text-brand-300">Admin</span>}
 </h2>
 <p className="break-words text-sm text-[var(--ink-faint)]">{firstName} · {initialEmail}</p>
 {createdAt && <p className="text-xs text-[var(--ink-faint)]">{dict.chat.createdOn} {new Date(createdAt).toLocaleDateString(DATE_LOCALES[locale])}</p>}
 </div>
 <button onClick={handleSignOut} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm font-bold text-[var(--ink-quiet)] hover:surface-tint-hover">
 <LogOut size={14} /> {dict.navbar.logOut}
 </button>
 </div>

 <div className="mt-6 grid gap-4 sm:grid-cols-2">
 <label className="block">
 <span className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">{dict.chat.accountName}</span>
 <input value={name} autoComplete="name" onChange={(e) => setName(e.target.value)} onBlur={() => void handleSaveName()} onKeyDown={(e) => { if (e.key === "Enter") void handleSaveName(); }} placeholder={dict.chat.accountNamePlaceholder} className="w-full rounded-xl border border-line surface-sunken px-4 py-2.5 text-sm text-[var(--ink)] placeholder-neutral-500 outline-none focus:border-brand-500/50" />
 </label>
 <label className="block">
 <span className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">{dict.auth.login.email}</span>
 <div className="flex items-center gap-2 rounded-xl border border-line-hair surface-sunken px-4 py-2.5 text-sm text-[var(--ink-muted)]">
 <Mail size={14} />
 {initialEmail}
 </div>
 </label>
 </div>
 <div className="mt-4">
 <label className="block">
 <span className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">{dict.chat.accountNewEmail}</span>
 <div className="flex flex-col gap-2 sm:flex-row">
 <input
 value={newEmail}
 onChange={(e) => setNewEmail(e.target.value)}
 onKeyDown={(e) => { if (e.key === "Enter") handleUpdateEmail(); }}
 type="email"
 placeholder={initialEmail}
 className="flex-1 rounded-xl border border-line surface-sunken px-4 py-2.5 text-sm text-[var(--ink)] placeholder-neutral-500 outline-none focus:border-brand-500/50"
 />
 <button
 onClick={handleUpdateEmail}
 disabled={updatingEmail || isMock || !newEmail.trim()}
 className="inline-flex items-center justify-center gap-2 rounded-full border border-line surface-tint px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover disabled:opacity-50"
 >
 {updatingEmail ? <Loader2 size={14} className="animate-spin" /> : <Mail size={14} />}
 {dict.chat.accountUpdateEmail}
 </button>
 </div>
 </label>
 </div>
 {msg && (
 <p role="status" className={`mt-3 inline-flex items-center gap-1 text-sm font-semibold ${msg.kind === "ok" ? "text-emerald-300" : "text-red-300"}`}>
 {msg.kind === "ok" ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />} {msg.text}
 </p>
 )}
 </div>

 {/* Piano */}
 <div id="plan" className="scroll-mt-24 rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
 <CreditCard size={16} className="text-[var(--ink-faint)]" aria-hidden />
 {dict.chat.accountPlanBilling}
 </h2>
 <p className="mt-2 text-sm text-[var(--ink-muted)]">
 {plan ? t(dict.chat.accountCurrentPlan, { plan }) : dict.chat.accountNoPlan}
 </p>
 <div className="mt-4 flex flex-wrap gap-3">
 <Link href="/agents" className="rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-400">
 {dict.chat.accountBrowseAgents}
 </Link>
 <Link href="/dashboard" className="rounded-full border border-line surface-tint px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover">
 {dict.dashboard.myAgents}
 </Link>
 <Link href="/dashboard/subscriptions" className="rounded-full border border-line surface-tint px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover">
 {dict.navbar.subscriptions}
 </Link>
 <Link href="/api/billing/portal" className="rounded-full border border-line surface-tint px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover">
 {dict.chat.accountManageBilling}
 </Link>
 </div>
 </div>

 {/* Connessioni */}
 <div id="connections" className="scroll-mt-24 rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
 <Plug size={16} className="text-[var(--ink-faint)]" aria-hidden />
 {dict.chat.accountConnections}
 </h2>
 <div className="mt-4 grid gap-3 sm:grid-cols-2">
 <div className="rounded-xl border border-line-hair surface-sunken p-4">
 <p className="text-sm font-bold text-[var(--ink)]">Shopify</p>
 <p className="text-xs text-[var(--ink-faint)]">{shopifyShops.length ? shopifyShops.join(", ") : dict.chat.accountNotConnected}</p>
 <Link href="/dashboard/connections" className="mt-3 inline-flex text-xs font-bold text-brand-400 hover:underline">{dict.chat.accountManage}</Link>
 </div>
 <div className="rounded-xl border border-line-hair surface-sunken p-4">
 <p className="text-sm font-bold text-[var(--ink)]">Google</p>
 <p className="text-xs text-[var(--ink-faint)]">{google ?? (dict.chat.accountNotConnected)}</p>
 <div className="mt-3 flex flex-wrap items-center gap-3">
 <Link href="/dashboard/connections" className="inline-flex text-xs font-bold text-brand-400 hover:underline">{dict.chat.accountManage}</Link>
 {google && (
 <button
 onClick={handleGoogleDisconnect}
 disabled={disconnecting || isMock}
 className="inline-flex items-center gap-1 text-xs font-bold text-red-300 hover:text-red-200 disabled:opacity-50"
 >
 {disconnecting ? <Loader2 size={12} className="animate-spin" /> : <Unplug size={12} />}
 {dict.chat.accountDisconnect}
 </button>
 )}
 </div>
 </div>
 </div>
 </div>

 {/* Sicurezza */}
 <div id="security" className="scroll-mt-24 rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
 <Shield size={16} className="text-[var(--ink-faint)]" aria-hidden />
 {dict.chat.accountSecurity}
 </h2>
 <div className="mt-4 flex flex-wrap gap-3">
 <Link href="/reset-password" className="rounded-full border border-line surface-tint px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover">
 {dict.chat.accountChangePassword}
 </Link>
 </div>
 </div>

 </div>
 );
}
