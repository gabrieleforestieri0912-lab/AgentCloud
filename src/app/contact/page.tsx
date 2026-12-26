"use client";

import { useState, useSyncExternalStore } from "react";
import {
 Check,
 AlertCircle,
 Loader2,
 Mail,
 MessageSquare,
 Sparkles,
 Send,
 Puzzle,
} from "@/components/icons";
import Link from "@/components/LocaleLink";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useLanguage } from "@/components/LanguageProvider";
import { t } from "@/lib/i18n/interpolate";

// L'URL non cambia mentre la pagina è aperta: nessuna sottoscrizione.
const subscribeToNothing = () => () => {};
const readTopicParam = () => new URLSearchParams(window.location.search).get("topic");

const CONTACT_REASON_ICONS = [MessageSquare, Sparkles, Mail, Puzzle, Sparkles, MessageSquare];

// Pagina contatti (client): invia il form a /api/contact e mostra lo stato
// (errore localizzato / conferma). Tutte le stringhe vengono dal dizionario
// i18n della lingua attiva.
export default function ContactPage() {
 const { dict } = useLanguage();
 const contactReasons = dict.contact.reasons.map((label, i) => ({
 label,
 icon: CONTACT_REASON_ICONS[i] ?? MessageSquare,
 }));
 const [name, setName] = useState("");
 const [email, setEmail] = useState("");
 const [subjectOverride, setSubjectOverride] = useState<string | null>(null);
 const [message, setMessage] = useState("");
 const [loading, setLoading] = useState(false);
 const [error, setError] = useState("");
 const [success, setSuccess] = useState(false);

 // I CTA "Richiedi un agente su misura" arrivano con ?topic=custom: l'oggetto
 // giusto viene già selezionato, così chi ha un'esigenza personalizzata non
 // deve cercare la casella nell'elenco prima ancora di scrivere il messaggio.
 //
 // Va calcolato durante il render invece che in un effect: è derivato dal
 // solo URL, quindi impostarlo a parte aggiungerebbe un render con la casella
 // ancora vuota. `subjectOverride` (null finché l'utente non sceglie) ha la
 // precedenza, così un click manuale sovrascrive il tema precompilato.
 //
 // ?topic=activate arriva dai pulsanti di acquisto mentre i pagamenti sono in
 // pausa: oggetto "Vendite" e avviso sopra il form.
 // useSyncExternalStore e non una lettura diretta di `window`: in idratazione
 // React usa lo snapshot server (null) e poi passa al valore dell'URL, senza
 // differenze tra HTML del server e primo render del client.
 const topicParam = useSyncExternalStore(
 subscribeToNothing,
 readTopicParam,
 () => null,
 );
 const paymentsPaused = topicParam === "activate";
 const presetTopic =
 topicParam === "custom"
 ? dict.contact.customTopic
 : paymentsPaused
 ? (dict.contact.reasons[1] ?? null)
 : null;
 const subject = subjectOverride ?? presetTopic ?? "";

 async function handleSubmit(e: React.FormEvent) {
 e.preventDefault();
 setLoading(true);
 setError("");

 try {
 const res = await fetch("/api/contact", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({ name, email, subject, message }),
 });

 if (!res.ok) {
 const data = await res.json();
 throw new Error(data.error || dict.contact.failedSend);
 }

 setSuccess(true);
 } catch (err: unknown) {
 if (err instanceof Error) setError(err.message);
 else setError(dict.contact.somethingWrong);
 } finally {
 setLoading(false);
 }
 }

 return (
 <main className="relative min-h-dvh overflow-hidden dark-gradient-main">
 {/* Sfondo decorativo — stesso linguaggio visivo dell'hero */}
 <div className="absolute inset-0 opacity-[0.35] pointer-events-none select-none page-aurora" />

 <Navbar />

 <section className="relative z-content px-4 pb-10 pt-32 sm:px-6 lg:px-8 sm:pb-14">
 <div className="mx-auto max-w-[var(--container-narrow)]">
 <div className="grid gap-16 lg:grid-cols-[1fr_480px] lg:items-start">
 {/* Sinistra: informazioni */}
 <div>
 <div className="mb-6 flex items-center gap-2">
 <Sparkles size={13} className="text-brand-400" />
 <span className="text-xs font-bold text-brand-400">
 {dict.contact.badge}
 </span>
 </div>

 <h1 className="text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl lg:text-6xl">
 {dict.contact.title}
 </h1>

 <p className="mt-4 max-w-xl text-lg leading-8 text-[var(--ink-muted)]">
 {dict.contact.subtitle}
 </p>

 {paymentsPaused && (
 <p
 role="status"
 className="mt-6 max-w-xl rounded-2xl border border-brand-400/40 bg-brand-500/10 px-4 py-3 text-sm leading-6 text-[var(--ink)]"
 >
 {dict.contact.paymentsPaused}
 </p>
 )}

 <div className="mt-10 space-y-6">
 <div className="flex gap-4">
 <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-500/10 text-brand-400">
 <Mail size={20} />
 </div>
 <div>
 <h2 className="text-sm font-bold text-[var(--ink)]">{dict.contact.emailUs}</h2>
 <Link
 href={`mailto:${process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@agentcloud.agency"}`}
 className="inline-block py-1 text-sm font-semibold text-[var(--ink-muted)] hover:text-brand-400 transition-colors"
 >
 {process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "support@agentcloud.agency"}
 </Link>
 </div>
 </div>

 </div>

 <div className="mt-12 rounded-2xl border border-line-hair surface-raised p-6">
 <h2 className="text-sm font-bold text-[var(--ink)]">
 {dict.contact.responseTime}
 </h2>
 <div className="mt-3 space-y-2">
 <div className="flex items-center gap-2.5 text-sm text-[var(--ink-muted)]">
 <Check size={16} className="text-purple-400 shrink-0" />
 {dict.contact.reply24}
 </div>
 <div className="flex items-center gap-2.5 text-sm text-[var(--ink-muted)]">
 <Check size={16} className="text-purple-400 shrink-0" />
 {dict.contact.weekdays}
 </div>
 <div className="flex items-center gap-2.5 text-sm text-[var(--ink-muted)]">
 <Check size={16} className="text-purple-400 shrink-0" />
 {dict.contact.enterprise}
 </div>
 </div>
 </div>
 </div>

 {/* Form */}
 <div className="rounded-2xl border border-line-hair surface-raised p-6 sm:p-8 shadow-xl shadow-black/30">
 <div className="mb-6">
 <h2 className="text-xl font-bold text-[var(--ink)]">{dict.contact.sendMessage}</h2>
 <p className="mt-1 text-sm text-[var(--ink-muted)]">
 {dict.contact.sendMessageHint}
 </p>
 </div>

 <form onSubmit={handleSubmit} className="space-y-4">
 {error && (
 <div className="flex items-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3">
 <AlertCircle size={16} className="text-red-400 shrink-0" />
 <p className="text-sm font-semibold text-red-400">
 {error}
 </p>
 </div>
 )}

 <div>
 <label className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">
 {dict.contact.name}
 </label>
 <input
 type="text"
 value={name}
 onChange={(e) => setName(e.target.value)}
 placeholder={dict.contact.namePh}
 required
 disabled={success}
 className="w-full rounded-xl border border-line-hair surface-sunken px-4 py-2.5 text-sm text-[var(--ink)] placeholder-neutral-500 outline-none transition-colors focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 disabled:opacity-50"
 />
 </div>

 <div>
 <label className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">
 {dict.contact.email}
 </label>
 <input
 type="email"
 value={email}
 onChange={(e) => setEmail(e.target.value)}
 placeholder={dict.contact.emailPh}
 required
 disabled={success}
 className="w-full rounded-xl border border-line-hair surface-sunken px-4 py-2.5 text-sm text-[var(--ink)] placeholder-neutral-500 outline-none transition-colors focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 disabled:opacity-50"
 />
 </div>

 <div>
 <label className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">
 {dict.contact.subject}
 </label>
 <div className="flex flex-wrap gap-2">
 {contactReasons.map((r) => {
 const selected = subject === r.label;
 return (
 <button
 key={r.label}
 type="button"
 disabled={success}
 onClick={() => setSubjectOverride(r.label)}
 className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
 selected
 ? "bg-brand-500 text-white"
 : "surface-sunken text-neutral-400 hover:surface-hover-chip hover:text-[var(--ink-emphasis)]"
 } disabled:opacity-50`}
 >
 <r.icon size={12} />
 {r.label}
 </button>
 );
 })}
 </div>
 {subject && (
 <p className="mt-1.5 text-xs text-brand-400">
 {t(dict.contact.selected, { subject })}
 </p>
 )}
 </div>

 <div>
 <label className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">
 {dict.contact.message}
 </label>
 <textarea
 value={message}
 onChange={(e) => setMessage(e.target.value)}
 placeholder={dict.contact.messagePh}
 required
 disabled={success}
 rows={5}
 className="w-full rounded-xl border border-line-hair surface-sunken px-4 py-2.5 text-sm text-[var(--ink)] placeholder-neutral-500 outline-none transition-colors focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 disabled:opacity-50 resize-none"
 />
 </div>

 <button
 type="submit"
 disabled={loading || success || !subject}
 className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-3 text-sm font-bold text-[var(--ink)] shadow-lg shadow-brand-500/20 transition-colors hover:bg-brand-400 disabled:cursor-not-allowed disabled:opacity-50"
 >
 {loading && <Loader2 size={16} className="animate-spin" />}
 <Send size={16} />
 {dict.contact.sendButton}
 </button>
 </form>

 {success && (
 <div className="fixed inset-0 z-modal flex items-center justify-center overlay-soft backdrop-blur-sm px-4">
 <div className="w-full max-w-sm animate-fade-in rounded-2xl border border-line surface-raised p-8 text-center shadow-2xl shadow-black/40">
 <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-500/20">
 <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500">
 <Check size={22} className="text-[var(--ink)]" />
 </div>
 </div>
 <h3 className="text-lg font-bold text-[var(--ink)]">
 {dict.contact.successTitle}
 </h3>
 <p className="mt-2 text-sm text-[var(--ink-muted)]">
 {t(dict.contact.successText, { name })}
 </p>
 <button
 onClick={() => setSuccess(false)}
 className="mt-6 w-full rounded-xl surface-tint-soft px-4 py-2.5 text-sm font-bold text-[var(--ink)] transition-colors hover:surface-tint-bold-hover"
 >
 {dict.contact.close}
 </button>
 </div>
 </div>
 )}
 </div>
 </div>
 </div>
 </section>

 <Footer />
 </main>
 );
}