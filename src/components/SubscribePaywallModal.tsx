"use client";

import Link from "next/link";
import { useEffect } from "react";
import { X, Lock, Sparkles } from "@/components/icons";
import { t } from "@/lib/i18n/interpolate";
import { useLanguage } from "./LanguageProvider";

export default function SubscribePaywallModal({
 open,
 onClose,
 agentName,
 agentSlug,
 remaining,
 limit,
 trial,
}: {
 open: boolean;
 onClose: () => void;
 agentName: string;
 /** Vuoto quando il limite è quello dell'assistente (piano Free). */
 agentSlug: string;
 /** Messaggi free rimasti e massimo del giorno (sale coi referral: es. 8). */
 remaining?: number;
 limit?: number;
 /** Prova finita dell'utente con account, ora sul piano Free (null per gli ospiti). */
 trial?: { expired: boolean } | null;
}) {
 const { dict } = useLanguage();

 // Escape per chiudere: senza, l'unico modo era il bottone X o il backdrop,
 // e l'utente (o un test) restava bloccato dietro l'overlay.
 useEffect(() => {
 if (!open) return;
 const onKey = (e: KeyboardEvent) => {
 if (e.key === "Escape") onClose();
 };
 window.addEventListener("keydown", onKey);
 return () => window.removeEventListener("keydown", onKey);
 }, [open, onClose]);

 if (!open) return null;

 // Con un account il blocco arriva dal piano Free: o l'agente non è incluso
 // (la prova è finita per tempo o per crediti), o sono finiti i messaggi del
 // giorno con l'assistente. Gli ospiti vedono il testo della demo.
 const pm = dict.paywallModal;
 const lockedAgent = Boolean(trial && agentSlug);
 const title = lockedAgent
 ? trial?.expired
 ? pm.trialEndedTitle
 : pm.trialCreditsTitle
 : pm.title;
 const desc = lockedAgent
 ? t(pm.trialEndedDescription, { agent: agentName })
 : trial
 ? t(dict.apiErrors.freePlanLimitReached, { limit: limit ?? 5 })
 : t(pm.description, { agent: agentName });
 const ctaSubscribe = trial ? pm.choosePlan : pm.subscribe;
 const ctaView = pm.viewPlans;

 // Dal piano Free si sceglie un piano (/plans); per gli ospiti resta
 // la pagina dell'agente.
 const subscribeHref = trial || !agentSlug ? "/plans" : `/agents/${agentSlug}`;

 return (
 <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-modal flex items-center justify-center p-4">
 <div className="absolute inset-0 overlay-mid backdrop-blur-sm" onClick={onClose} />
 <div className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-line surface-raised p-6 shadow-2xl">
 <button
 onClick={onClose}
 aria-label={dict.common.close}
 className="touch-target absolute end-3 top-3 flex h-8 w-8 items-center justify-center rounded-full surface-tint text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <X size={14} />
 </button>
 <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400">
 <Lock size={18} />
 </div>
 <h3 className="text-lg font-bold text-[var(--ink)]">{title}</h3>
 <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">{desc}</p>
 {!lockedAgent && (
 <p className="mt-3 text-xs font-semibold text-amber-300">
 {pm.limitReached}
 {typeof remaining === "number" && typeof limit === "number"
 ? ` • ${remaining}/${limit}`
 : ""}
 </p>
 )}
 <div className="mt-6 flex flex-col gap-3">
 <Link
 href={subscribeHref}
 className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-5 py-3 text-sm font-bold text-[var(--ink)] hover:bg-brand-400"
 >
 <Sparkles size={16} />
 {ctaSubscribe}
 </Link>
 {subscribeHref !== "/plans" && (
 <Link
 href="/plans"
 className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-line surface-tint px-5 py-3 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover"
 >
 {ctaView}
 </Link>
 )}
 <button
 onClick={onClose}
 className="text-xs font-semibold text-[var(--ink-faint)] hover:text-[var(--ink-quiet)]"
 >
 {dict.common.close}
 </button>
 </div>
 </div>
 </div>
 );
}
