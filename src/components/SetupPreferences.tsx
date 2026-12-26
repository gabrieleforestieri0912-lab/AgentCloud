"use client";

/**
 * Sezione "Chat" di /account: le stesse scelte della scheda "Assistente" della
 * modale in chat (AssistantSettingsPanel, salvataggio immediato) più il
 * pulsante per rifare l'onboarding.
 */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageSquare, RotateCcw } from "@/components/icons";
import AssistantSettingsPanel from "./settings/AssistantSettingsPanel";
import { getOnboardingCopy } from "@/lib/i18n/onboarding";
import { useLanguage } from "@/components/LanguageProvider";

export default function SetupPreferences() {
 const router = useRouter();
 const { locale } = useLanguage();
 const copy = getOnboardingCopy(locale);
 const [error, setError] = useState<string | null>(null);

 async function handleRedo() {
 if (!confirm(copy.settings.chat.redoConfirm)) return;
 try {
 const res = await fetch("/api/user/setup", { method: "DELETE" });
 if (!res.ok) throw new Error(String(res.status));
 router.push("/onboarding?again=1");
 } catch {
 setError(copy.nav.saveError);
 setTimeout(() => setError(null), 2400);
 }
 }

 return (
 <div
 id="chat"
 className="scroll-mt-24 rounded-2xl border border-line-hair surface-raised p-6"
 >
 <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
 <MessageSquare size={16} className="text-[var(--ink-faint)]" aria-hidden />
 {copy.settings.chat.title}
 </h3>

 <AssistantSettingsPanel />

 <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-line-hair pt-5">
 <div>
 <p className="text-sm font-bold text-[var(--ink)]">{copy.settings.chat.redo}</p>
 <p className="mt-0.5 text-xs text-[var(--ink-faint)]">{copy.settings.chat.redoHint}</p>
 {error && <p role="alert" className="mt-1 text-xs font-semibold text-red-300">{error}</p>}
 </div>
 <button
 type="button"
 onClick={handleRedo}
 className="inline-flex items-center gap-2 rounded-full border border-line surface-tint px-5 py-2.5 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover"
 >
 <RotateCcw size={14} aria-hidden /> {copy.settings.chat.redo}
 </button>
 </div>
 </div>
 );
}
