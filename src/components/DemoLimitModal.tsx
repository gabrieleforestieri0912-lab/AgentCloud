"use client";

/**
 * Modale "limite demo raggiunto".
 *
 * Mostrata quando un utente anonimo in anteprima supera il tetto di messaggi
 * gratuiti: spiega il limite e indirizza verso la registrazione/login.
 */
import { t as fill } from "@/lib/i18n/interpolate";
import Link from "@/components/LocaleLink";
import { X, Sparkles, Lock } from "@/components/icons";
import { useLanguage } from "./LanguageProvider";

export default function DemoLimitModal({
 open,
 onClose,
 remainingMessages,
 description,
 contextText,
 showGuestOption = true,
 showRedirectNote = true,
 authNextPath = "/chat",
 dismissible = true,
}: {
 open: boolean;
 onClose: () => void;
 remainingMessages?: number;
 /** Testo alternativo quando la modale serve da invito all'accesso. */
 description?: string;
 /** Richiesta che l'utente vuole inviare dopo aver effettuato l'accesso. */
 contextText?: string;
 /** Nasconde "continua come ospite" quando l'accesso è obbligatorio per inviare. */
 showGuestOption?: boolean;
 /** Nasconde la nota sul salvataggio quando non c'è ancora una conversazione. */
 showRedirectNote?: boolean;
 /** Destinazione same-origin al termine dell'accesso o della registrazione. */
 authNextPath?: string;
 /** Se falso, richiede una scelta di accesso per proseguire. */
 dismissible?: boolean;
}) {
 const { dict } = useLanguage();

 if (!open) return null;

 const title = dict.demoLimitModal.signInToContinue;
 const desc = description ?? dict.demoLimitModal.usedFreeMessages;

 const loginLabel = dict.demoLimitModal.signIn;
 const signupLabel = dict.demoLimitModal.createAccount;
 const continueAsGuest = dict.demoLimitModal.continueAsGuest;
 const nextQuery = new URLSearchParams({ next: authNextPath });

 return (
 <div
 className="fixed inset-0 z-modal flex items-center justify-center p-4"
 role="dialog"
 aria-modal="true"
 aria-label={title}
 >
 <div
 className="absolute inset-0 overlay-mid backdrop-blur-sm"
 onClick={dismissible ? onClose : undefined}
 />
 <div className="relative max-h-[90dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-2xl border border-line surface-raised p-6 shadow-2xl">
 {dismissible && (
 <button
 onClick={onClose}
 aria-label={dict.common.close}
 className="touch-target absolute end-3 top-3 flex h-8 w-8 items-center justify-center rounded-full surface-tint text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
 >
 <X size={14} />
 </button>
 )}
 <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400">
 <Lock size={18} />
 </div>
 <h3 className="text-lg font-bold text-[var(--ink)]">{title}</h3>
 {contextText && (
 <blockquote className="mt-3 rounded-xl border border-line surface-tint px-3.5 py-3 text-sm leading-6 text-[var(--ink-emphasis)]">
 {contextText}
 </blockquote>
 )}
 <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">{desc}</p>
 {typeof remainingMessages === "number" && (
 <p className="mt-2 text-xs font-semibold text-brand-400">
 {fill(dict.demoLimitModal.messagesLeft, { n: remainingMessages })}
 </p>
 )}
 <div className="mt-6 flex flex-col gap-3">
 <Link
 href={`/login?${nextQuery.toString()}`}
 className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-500 px-5 py-3 text-sm font-bold text-[var(--ink)] hover:bg-brand-400"
 >
 <Sparkles size={16} />
 {loginLabel}
 </Link>
 <Link
 href={`/signup?${nextQuery.toString()}`}
 className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-line surface-tint px-5 py-3 text-sm font-bold text-[var(--ink)] hover:surface-tint-soft-hover"
 >
 {signupLabel}
 </Link>
 {showGuestOption && (
 <button
 onClick={onClose}
 className="text-xs font-semibold text-[var(--ink-faint)] hover:text-[var(--ink-quiet)]"
 >
 {continueAsGuest} — {dict.demoLimitModal.exploreDemo}
 </button>
 )}
 </div>
 {showRedirectNote && (
 <p className="mt-4 text-center text-xs text-neutral-600">
 {dict.demoLimitModal.redirectNote}
 </p>
 )}
 </div>
 </div>
 );
}
