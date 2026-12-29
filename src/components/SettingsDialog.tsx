"use client";

/**
 * Impostazioni in-modal, accessibili direttamente dalla chat.
 *
 * Inspirazione Claude.ai: pannello a due colonne (sezioni a sinistra,
 * contenuto a destra) dentro una modale, così l'utente non abbandona la
 * pagina della chat per cambiare tema, lingua o notifiche.
 *
 * Le preferenze sono applicate e salvate subito (localStorage / cookie / API
 * per le preferenze notifiche per categoria): niente bottone "Salva", in una
 * modale il modello giusto è l'auto-commit.
 *
 * Non renderizzata su pagina astratta: usa esso stesso il portale su
 * `document.body` come AccountMenu/KeyboardShortcutsDialog.
 */
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
 Bell,
 Bot,
 Check,
 Database,
 Download,
 Languages,
 Loader2,
 Monitor,
 Moon,
 Palette,
 Shield,
 Store,
 Sun,
 X,
} from "@/components/icons";
import Link from "next/link";
import { useLanguage } from "./LanguageProvider";
import SoundSettings from "@/components/SoundSettings";
import Switch from "./ui/Switch";
import { pushPreference } from "@/lib/preferences-sync";
import AssistantSettingsPanel from "./settings/AssistantSettingsPanel";
import BusinessSettings from "./brain/BusinessSettings";
import { BUSINESS_SETTINGS_COPY } from "@/lib/i18n/business-settings";
import { assistantSettingsCopy } from "@/lib/i18n/assistant-settings";
import { useTheme, type Theme } from "./ThemeProvider";
import { t } from "@/lib/i18n/interpolate";
import { LOCALES, LOCALE_LABELS } from "@/lib/i18n/constants";
import {
 NOTIFICATION_CATEGORIES,
 type NotificationCategory,
} from "@/lib/notification-rules";

type TabId = "assistant" | "business" | "appearance" | "language" | "notifications" | "privacy";

