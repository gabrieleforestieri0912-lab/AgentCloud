"use client";

/**
 * Preferenze notifiche mostrate al centro all'ingresso in chat, una volta per
 * account (dopo il tour iniziale). Stessi salvataggi di Impostazioni ›
 * Notifiche: categorie su /api/notifications/preferences, email come
 * preferenza utente. Ogni tocco salva subito; "Fatto" chiude e basta.
 */
import { useEffect, useState } from "react";
import { Bell, Check } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { chatToolsCopy } from "@/lib/i18n/chat-tools";
import { NOTIFICATION_CATEGORIES, type NotificationCategory } from "@/lib/notification-rules";
import { pushPreference } from "@/lib/preferences-sync";

const SEEN_KEY = "agentcloud_notif_prompt_seen";
const LOCAL_SETTINGS = "agentcloud_settings";

/** Già mostrato a questo account? Browser prima, poi la copia su DB (altro device). */
export async function notifPromptSeen(): Promise<boolean> {
  try {
    if (localStorage.getItem(SEEN_KEY)) return true;
    const res = await fetch("/api/user/preferences", { cache: "no-store" });
    // Senza risposta valida non si disturba: meglio saltare che ripetere.
    if (!res.ok) return true;
    const data = (await res.json()) as { preferences?: Record<string, unknown> };
    if (data.preferences?.[SEEN_KEY] === true) {
      localStorage.setItem(SEEN_KEY, "true");
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

function readLocalSettings(): { emailNotif?: boolean; productUpdates?: boolean } {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_SETTINGS) ?? "{}") as {
      emailNotif?: boolean;
      productUpdates?: boolean;
    };
  } catch {
    return {};
  }
}

export default function NotificationPrefsDialog({ onClose }: { onClose: () => void }) {
  const { dict, locale } = useLanguage();
  const copy = chatToolsCopy(locale).notifPrompt;
  const [prefs, setPrefs] = useState<Record<string, boolean> | null>(null);
  const [emailNotif, setEmailNotif] = useState(() => readLocalSettings().emailNotif !== false);

  useEffect(() => {
    fetch("/api/notifications/preferences", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { preferences?: { category: string; enabled: boolean }[] } | null) => {
        const map: Record<string, boolean> = {};
        for (const p of d?.preferences ?? []) map[p.category] = p.enabled !== false;
        setPrefs(map);
      })
      .catch(() => setPrefs({}));
  }, []);

  function close() {
    try {
      localStorage.setItem(SEEN_KEY, "true");
    } catch {}
    pushPreference(SEEN_KEY, true);
    onClose();
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  function toggleCategory(category: NotificationCategory, enabled: boolean) {
    setPrefs((prev) => ({ ...(prev ?? {}), [category]: enabled }));
    void fetch("/api/notifications/preferences", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ category, enabled }),
    }).catch(() => {
      // best-effort, come in Impostazioni: il server si riallinea al reload
    });
  }

  function toggleEmail() {
    const next = !emailNotif;
    setEmailNotif(next);
    try {
      localStorage.setItem(
        LOCAL_SETTINGS,
        JSON.stringify({ productUpdates: true, ...readLocalSettings(), emailNotif: next }),
      );
    } catch {}
    pushPreference("agentcloud_pref_email_notif", next);
  }

  return (
    <div
      className="fixed inset-0 z-modal flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notif-prompt-title"
      aria-describedby="notif-prompt-desc"
    >
      <button type="button" aria-label={copy.close} className="absolute inset-0 cursor-default overlay-soft" onClick={close} />
      <div className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl border border-line surface-raised p-5 shadow-2xl shadow-black/60 sm:p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
          <Bell size={18} />
        </span>
        <h2 id="notif-prompt-title" className="mt-4 text-lg font-bold text-[var(--ink)]">
          {copy.title}
        </h2>
        <p id="notif-prompt-desc" className="mt-1 text-sm text-[var(--ink-faint)]">
          {copy.subtitle}
        </p>

        <p className="mt-5 text-[11px] font-bold text-[var(--ink-faint)]">{dict.notifications.prefsTitle}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {NOTIFICATION_CATEGORIES.map((cat) => {
            const on = prefs?.[cat] !== false;
            return (
              <button
                key={cat}
                type="button"
                disabled={prefs === null}
                aria-pressed={on}
                onClick={() => toggleCategory(cat, !on)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400 ${
                  on
                    ? "border-brand-400/50 bg-brand-500/15 text-brand-200"
                    : "border-line-fine text-[var(--ink-faint)] hover:text-[var(--ink-quiet)]"
                }`}
              >
                {on && <Check size={12} strokeWidth={3} aria-hidden />}
                {dict.notifications.cats[cat] ?? cat}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-line-hair surface-sunken p-3.5">
          <span className="min-w-0">
            <span className="block text-sm font-bold text-[var(--ink)]">{dict.chat.settingsEmailNotif}</span>
            <span className="block text-xs text-[var(--ink-faint)]">{dict.chat.settingsEmailNotifDesc}</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={emailNotif}
            aria-label={dict.chat.settingsEmailNotif}
            onClick={toggleEmail}
            data-on={emailNotif}
            className="relative h-6 w-11 shrink-0 rounded-full transition-colors chip data-[on=true]:bg-brand-500"
          >
            <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${emailNotif ? "start-5" : "start-0.5"}`} />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <p className="text-xs text-[var(--ink-faint)]">{copy.footnote}</p>
          <button
            type="button"
            autoFocus
            onClick={close}
            className="shrink-0 rounded-full bg-brand-500 px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-400"
          >
            {copy.done}
          </button>
        </div>
      </div>
    </div>
  );
}
