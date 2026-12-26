"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Languages, Bell, Shield, Palette, Globe, Check, Sun, Moon, Monitor, Download, Loader2 } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import SoundSettings from "@/components/SoundSettings";
import Switch from "@/components/ui/Switch";
import { t } from "@/lib/i18n/interpolate";
import { LOCALES, LOCALE_LABELS } from "@/lib/i18n/constants";
import { useTheme, type Theme } from "@/components/ThemeProvider";
import { NOTIFICATION_CATEGORIES, type NotificationCategory } from "@/lib/notification-rules";
import { hydrateMissingPreferences, pushPreference } from "@/lib/preferences-sync";

// Client delle impostazioni: preferenze locali di lingua, notifiche e dati.
// Ogni scelta si salva da sola al cambio (localStorage + API; lingua e tema via
// provider): niente pulsante "Salva".
export default function SettingsClient({ email }: { email: string }) {
 const { dict, locale, setLocale } = useLanguage();
 const { theme, resolvedTheme, setTheme } = useTheme();
 const [emailNotif, setEmailNotif] = useState(true);
 const [productUpdates, setProductUpdates] = useState(true);
 // Preferenze notifiche agente per categoria (persistite via API, non solo locali).
 const [notifPrefs, setNotifPrefs] = useState<Record<string, boolean> | null>(null);
 const [exporting, setExporting] = useState(false);
 const [exportFeedback, setExportFeedback] = useState<{ ok: boolean; text: string } | null>(null);

 // Carica preferenze notifiche dal localStorage (persistenza reale)
 useEffect(() => {
 try {
 const raw = localStorage.getItem("agentcloud_settings");
 if (raw) {
 const parsed = JSON.parse(raw) as { emailNotif?: boolean; productUpdates?: boolean };
 if (typeof parsed.emailNotif === "boolean") {
 // eslint-disable-next-line react-hooks/set-state-in-effect
 setEmailNotif(parsed.emailNotif);
 }
 if (typeof parsed.productUpdates === "boolean") {
 setProductUpdates(parsed.productUpdates);
 }
 }
 } catch {}
 // Preferenze server: riempono i buchi del browser (nuovo device, storage
 // svuotato). Poi le categorie agente (una riga = abilitata; assente = abilitata).
 queueMicrotask(async () => {
 const prefs = await hydrateMissingPreferences();
 const email = prefs["agentcloud_pref_email_notif"];
 const products = prefs["agentcloud_pref_product_updates"];
 let hasLocal = false;
 try {
 hasLocal = localStorage.getItem("agentcloud_settings") !== null;
 } catch {}
 if (!hasLocal) {
 if (typeof email === "boolean") setEmailNotif(email);
 if (typeof products === "boolean") setProductUpdates(products);
 }
 fetch("/api/notifications/preferences", { cache: "no-store" })
 .then((r) => (r.ok ? r.json() : null))
 .then((d: { preferences?: { category: string; enabled: boolean }[] } | null) => {
 if (!d?.preferences) return;
 const map: Record<string, boolean> = {};
 for (const p of d.preferences) map[p.category] = p.enabled !== false;
 setNotifPrefs(map);
 })
 .catch(() => {});
 });
 }, []);

 async function toggleNotifCategory(category: NotificationCategory, enabled: boolean) {
 setNotifPrefs((prev) => ({ ...(prev ?? {}), [category]: enabled }));
 try {
 await fetch("/api/notifications/preferences", {
 method: "PUT",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ category, enabled }),
 });
 } catch {
 // best-effort: lo stato locale resta, il server si riallinea al reload
 }
 }

 function applyLocalPrefs(next: { emailNotif: boolean; productUpdates: boolean }) {
 setEmailNotif(next.emailNotif);
 setProductUpdates(next.productUpdates);
 try {
 localStorage.setItem("agentcloud_settings", JSON.stringify(next));
 } catch {}
 // Copia su DB: la scelta sopravvive a un cambio device o a uno svuotamento
 // dello storage.
 pushPreference("agentcloud_pref_email_notif", next.emailNotif);
 pushPreference("agentcloud_pref_product_updates", next.productUpdates);
 }

 async function handleExport() {
 setExporting(true);
 setExportFeedback(null);
 try {
 const res = await fetch("/api/account/export", { cache: "no-store" });
 if (!res.ok) {
 const body = await res.json().catch(() => ({} as Record<string, unknown>));
 const msg = typeof body.error === "string" ? body.error : `HTTP ${res.status}`;
 throw new Error(msg);
 }
 const data = (await res.json()) as Record<string, unknown>;
 // Arricchisce l'export con lo snapshot del browser (GDPR: include preferenze locali)
 try {
 const localPrefsRaw = localStorage.getItem("agentcloud_settings");
 if (localPrefsRaw) {
 try {
 data.local_preferences = JSON.parse(localPrefsRaw) as unknown;
 } catch {
 data.local_preferences_raw = localPrefsRaw;
 }
 }
 const browserSnapshot: Record<string, string> = {};
 for (const key of ["agentcloud_settings", "agentcloud_theme", "theme", "locale"]) {
 const v = localStorage.getItem(key);
 if (v) browserSnapshot[key] = v;
 }
 // cookie lingua salvato dal LanguageProvider (via document.cookie) — già incluso
 if (Object.keys(browserSnapshot).length > 0) {
 data.browser_storage_snapshot = browserSnapshot;
 }
 data.export_client_meta = {
 locale,
 theme: resolvedTheme,
 exported_by: email,
 userAgent: typeof navigator !== "undefined" ? navigator.userAgent : null,
 };
 } catch {}
 const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
 const url = URL.createObjectURL(blob);
 const a = document.createElement("a");
 a.href = url;
 const date = new Date().toISOString().slice(0, 10);
 const safeEmail = email ? email.split("@")[0].replace(/[^a-zA-Z0-9_-]/g, "_") : "utente";
 a.download = `agentcloud-export-${safeEmail}-${date}.json`;
 document.body.appendChild(a);
 a.click();
 a.remove();
 setTimeout(() => URL.revokeObjectURL(url), 1500);
 setExportFeedback({ ok: true, text: dict.chat.settingsExportSuccess });
 setTimeout(() => setExportFeedback(null), 3200);
 } catch (e) {
 const msg = e instanceof Error ? e.message : String(e);
 if (msg === "unauthorized") {
 setExportFeedback({ ok: false, text: dict.chat.settingsExportUnauthorized });
 } else {
 setExportFeedback({ ok: false, text: t(dict.chat.settingsExportError, { msg }) });
 }
 setTimeout(() => setExportFeedback(null), 4500);
 } finally {
 setExporting(false);
 }
 }

 return (
 <div className="space-y-6">
 {/* Lingua */}
 <div className="rounded-2xl border border-line-hair surface-raised p-6">
 <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
 <Languages size={16} className="text-[var(--ink-faint)]" aria-hidden />
 {dict.chat.settingsLanguage}
 </h3>
 <p className="mt-1 text-sm text-[var(--ink-faint)]">
 {dict.chat.settingsLanguageDesc}
 </p>
 <div className="mt-4 flex flex-wrap gap-2">
 {LOCALES.map((code) => {
 const label = LOCALE_LABELS[code];
 const active = locale === code;
 return (
 <button
 key={code}
 type="button"
 lang={code}
 aria-pressed={active}
 onClick={() => setLocale(code)}
 className={`rounded-full px-4 py-2 text-sm font-bold transition-colors ${active ? "border border-brand-500 bg-brand-500 text-white" : "border border-line surface-sunken text-[var(--ink-quiet)] hover:surface-hover-chip"}`}
 >
 {label.long} {active && <Check size={12} className="ms-1 inline" />}
 </button>
 );
 })}
 </div>
 </div>

 {/* Notifiche */}
 <div className="rounded-2xl border border-line-hair surface-raised p-6">
 <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
 <Bell size={16} className="text-[var(--ink-faint)]" aria-hidden />
 {dict.chat.settingsNotifications}
 </h3>
 <div className="mt-4 space-y-4">
 <label className="flex items-center justify-between gap-4 rounded-xl border border-line-hair surface-sunken p-4">
 <div>
 <p className="text-sm font-bold text-[var(--ink)]">{dict.chat.settingsEmailNotif}</p>
 <p className="text-xs text-[var(--ink-faint)]">{dict.chat.settingsEmailNotifDesc}</p>
 </div>
 <Switch checked={emailNotif} onChange={(v) => applyLocalPrefs({ emailNotif: v, productUpdates })} label={dict.chat.settingsEmailNotif} />
 </label>
 <label className="flex items-center justify-between gap-4 rounded-xl border border-line-hair surface-sunken p-4">
 <div>
 <p className="text-sm font-bold text-[var(--ink)]">{dict.chat.settingsProductUpdates}</p>
 <p className="text-xs text-[var(--ink-faint)]">{dict.chat.settingsProductUpdatesDesc}</p>
 </div>
 <Switch checked={productUpdates} onChange={(v) => applyLocalPrefs({ emailNotif, productUpdates: v })} label={dict.chat.settingsProductUpdates} />
 </label>
 <SoundSettings />
 {notifPrefs !== null && (
 <div className="rounded-xl border border-line-hair surface-sunken p-4">
 <p className="text-sm font-bold text-[var(--ink)]">{dict.notifications.prefsTitle}</p>
 <p className="text-xs text-[var(--ink-faint)]">{dict.notifications.prefsDesc}</p>
 <div className="mt-3 space-y-1">
 {NOTIFICATION_CATEGORIES.map((cat) => {
 const enabled = notifPrefs[cat] !== false;
 return (
 <div key={cat} className="flex items-center justify-between gap-2 py-1.5">
 <span className="text-sm font-semibold text-[var(--ink-quiet)]">
 {dict.notifications.cats[cat] ?? cat}
 </span>
 <Switch checked={enabled} onChange={(v) => toggleNotifCategory(cat, v)} label={dict.notifications.cats[cat] ?? cat} />
 </div>
 );
 })}
 </div>
 </div>
 )}
 </div>
 </div>

 {/* Aspetto */}
 <div className="rounded-2xl border border-line-hair surface-raised p-6">
 <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
 <Palette size={16} className="text-[var(--ink-faint)]" aria-hidden />
 {dict.chat.settingsAppearance}
 </h3>
 <p className="mt-2 text-sm text-[var(--ink-muted)]">
 {dict.chat.settingsAppearanceDesc}
 </p>
 <div className="mt-4 grid gap-2 sm:grid-cols-3">
 {(
 [
 { value: "light" as Theme, label: dict.chat.settingsLight, icon: Sun, desc: dict.chat.settingsLightDesc },
 { value: "dark" as Theme, label: dict.chat.settingsDark, icon: Moon, desc: dict.chat.settingsDarkDesc },
 { value: "system" as Theme, label: dict.chat.settingsSystem, icon: Monitor, desc: t(dict.chat.settingsSystemDesc, { theme: resolvedTheme === "light" ? dict.chat.themeLight : dict.chat.themeDark }) },
 ] as const
 ).map(({ value, label, icon: Icon, desc }) => {
 const active = theme === value;
 return (
 <button
 key={value}
 type="button"
 aria-pressed={active}
 onClick={() => setTheme(value)}
 className={`flex items-center gap-3 rounded-xl border p-4 text-start transition-colors ${active ? "border-brand-500 bg-brand-500/10" : "border-line-hair surface-sunken hover:surface-hover-chip-soft"}`}
 >
 <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${active ? "bg-brand-500 text-white" : "surface-tint text-[var(--ink-muted)]"}`}>
 <Icon size={16} />
 </span>
 <span className="min-w-0">
 <span className={`block text-sm font-bold ${active ? "text-[var(--ink)]" : "text-[var(--ink-quiet)]"}`}>{label} {active && <Check size={12} className="ms-1 inline text-brand-400" />}</span>
 <span className="block text-xs text-[var(--ink-faint)]">{desc}</span>
 </span>
 </button>
 );
 })}
 </div>
 </div>

 {/* Privacy e dati */}
 <div className="rounded-2xl border border-line-hair surface-raised p-6">
 <h3 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
 <Shield size={16} className="text-[var(--ink-faint)]" aria-hidden />
 {dict.chat.settingsPrivacy}
 </h3>
 <p className="mt-2 text-sm text-[var(--ink-muted)]">
 {dict.chat.settingsPrivacyDesc}
 </p>
 <p className="mt-1 text-xs text-[var(--ink-faint)]">
 {dict.chat.settingsDataExportDesc}
 </p>
 <div className="mt-4 flex flex-wrap items-center gap-3">
 <button
 type="button"
 onClick={handleExport}
 disabled={exporting}
 className="inline-flex items-center gap-2 rounded-full border border-line surface-tint px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover disabled:opacity-60 disabled:cursor-not-allowed"
 aria-busy={exporting}
 >
 {exporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
 {exporting ? (dict.chat.settingsExporting) : dict.chat.settingsExportData}
 </button>
 {exportFeedback && (
 <span
 role="status"
 aria-live="polite"
 className={`text-sm font-semibold ${exportFeedback.ok ? "text-emerald-400" : "text-red-400"}`}
 >
 {exportFeedback.text}
 </span>
 )}
 </div>
 <p className="mt-3 flex items-center gap-1.5 text-xs text-[var(--ink-faint)]">
 <Globe size={12} aria-hidden />
 {dict.chat.settingsExportFormat}
 </p>
 <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-line-hair pt-4 text-sm font-semibold text-[var(--ink-muted)]">
 <Link href="/privacy" className="hover:text-[var(--ink)] hover:underline">Privacy</Link>
 <Link href="/terms" className="hover:text-[var(--ink)] hover:underline">{dict.chat.settingsTerms}</Link>
 <Link href="/contact" className="hover:text-[var(--ink)] hover:underline">{dict.chat.settingsContactSupport}</Link>
 </div>
 </div>
 </div>
 );
}