export default function SettingsDialog({
 email,
 onClose,
}: {
 email: string;
 onClose: () => void;
}) {
 const { dict, locale, setLocale } = useLanguage();
 const { theme, resolvedTheme, setTheme } = useTheme();
 const panelRef = useRef<HTMLDivElement>(null);
 const [tab, setTab] = useState<TabId>("assistant");
 const [emailNotif, setEmailNotif] = useState(true);
 const [productUpdates, setProductUpdates] = useState(true);
 const [notifPrefs, setNotifPrefs] = useState<Record<string, boolean> | null>(null);
 const [exporting, setExporting] = useState(false);
 const [exportFeedback, setExportFeedback] = useState<{ ok: boolean; text: string } | null>(null);

 // Escape chiude la modale prima di qualsiasi altro handler.
 useEffect(() => {
 panelRef.current?.focus();
 function onKeyDown(e: KeyboardEvent) {
 if (e.key === "Escape") {
 e.preventDefault();
 e.stopPropagation();
 onClose();
 }
 }
 document.addEventListener("keydown", onKeyDown, true);
 return () => document.removeEventListener("keydown", onKeyDown, true);
 }, [onClose]);

 // Toggle email/aggiornamenti: letti dal localStorage (stessa chiave della
 // pagina impostazioni estesa) e ri-salvati a ogni cambiamento.
 useEffect(() => {
 try {
 const raw = localStorage.getItem("agentcloud_settings");
 if (raw) {
 const parsed = JSON.parse(raw) as {
 emailNotif?: boolean;
 productUpdates?: boolean;
 };
 if (typeof parsed.emailNotif === "boolean") {
 // eslint-disable-next-line react-hooks/set-state-in-effect
 setEmailNotif(parsed.emailNotif);
 }
 if (typeof parsed.productUpdates === "boolean") {
 setProductUpdates(parsed.productUpdates);
 }
 }
 } catch {}
 // Preferenze per categoria: una riga = categoria attiva.
 queueMicrotask(() => {
 fetch("/api/notifications/preferences", { cache: "no-store" })
 .then((r) => (r.ok ? (r.json() as unknown) : null))
 .then((d: unknown) => {
 const prefs = (d as { preferences?: { category: string; enabled: boolean }[] })
 ?.preferences;
 if (!prefs) return;
 const map: Record<string, boolean> = {};
 for (const p of prefs) map[p.category] = p.enabled !== false;
 setNotifPrefs(map);
 })
 .catch(() => {});
 });
 }, []);

 function applyLocalPrefs(next: { emailNotif: boolean; productUpdates: boolean }) {
 setEmailNotif(next.emailNotif);
 setProductUpdates(next.productUpdates);
 try {
 localStorage.setItem("agentcloud_settings", JSON.stringify(next));
 } catch {}
 // Il server legge queste chiavi prima di inviare email: senza la copia su DB
 // la scelta fatta qui non avrebbe effetto.
 pushPreference("agentcloud_pref_email_notif", next.emailNotif);
 pushPreference("agentcloud_pref_product_updates", next.productUpdates);
 }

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

 async function handleExport() {
 setExporting(true);
 setExportFeedback(null);
 try {
 const res = await fetch("/api/account/export", { cache: "no-store" });
 if (!res.ok) {
 const body = await res.json().catch(() => ({}) as Record<string, unknown>);
 const msg = typeof body.error === "string" ? body.error : `HTTP ${res.status}`;
 throw new Error(msg);
 }
 const data = (await res.json()) as Record<string, unknown>;
 // Snapshot del browser nell'export (GDPR: preferenze locali incluse).
 try {
 const localPrefsRaw = localStorage.getItem("agentcloud_settings");
 if (localPrefsRaw) {
 data.local_preferences = JSON.parse(localPrefsRaw) as unknown;
 }
 const browserSnapshot: Record<string, string> = {};
 for (const key of ["agentcloud_settings", "agentcloud_theme", "theme", "locale"]) {
 const v = localStorage.getItem(key);
 if (v) browserSnapshot[key] = v;
 }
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
 const safeEmail = email
 ? email.split("@")[0].replace(/[^a-zA-Z0-9_-]/g, "_")
 : "utente";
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

 const tabs: { id: TabId; label: string; icon: typeof Palette }[] = [
 { id: "assistant", label: assistantSettingsCopy(locale).tab, icon: Bot },
 { id: "business", label: BUSINESS_SETTINGS_COPY[locale].tab, icon: Store },
 { id: "appearance", label: dict.chat.settingsAppearance, icon: Palette },
 { id: "language", label: dict.chat.settingsLanguage, icon: Languages },
 { id: "notifications", label: dict.chat.settingsNotifications, icon: Bell },
 { id: "privacy", label: dict.chat.settingsPrivacy, icon: Shield },
 ];

 return createPortal(
 <div className="fixed inset-0 z-toast flex items-center justify-center p-4">
 <button
 type="button"
 aria-label={dict.chat.close}
 tabIndex={-1}
 onClick={onClose}
 className="absolute inset-0 cursor-default overlay-soft backdrop-blur-sm"
 />
 <div
 ref={panelRef}
 role="dialog"
 aria-modal="true"
 aria-label={dict.accountPage.settingsTitle}
 tabIndex={-1}
 className="relative flex h-[70vh] max-h-[560px] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line surface-raised shadow-2xl shadow-black/70 outline-none"
 >
 {/* Header */}
 <div className="flex items-center border-b border-line px-5 py-4">
 <h2 className="min-w-0 flex-1 text-base font-bold text-[var(--ink)]">
 {dict.accountPage.settingsTitle}
 </h2>
 <button
 type="button"
 onClick={onClose}
 aria-label={dict.chat.close}
 className="shrink-0 rounded-lg p-1.5 text-[var(--ink-muted)] transition-colors hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <X size={16} aria-hidden />
 </button>
 </div>

 <div className="flex min-h-0 flex-1 max-sm:flex-col">
 {/* Colonna sezioni */}
 <nav
 aria-label={dict.accountPage.settingsTitle}
 className="scrollbar-none w-44 shrink-0 space-y-0.5 overflow-y-auto border-e border-line-hair p-2 max-sm:flex max-sm:w-full max-sm:gap-1 max-sm:space-y-0 max-sm:overflow-x-auto max-sm:border-b max-sm:border-e-0"
 >
 {tabs.map(({ id, label, icon: Icon }) => {
 const active = tab === id;
 return (
 <button
 key={id}
 type="button"
 aria-current={active ? "true" : undefined}
 onClick={() => setTab(id)}
 className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 max-sm:w-auto max-sm:shrink-0 py-2 text-start text-[13px] font-semibold transition-colors ${
 active
 ? "surface-tint-muted text-white"
 : "text-neutral-400 hover:surface-tint-hair-hover hover:text-white"
 }`}
 >
 <Icon size={15} className="shrink-0 text-[var(--ink-muted)]" aria-hidden />
 <span className="min-w-0 truncate">{label}</span>
 </button>
 );
 })}
 </nav>

 {/* Contenuto della sezione */}
 <div className="min-w-0 flex-1 overflow-y-auto p-5">
 {tab === "assistant" && <AssistantSettingsPanel />}

 {tab === "business" && <BusinessSettings />}

 {tab === "appearance" && (
 <section>
 <p className="text-sm text-[var(--ink-muted)]">{dict.chat.settingsAppearanceDesc}</p>
 <div className="mt-4 grid gap-2">
 {(
 [
 { value: "light" as Theme, label: dict.chat.settingsLight, icon: Sun, desc: dict.chat.settingsLightDesc },
 { value: "dark" as Theme, label: dict.chat.settingsDark, icon: Moon, desc: dict.chat.settingsDarkDesc },
 { value: "system" as Theme, label: dict.chat.settingsSystem, icon: Monitor, desc: t(dict.chat.settingsSystemDesc, { theme: resolvedTheme === "light" ? dict.chat.themeLight : dict.chat.themeDark }) },
 ]
 ).map(({ value, label, icon: Icon, desc }) => {
 const active = theme === value;
 return (
 <button
 key={value}
 type="button"
 onClick={() => setTheme(value)}
 aria-pressed={active}
 className={`flex items-center gap-3 rounded-xl border p-3.5 text-start transition-colors ${
 active
 ? "border-brand-500 bg-brand-500/10"
 : "border-line-hair surface-sunken hover:surface-hover-chip-soft"
 }`}
 >
 <span
 className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
 active ? "bg-brand-500 text-white" : "surface-tint text-neutral-400"
 }`}
 >
 <Icon size={16} />
 </span>
 <span className="min-w-0 flex-1">
 <span className={`block text-sm font-bold ${active ? "text-[var(--ink)]" : "text-[var(--ink-quiet)]"}`}>
 {label}
 </span>
 <span className="block text-xs text-[var(--ink-faint)]">{desc}</span>
 </span>
 {active && <Check size={15} className="shrink-0 text-brand-300" aria-hidden />}
 </button>
 );
 })}
 </div>
 </section>
 )}

 {tab === "language" && (
 <section>
 <p className="text-sm text-[var(--ink-muted)]">{dict.chat.settingsLanguageDesc}</p>
 <div className="mt-4 grid gap-2 sm:grid-cols-2">
 {LOCALES.map((code) => {
 const active = locale === code;
 return (
 <button
 key={code}
 type="button"
 onClick={() => setLocale(code)}
 aria-pressed={active}
 className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-start text-sm font-bold transition-colors ${
 active
 ? "border-brand-500 bg-brand-500/10 text-white"
 : "border-line-hair surface-sunken text-[var(--ink-quiet)] hover:surface-hover-chip-soft"
 }`}
 >
 <span className="min-w-0 truncate">
 {LOCALE_LABELS[code].long}
 </span>
 {active && <Check size={14} className="shrink-0 text-brand-300" aria-hidden />}
 </button>
 );
 })}
 </div>
 </section>
 )}

 {tab === "notifications" && (
 <section className="space-y-3">
 <label className="flex items-center justify-between gap-3 rounded-xl border border-line-hair surface-sunken p-3.5">
 <span className="min-w-0">
 <span className="block text-sm font-bold text-[var(--ink)]">{dict.chat.settingsEmailNotif}</span>
 <span className="block text-xs text-[var(--ink-faint)]">{dict.chat.settingsEmailNotifDesc}</span>
 </span>
 <Switch checked={emailNotif} onChange={(v) => applyLocalPrefs({ emailNotif: v, productUpdates })} label={dict.chat.settingsEmailNotif} />
 </label>
 <label className="flex items-center justify-between gap-3 rounded-xl border border-line-hair surface-sunken p-3.5">
 <span className="min-w-0">
 <span className="block text-sm font-bold text-[var(--ink)]">{dict.chat.settingsProductUpdates}</span>
 <span className="block text-xs text-[var(--ink-faint)]">{dict.chat.settingsProductUpdatesDesc}</span>
 </span>
 <Switch checked={productUpdates} onChange={(v) => applyLocalPrefs({ emailNotif, productUpdates: v })} label={dict.chat.settingsProductUpdates} />
 </label>

 <SoundSettings />
 {/* Notifiche per categoria agente: persistite via API */}
 {notifPrefs !== null && (
 <div className="rounded-xl border border-line-hair surface-sunken p-3.5">
 <p className="text-sm font-bold text-[var(--ink)]">{dict.notifications.prefsTitle}</p>
 <p className="text-xs text-[var(--ink-faint)]">{dict.notifications.prefsDesc}</p>
 <div className="mt-2 space-y-0.5">
 {NOTIFICATION_CATEGORIES.map((cat) => {
 const enabled = notifPrefs[cat] !== false;
 return (
 <div key={cat} className="flex items-center justify-between gap-2 py-1.5">
 <span className="min-w-0 truncate text-xs font-bold text-[var(--ink-quiet)]">
 {dict.notifications.cats[cat] ?? cat}
 </span>
 <Switch checked={enabled} onChange={(v) => toggleNotifCategory(cat, v)} label={dict.notifications.cats[cat] ?? cat} />
 </div>
 );
 })}
 </div>
 </div>
 )}
 </section>
 )}

 {tab === "privacy" && (
 <section className="space-y-3">
 <div className="rounded-xl border border-line-hair surface-sunken">
 <p className="p-3.5 pb-2 text-sm font-bold text-[var(--ink)]">{dict.chat.settingsPrivacy}</p>
 <p className="px-3.5 pb-3 text-xs text-[var(--ink-faint)]">{dict.chat.settingsPrivacyDesc}</p>
 <div className="flex flex-wrap gap-2 px-3.5 pb-3.5">
 <Link
 href="/privacy"
 target="_blank"
 rel="noreferrer"
 className="rounded-full border border-line surface-tint px-4 py-2 text-xs font-bold text-[var(--ink)] hover:surface-tint-soft-hover"
 >
 Privacy
 </Link>
 <Link
 href="/terms"
 target="_blank"
 rel="noreferrer"
 className="rounded-full border border-line surface-tint px-4 py-2 text-xs font-bold text-[var(--ink)] hover:surface-tint-soft-hover"
 >
 {dict.chat.settingsTerms}
 </Link>
 <Link
 href="/account"
 className="rounded-full border border-line surface-tint px-4 py-2 text-xs font-bold text-[var(--ink)] hover:surface-tint-soft-hover"
 >
 Account
 </Link>
 </div>
 </div>
 <div className="rounded-xl border border-line-hair surface-sunken">
 <p className="p-3.5 pb-2 text-sm font-bold text-[var(--ink)]">{dict.chat.settingsData}</p>
 <p className="px-3.5 pb-3 text-xs text-[var(--ink-faint)]">{dict.chat.settingsDataExportDesc}</p>
 <div className="flex flex-wrap items-center gap-2 px-3.5 pb-3.5">
 <button
 type="button"
 onClick={handleExport}
 disabled={exporting}
 aria-busy={exporting}
 className="inline-flex items-center gap-2 rounded-full border border-line surface-tint px-4 py-2 text-xs font-bold text-[var(--ink)] hover:surface-tint-soft-hover disabled:cursor-not-allowed disabled:opacity-60"
 >
 {exporting ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
 {exporting ? dict.chat.settingsExporting : dict.chat.settingsExportData}
 </button>
 {exportFeedback && (
 <span
 role="status"
 aria-live="polite"
 className={`min-w-0 text-xs font-semibold ${
 exportFeedback.ok ? "text-emerald-400" : "text-red-400"
 }`}
 >
 {exportFeedback.text}
 </span>
 )}
 </div>
 <p className="flex items-center gap-1.5 px-3.5 pb-3.5 text-[11px] text-[var(--ink-faint)]">
 <Database size={11} />
 {dict.chat.settingsExportFormat}
 </p>
 </div>
 </section>
 )}
 </div>
 </div>
 </div>
 </div>,
 document.body,
 );
}
