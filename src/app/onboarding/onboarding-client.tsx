"use client";

/**
 * Cliente del setup guidato: 8 schermate, una domanda a testa.
 *
 * Punti architetturali:
 * - PERSISTENZA: dopo ogni schermata POST /api/user/setup con l'intero stato
 * (patch cumulativa) + numero passo. 3 retry silenziosi: l'utente non perde
 * mai risposte date, semmai una schermata segnala il problema senza bloccare.
 * - L'agente predefinito rispetta il canale esistente della chat:
 * `saveDefaultAgent` scrive localStorage + user_preferences. In più la POST
 * finale lo archivia in profiles.onboarding (export GDPR / storico).
 * - Scoring agenti: modulo puro `recommendAgents`, eseguito lato client con i
 * dati passati dalla pagine server (nessuna chiamata di rete in più).
 * - Tastiera: frecce per muoversi tra le opzioni, Invio per avanti,
 * cifre 1–9 per selezionare l'opzione n-esima della schermata corrente.
 * - Movimento: preset di `prefers-reduced-motion` rispettato (fade senza slide).
 */

import { useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles, AlertCircle, Check, PartyPopper } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import AgentDefaultPicker, { type PickerAgent } from "@/components/AgentDefaultPicker";
import { GlowOrb, NodeConstellation } from "@/components/decor";
import { saveDefaultAgent } from "@/lib/chat-settings";
import {
 GOALS,
 GOALS_MAX,
 LANGUAGES,
 OCCUPATIONS,
 ONBOARDING_DEFER_COOKIE,
 ROLES,
 STUDY_LEVELS,
 TOOLS,
 TONES,
 type OnboardingAnswers,
 type OnboardingPatch,
} from "@/lib/onboarding/constants";
import { recommendAgents } from "@/lib/onboarding/recommendation";
import { LOCALE_LABELS, type Locale } from "@/lib/i18n/constants";
import { getOnboardingCopy, type OnboardingCopy } from "@/lib/i18n/onboarding";

type AgentCandidate = PickerAgent & {
 priceCents: number;
 integrations: string[];
};

type Props = {
 locale: Locale;
 agents: AgentCandidate[];
 eligibleSlugs: string[];
 ownedSlugs: string[];
 initialName: string;
 googleHint: boolean;
 initialAnswers: OnboardingAnswers;
 initialStep: number;
 returnTo: string;
};

const TOTAL = 8;

/** Ticket di default (ultile se il browser non espone navigator.language). */
function detectPreferredLanguage(locale: Locale): Locale {
 try {
 const nav = navigator.language.slice(0, 2);
 const match = LANGUAGES.find((l) => l === nav);
 return (match ?? locale) as Locale;
 } catch {
 return locale;
 }
}

/**
 * Primo prompt per la chat: mappa deterministica, come lo scoring —
 * obiettivo principale → frase concreta (studente → frase dedicata).
 */
function starterPrompt(copy: OnboardingCopy, answers: OnboardingAnswers): string {
 if (answers.occupation === "student" || answers.occupation === "exploring") {
 return copy.screen8.starterStudent;
 }
 const firstGoal = answers.goals?.[0];
 if (firstGoal && firstGoal in copy.screen8.starterPrompts) {
 return copy.screen8.starterPrompts[firstGoal as keyof typeof copy.screen8.starterPrompts];
 }
 return copy.screen8.starterStudent;
}

/** Una voce selezionabile delle schermate a scelta singola/multipla. */
type Option = {
 id: string;
 label: string;
 hint?: string;
 emoji?: string;
};

/**
 * Gruppo di opzioni selezionabili — riusato da cinque schermate.
 *
 * Vive FUORI dal componente di proposito: dichiarato nel render sarebbe un
 * componente nuovo a ogni render, quindi React smonterebbe e rimonterebbe i
 * pulsanti a ogni cambio di stato (focus e animazioni persi) e lo segnala come
 * errore (`react-hooks/static-components`). `useReducedMotion` si legge qui.
 */
function OptionGroup({
 options,
 values,
 onToggle,
 multi = false,
 variant = "card",
}: {
 options: Option[];
 values: string[];
 onToggle: (id: string) => void;
 multi?: boolean;
 variant?: "card" | "chip" | "tool";
}) {
 const reducedMotion = useReducedMotion();
 return (
 <div
 role={multi ? "group" : "radiogroup"}
 aria-orientation="vertical"
 className={
 variant === "chip"
 ? "flex flex-wrap gap-2"
 : "grid gap-3 sm:grid-cols-2"
 }
 >
 {options.map((option, index) => {
 const selected = values.includes(option.id);
 if (variant === "chip") {
 return (
 <motion.button
 key={option.id}
 type="button"
 data-option-index={index}
 role={multi ? undefined : "radio"}
 aria-pressed={multi ? selected : undefined}
 aria-checked={multi ? undefined : selected}
 tabIndex={multi ? (selected ? 0 : -1) : undefined}
 whileTap={reducedMotion ? undefined : { scale: 0.96 }}
 onClick={() => onToggle(option.id)}
 className={`rounded-full border px-4 py-2.5 text-sm font-bold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
 selected
 ? "border-brand-500/70 bg-brand-500/15 text-brand-200"
 : "border-line surface-raised text-[var(--ink-emphasis)] hover:border-line-strong-hover hover:surface-hover-sunken"
 }`}
 >
 {option.label}
 </motion.button>
 );
 }
 return (
 <motion.button
 key={option.id}
 type="button"
 data-option-index={index}
 role={multi ? undefined : "radio"}
 aria-pressed={multi ? selected : undefined}
 aria-checked={multi ? undefined : selected}
 whileTap={reducedMotion ? undefined : { scale: 0.98 }}
 onClick={() => onToggle(option.id)}
 className={`group relative flex items-start gap-3 rounded-2xl border p-4 text-start transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
 variant === "tool" ? "items-center" : ""
 } ${
 selected
 ? "border-brand-500/60 bg-brand-500/10 shadow-lg shadow-brand-500/10"
 : "border-line surface-raised hover:border-line-strong-hover hover:surface-hover-sunken-soft"
 }`}
 >
 <span
 className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${
 variant === "tool" && !option.emoji
 ? "" // il logo brand è già colorato dal suo SVG
 : selected ? "bg-brand-500/15" : "surface-tint"
 }`}
 >
 {option.emoji ? <span aria-hidden>{option.emoji}</span> : null}
 </span>
 <span className="min-w-0 flex-1">
 <span className={`block font-bold ${variant === "tool" ? "text-sm" : "text-[15px]"} text-[var(--ink)]`}>
 {option.label}
 </span>
 {option.hint && (
 <span className="mt-0.5 block text-xs leading-relaxed text-[var(--ink-muted)]">{option.hint}</span>
 )}
 </span>
 <span
 aria-hidden
 className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
 selected ? "border-brand-400 bg-brand-500 text-white" : "border-line-strong"
 }`}
 >
 {selected && <Check size={12} strokeWidth={3} />}
 </span>
 </motion.button>
 );
 })}
 </div>
 );
}

export default function OnboardingClient({
 locale,
 agents,
 eligibleSlugs,
 ownedSlugs,
 initialName,
 googleHint,
 initialAnswers,
 initialStep,
 returnTo,
}: Props) {
 const router = useRouter();
 const reducedMotion = useReducedMotion();
 // I testi si risolvono QUI, non nel server component: `copy` contiene anche
 // funzioni (nav.stepOf, screen6.languageDefault, screen8.returnNote) e React
 // non serializza le funzioni nelle props server → client (la pagina andava in
 // 500 con "Functions cannot be passed directly to Client Components").
 const copy = getOnboardingCopy(locale);

 const [step, setStep] = useState(() => Math.min(Math.max(initialStep, 0), TOTAL - 1));
 const [direction, setDirection] = useState<1 | -1>(1);
 // Ripresa a metà: quello che è già stato salvato vince sempre. Chi arriva
 // per la prima volta parte però col nome del profilo (Google/email) già
 // scritto — è il senso dell'avviso "Arriva da Google: cambialo pure".
 const [answers, setAnswers] = useState<OnboardingAnswers>(() =>
 initialAnswers.displayName || !initialName
 ? initialAnswers
 : { ...initialAnswers, displayName: initialName },
 );
 // Slug scelto per il default; null = schermata 7 non ancora toccata.
 const [defaultAgent, setDefaultAgent] = useState<string | null>(
 typeof initialAnswers.defaultAgentSlug === "string" ? initialAnswers.defaultAgentSlug : null,
 );
 const [language, setLanguage] = useState<string>(
 initialAnswers.language ?? detectPreferredLanguage(locale),
 );
 const [saveNotice, setSaveNotice] = useState<string | null>(null);
 const [leaving, setLeaving] = useState<"chat" | "dashboard" | null>(null);

 // Patch sempre COMPLETA: le risposte accumulate si riflettono tutte a ogni
 // POST — un retry automatico non dipende da stati intermedi persi. Lo stato
 // arriva dalla closure di `answers` (niente ref scritto durante il render).
 const persist = useCallback(async (stepIndex: number, extra: OnboardingPatch = {}, action?: "complete" | "skip") => {
 setSaveNotice(null);
 const body = JSON.stringify({
 step: stepIndex,
 patch: { ...answers, ...extra },
 ...(action ? { action } : {}),
 });
 for (let attempt = 0; attempt < 3; attempt++) {
 try {
 const res = await fetch("/api/user/setup", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body,
 keepalive: true,
 });
 if (res.ok) return true;
 const data = (await res.json().catch(() => null)) as { warning?: string } | null;
 // Slug non valido restituito dal server: si accetta, senza default.
 if (data?.warning === "defaultAgentSlug_invalid") {
 setDefaultAgent("");
 if (typeof answers.defaultAgentSlug !== "undefined") {
 setAnswers((prev) => ({ ...prev, defaultAgentSlug: "" }));
 }
 return true;
 }
 } catch {
 // Network: si riprova, l'utente non vede niente.
 }
 await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
 }
 setSaveNotice(copy.nav.saveError);
 return false;
 }, [answers, copy]);

 /** Avanza a passo successivo, con persistenza e senza doppioni. */
 const goNext = useCallback(async () => {
 if (step >= TOTAL - 1 || leaving) return;
 setDirection(1);
 const next = step + 1;
 setStep(next);
 if (answers.defaultAgentSlug !== undefined) {
 setAnswers((prev) => ({ ...prev }));
 }
 void persist(next);
 }, [step, leaving, persist, answers.defaultAgentSlug]);

 function goBack() {
 if (step === 0 || leaving) return;
 setDirection(-1);
 const prev = step - 1;
 setStep(prev);
 void persist(prev);
 }

 async function handleSkip() {
 if (leaving) return;
 setLeaving("dashboard");
 // Skip = nessuna risposta, nessun default: server pulisce anche la KV.
 await persist(TOTAL - 1, {}, "skip");
 router.push("/dashboard");
 }

 /**
 * "Più tardi": esce senza decidere. Il cookie di sessione dice al proxy di
 * non forzare il redirect per ora; alla chiusura del browser sparisce e
 * l'onboarding viene riproposto, riprendendo dal passo salvato.
 */
 async function handleDefer() {
 if (leaving) return;
 setLeaving("chat");
 // Salva anche la schermata corrente: il POST ha keepalive e sopravvive
 // alla navigazione, così nessuna risposta data va persa.
 void persist(step);
 try {
 document.cookie = `${ONBOARDING_DEFER_COOKIE}=1; path=/; samesite=lax`;
 } catch {
 // Cookie non scritto: il guard riporta comunque a /onboarding, che è
 // il comportamento di default — niente di peggio che rivederlo.
 }
 router.push(returnTo || "/chat");
 }

 function updateAnswers(patch: OnboardingAnswers) {
 setAnswers((prev) => ({ ...prev, ...patch }));
 }

 // ── Raccomandazioni (scoring puro, stale-proof) ────────────────────────────
 const recommendations = useMemo(
 () =>
 recommendAgents({
 agents,
 eligibleSlugs,
 ownedSlugs,
 goals: answers.goals ?? [],
 tools: answers.tools ?? [],
 role: answers.role ?? null,
 occupation: answers.occupation ?? null,
 }).map((r) => r.slug),
 [agents, eligibleSlugs, ownedSlugs, answers.goals, answers.tools, answers.role, answers.occupation],
 );

 // Ritorno richiesto? Se era /agents/<slug>, che agente diventa predefinito.
 const returnToAgent = useMemo(() => {
 const match = /^\/agents\/([a-z0-9-]+)/.exec(returnTo);
 const slug = match?.[1] ?? "";
 // Solo se l'agente esiste nel pool dato (online/posseduto).
 return slug && eligibleSlugs.includes(slug) ? slug : "";
 }, [returnTo, eligibleSlugs]);

 const pickerAgents: PickerAgent[] = useMemo(
 () => agents.map(({ slug, name, shortName, category }) => ({ slug, name, shortName, category })),
 [agents],
 );

 // ── Navigazione da tastiera (desktop) ─────────────────────────────────────
 const onScreenKeyDown = useCallback(
 (event: React.KeyboardEvent) => {
 if (event.key === "Enter" && (event.target as HTMLElement).tagName !== "TEXTAREA") {
 // In campo di testo il submit va bene (nome, rontarea, area studio):
 // un campo è già "l'uso naturale", Enter muove in poi.
 goNext();
 return;
 }
 if (event.key === "Escape") return;
 const digit = /^\d$/.exec(event.key);
 if (!digit) return;
 const index = Number(digit[0]) - 1;
 const buttons = Array.from(
 document.querySelectorAll<HTMLButtonElement>('[data-onboard-screen="true"] button[data-option-index]'),
 ).filter((el) => el.offsetParent !== null);
 if (index >= buttons.length) return;
 buttons[index].click();
 event.preventDefault();
 },
 [goNext],
 );

 // ── Schermata finale: azioni ──────────────────────────────────────────────
 async function openFirstChat() {
 if (leaving) return;
 setLeaving("chat");
 const slug = returnToAgent || defaultAgent || "";
 saveDefaultAgent(slug); // localStorage + KV: la chat lo legge subito
 await persist(TOTAL - 1, { defaultAgentSlug: slug }, "complete");
 const qs = new URLSearchParams();
 if (slug) qs.set("agent", slug);
 qs.set("q", starterPrompt(copy, { ...answers, language } as OnboardingAnswers));
 // Se il ritorno era una pagina agente, si torna là: quell'agente è
 // preselezionato dal link stesso.
 const target = returnTo ? returnTo : `/chat?${qs.toString()}`;
 router.push(target);
 }

 async function goDashboard() {
 if (leaving) return;
 setLeaving("dashboard");
 const slug = defaultAgent ?? "";
 saveDefaultAgent(slug);
 await persist(TOTAL - 1, { defaultAgentSlug: slug }, "complete");
 router.push("/dashboard");
 }

 // ── Costruzione contenuto schermata corrente ─────────────────────────────
 const screens: Array<{
 id: string;
 content: React.ReactNode;
 }> = [
 // 0 · Nome
 {
 id: "name",
 content: (
 <div className="space-y-4">
 <Heading copy={copy} title={copy.screen1.title} subtitle={copy.screen1.subtitle} />
 {googleHint && (
 <p className="text-xs text-brand-300/80">{copy.screen1.fromGoogle}</p>
 )}
 <label className="block">
 <span className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">{copy.screen1.label}</span>
 <input
 autoFocus
 value={answers.displayName ?? ""}
 onChange={(e) => updateAnswers({ displayName: e.target.value })}
 maxLength={80}
 placeholder={copy.screen1.placeholder}
 className="w-full rounded-xl border border-line surface-raised px-4 py-3 text-lg text-[var(--ink)] placeholder-neutral-500 outline-none focus:border-brand-500/50"
 />
 </label>
 </div>
 ),
 },
 // 1 · Occupazione
 {
 id: "occupation",
 content: (
 <div className="space-y-4">
 <Heading copy={copy} title={copy.screen2.title} />
 <OptionGroup
 options={OCCUPATIONS.map((id) => ({
 id,
 label: copy.screen2.options[id].label,
 hint: copy.screen2.options[id].hint,
 }))}
 values={answers.occupation ? [answers.occupation] : []}
 onToggle={(id) => {
 updateAnswers({ occupation: id as OnboardingAnswers["occupation"] });
 // "Altro" mette fuoco sul campo libero già nella schermata.
 }}
 />
 {answers.occupation === "other" && (
 <label className="block">
 <span className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">{copy.screen2.otherField.label}</span>
 <input
 autoFocus
 value={answers.occupationOther ?? ""}
 onChange={(e) => updateAnswers({ occupationOther: e.target.value })}
 maxLength={200}
 placeholder={copy.screen2.otherField.placeholder}
 className="w-full rounded-xl border border-line surface-raised px-4 py-3 text-[var(--ink)] placeholder-neutral-500 outline-none focus:border-brand-500/50"
 />
 </label>
 )}
 </div>
 ),
 },
 // 2 · Ruolo dinamico
 {
 id: "role",
 content: answers.occupation === "student" ? (
 <div className="space-y-4">
 <Heading copy={copy} title={copy.screen3.student.title} />
 <OptionGroup
 variant="chip"
 options={STUDY_LEVELS.map((level) => ({
 id: level,
 label: copy.screen3.student.levels[level].label,
 }))}
 values={answers.studyLevel ? [answers.studyLevel] : []}
 onToggle={(id) => updateAnswers({ studyLevel: id as OnboardingAnswers["studyLevel"] })}
 />
 <label className="block">
 <span className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">{copy.screen3.student.areaLabel}</span>
 <input
 value={answers.studyArea ?? ""}
 onChange={(e) => updateAnswers({ studyArea: e.target.value })}
 maxLength={200}
 placeholder={copy.screen3.student.areaPlaceholder}
 className="w-full rounded-xl border border-line surface-raised px-4 py-3 text-[var(--ink)] placeholder-neutral-500 outline-none focus:border-brand-500/50"
 />
 </label>
 </div>
 ) : (
 <div className="space-y-4">
 <Heading copy={copy} title={copy.screen3.work.title} subtitle={copy.screen3.work.subtitle} />
 <OptionGroup
 variant="chip"
 options={[
 ...ROLES.map((id) => ({ id, label: copy.screen3.roleLabels[id] })),
 { id: "other", label: copy.screen3.other },
 ]}
 values={answers.role ? [answers.role] : answers.roleOther ? ["other"] : []}
 onToggle={(id) => {
 if (id === "other") {
 updateAnswers({ role: undefined as never, roleOther: answers.roleOther ?? "" });
 } else {
 updateAnswers({ role: id as OnboardingAnswers["role"], roleOther: undefined });
 }
 }}
 />
 {answers.role === undefined && answers.roleOther !== undefined && (
 <label className="block">
 <span className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">{copy.screen3.roleOther.label}</span>
 <input
 autoFocus
 value={answers.roleOther ?? ""}
 onChange={(e) => updateAnswers({ roleOther: e.target.value })}
 maxLength={200}
 placeholder={copy.screen3.roleOther.placeholder}
 className="w-full rounded-xl border border-line surface-raised px-4 py-3 text-[var(--ink)] placeholder-neutral-500 outline-none focus:border-brand-500/50"
 />
 </label>
 )}
 </div>
 ),
 },
 // 3 · Obiettivi (max 3)
 {
 id: "goals",
 content: (
 <div className="space-y-4">
 <Heading copy={copy} title={copy.screen4.title} subtitle={copy.screen4.subtitle} />
 {(answers.goals?.length ?? 0) >= GOALS_MAX && (
 <p className="text-xs text-[var(--ink-muted)]">{copy.screen4.maxReached}</p>
 )}
 <OptionGroup
 options={GOALS.map((id) => ({
 id,
 label: copy.screen4.cards[id].title,
 hint: copy.screen4.cards[id].row,
 emoji: copy.screen4.cards[id].emoji,
 }))}
 values={answers.goals ?? []}
 multi
 onToggle={(id) => {
 const current = answers.goals ?? [];
 const next = current.includes(id as (typeof current)[number])
 ? current.filter((g) => g !== id)
 : current.length >= GOALS_MAX
 ? current
 : [...current, id as (typeof current)[number]];
 updateAnswers({ goals: next as OnboardingAnswers["goals"] });
 }}
 />
 </div>
 ),
 },
 // 4 · Tool
 {
 id: "tools",
 content: (
 <div className="space-y-4">
 <Heading copy={copy} title={copy.screen5.title} subtitle={copy.screen5.subtitle} />
 <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
 {TOOLS.map((tool, index) => {
 const selected = (answers.tools ?? []).includes(tool.id);
 return (
 <motion.button
 key={tool.id}
 type="button"
 data-option-index={index}
 aria-pressed={selected}
 whileTap={reducedMotion ? undefined : { scale: 0.96 }}
 onClick={() => {
 const current = answers.tools ?? [];
 updateAnswers({
 tools: current.includes(tool.id)
 ? current.filter((t) => t !== tool.id)
 : [...current, tool.id],
 });
 }}
 className={`flex flex-col items-center gap-2 rounded-2xl border p-4 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
 selected
 ? "border-brand-500/60 bg-brand-500/10"
 : "border-line surface-raised hover:border-line-strong-hover hover:surface-hover-sunken-soft"
 }`}
 >
 <BrandLogo slug={tool.brand} size={26} />
 <span className="block text-center text-[11px] font-bold text-[var(--ink-emphasis)]">{tool.label}</span>
 </motion.button>
 );
 })}
 </div>
 <button
 type="button"
 aria-pressed={(answers.tools ?? []).length === 0}
 onClick={() => updateAnswers({ tools: [] })}
 className={`rounded-full border px-4 py-2 text-xs font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
 (answers.tools ?? []).length === 0
 ? "border-brand-500/60 bg-brand-500/10 text-brand-200"
 : "border-line text-neutral-400 hover:text-[var(--ink-emphasis)]"
 }`}
 >
 {copy.screen5.none}
 </button>
 </div>
 ),
 },
 // 5 · Tono + lingua
 {
 id: "tone",
 content: (
 <div className="space-y-5">
 <Heading copy={copy} title={copy.screen6.title} subtitle={copy.screen6.subtitle} />
 <OptionGroup
 variant="chip"
 options={TONES.map((tone) => ({ id: tone, label: copy.screen6.tones[tone].label, hint: copy.screen6.tones[tone].desc }))}
 values={answers.tone ? [answers.tone] : []}
 onToggle={(id) => updateAnswers({ tone: id as OnboardingAnswers["tone"] })}
 />
 <label className="block max-w-xs">
 <span className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">{copy.screen6.languageLabel}</span>
 <select
 value={language}
 onChange={(e) => {
 setLanguage(e.target.value);
 updateAnswers({ language: e.target.value as OnboardingAnswers["language"] });
 }}
 className="w-full rounded-xl border border-line surface-raised px-4 py-3 text-sm text-[var(--ink)] outline-none focus:border-brand-500/50"
 >
 {LANGUAGES.map((lang) => (
 <option key={lang} value={lang}>
 {(LOCALE_LABELS[lang as keyof typeof LOCALE_LABELS]?.long ?? lang)}
 {lang === language && language !== "it" && answers.language === undefined
 ? ` — ${copy.screen6.languageDefault((LOCALE_LABELS[lang as keyof typeof LOCALE_LABELS]?.long ?? lang))}`
 : ""}
 </option>
 ))}
 </select>
 </label>
 </div>
 ),
 },
 // 6 · Agente predefinito
 {
 id: "agent",
 content: (
 <div className="space-y-4">
 <Heading copy={copy} title={copy.screen7.title} subtitle={copy.screen7.explanation} />
 {recommendations.length > 0 && (
 <p className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-300">
 <Sparkles size={13} /> {copy.screen7.recommended}
 </p>
 )}
 <AgentDefaultPicker
 mode="onboarding"
 agents={pickerAgents}
 recommendedSlugs={recommendations}
 ownedSlugs={ownedSlugs}
 value={defaultAgent}
 onChange={(slug) => {
 setDefaultAgent(slug);
 updateAnswers({ defaultAgentSlug: slug });
 }}
 />
 <button
 type="button"
 aria-pressed={defaultAgent === ""}
 onClick={() => {
 setDefaultAgent("");
 updateAnswers({ defaultAgentSlug: "" });
 }}
 className={`w-full rounded-xl border px-4 py-3 text-start text-sm font-bold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
 defaultAgent === ""
 ? "border-brand-500/60 bg-brand-500/10 text-brand-100"
 : "border-line surface-raised text-[var(--ink-quiet)] hover:border-line-strong-hover"
 }`}
 >
 {copy.screen7.none}
 </button>
 {defaultAgent !== "" && (
 <p className="text-xs text-[var(--ink-muted)]">{copy.screen8.defaultAgentIntro}</p>
 )}
 </div>
 ),
 },
 // 7 · Finale
 {
 id: "done",
 content: (
 <div className="space-y-5">
 <motion.div
 initial={reducedMotion ? false : { scale: 0.8, opacity: 0 }}
 animate={{ scale: 1, opacity: 1 }}
 transition={{ type: "spring", stiffness: 200, damping: 16 }}
 >
 <Heading copy={copy} title={copy.screen8.title} subtitle={copy.screen8.summaryTitle} icon={<PartyPopper size={18} className="text-brand-400" />} />
 </motion.div>
 <FinalSummary copy={copy} answers={answers} defaultAgent={defaultAgent ?? ""} agents={agents} language={language} />
 {(answers.tools?.length ?? 0) > 0 && (
 <div className="rounded-2xl border border-line surface-raised p-4">
 <p className="text-sm font-bold text-[var(--ink)]">{copy.screen8.integrationsTitle}</p>
 <p className="mt-1 text-xs text-[var(--ink-muted)]">{copy.screen8.integrationsHint}</p>
 <a
 href="/dashboard/integrations"
 className="mt-3 inline-flex rounded-full border border-line surface-tint px-4 py-2 text-xs font-bold text-[var(--ink)] hover:surface-tint-soft-hover"
 >
 {copy.screen8.connectCta} →
 </a>
 </div>
 )}
 <div className="rounded-2xl border border-emerald-500/15 bg-emerald-500/5 p-4">
 <p className="text-xs leading-relaxed text-emerald-100/80">
 {copy.screen8.starterPrompt} <span className="text-emerald-200/60">«{starterPrompt(copy, { ...answers, language } as OnboardingAnswers)}»</span>
 <br />
 {copy.screen8.starterAutoSend} {copy.screen8.trialNote}
 </p>
 </div>
 {saveNotice && (
 <p className="inline-flex items-center gap-1 text-xs text-amber-300">
 <AlertCircle size={12} /> {saveNotice}
 </p>
 )}
 <button
 type="button"
 onClick={openFirstChat}
 disabled={Boolean(leaving)}
 className="o3d-button w-full rounded-xl bg-brand-500 px-6 py-3.5 text-base font-bold text-[var(--ink)] shadow-lg shadow-brand-500/20 transition-colors hover:bg-brand-400 disabled:opacity-60 sm:w-auto"
 >
 {returnTo ? returnTo : copy.screen8.primaryCta}
 </button>
 <button
 type="button"
 onClick={goDashboard}
 disabled={Boolean(leaving)}
 className="block w-full text-center text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink-emphasis)] disabled:opacity-60 sm:w-auto"
 >
 {copy.screen8.secondaryCta}
 </button>
 </div>
 ),
 },
 ];

 const current = screens[step] ?? screens[0];

 return (
 <div
 className="onboard-surface relative isolate flex min-h-dvh flex-col overflow-hidden surface-base text-[var(--ink)]"
 onKeyDown={onScreenKeyDown}
 >
 {/* Motivo del logo dietro a tutto: due alone e la costellazione di nodi,
     come nella landing. Stanno a `-z-10` dentro il contenitore `isolate`,
     quindi non coprono né il testo né i pulsanti. */}
 <GlowOrb className="-z-10 start-1/2 top-[-8%] h-[520px] w-[860px] -translate-x-1/2" tone="brand" />
 <GlowOrb className="-z-10 bottom-[-10%] end-[-8%] h-[420px] w-[680px]" tone="cyan" />
 <NodeConstellation className="-z-10 inset-x-0 top-0 h-[220px] w-full opacity-60" />

 <a href="#onboard-screen" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-modal focus:rounded-lg focus:bg-brand-500 focus:px-4 focus:py-2 focus:text-[var(--ink)]">
 Salta al contenuto
 </a>

 {/* Barra di progresso: si riempie con una molla, non a scatti */}
 <div className="fixed start-0 end-0 top-0 z-header">
 <div className="h-1.5 w-full surface-tint">
 <motion.div
 className="h-full bg-gradient-to-r from-brand-500 to-brand-300"
 initial={false}
 animate={{ width: `${((step + 1) / TOTAL) * 100}%` }}
 transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 20 }}
 />
 </div>
 <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3">
 <span className="inline-flex items-center gap-2 text-sm font-bold tracking-tight">
 <span className="rounded-lg bg-brand-500 px-2 py-0.5 text-[11px] font-bold text-[var(--ink)]">AC</span>
 AgentCloud
 </span>
 <div className="flex flex-wrap items-center justify-end gap-2">
 <span className="hidden text-xs text-[var(--ink-faint)] sm:block" aria-hidden>
 {copy.nav.stepOf(step + 1, TOTAL)}
 </span>
 {step < TOTAL - 1 && (
 <>
 <button
 type="button"
 onClick={handleDefer}
 className="rounded-full border border-line px-3.5 py-1.5 text-xs font-bold text-[var(--ink-quiet)] transition-colors hover:surface-tint-hover"
 >
 {copy.nav.defer}
 </button>
 <button
 type="button"
 onClick={handleSkip}
 className="rounded-full border border-line px-3.5 py-1.5 text-xs font-bold text-[var(--ink-quiet)] transition-colors hover:surface-tint-hover"
 >
 {copy.nav.skip}
 </button>
 </>
 )}
 </div>
 </div>
 {/* Scaletta dei passaggi: dove siamo, a cosa hai gia' risposto. */}
 <div className="mx-auto w-full max-w-3xl px-4 pb-3">
 <StepRail copy={copy} step={step} />
 </div>
 </div>

 {/* Schermata corrente */}
 <main
 id="onboard-screen"
 data-onboard-screen="true"
 className="relative z-content mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 pb-44 pt-36"
 style={{ minHeight: "100dvh" }}
 >
 <AnimatePresence mode="wait" custom={direction}>
 <motion.div
 key={step}
 initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: direction * 48 }}
 animate={{ opacity: 1, x: 0 }}
 exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: direction * -48 }}
 transition={reducedMotion ? { duration: 0.18 } : { type: "spring", stiffness: 260, damping: 26 }}
 >
 <div className="rounded-3xl border border-line surface-glass-70 p-6 backdrop-blur-sm sm:p-8">
 {current.content}
 </div>
 </motion.div>
 </AnimatePresence>
 </main>

 {/* Footer: indietro / avanti — sticky, rispetta la safe-area mobile */}
 <footer className="fixed bottom-0 start-0 end-0 z-header border-t border-line-hair surface-veil-90 backdrop-blur">
 <div
 className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3"
 style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
 >
 <button
 type="button"
 onClick={goBack}
 disabled={step === 0 || Boolean(leaving)}
 className="inline-flex items-center gap-1.5 rounded-full border border-line px-4 py-2.5 text-sm font-bold text-[var(--ink-emphasis)] transition-colors hover:surface-tint-hover disabled:opacity-40"
 >
 <ArrowLeft size={15} /> {copy.nav.back}
 </button>
 {step < TOTAL - 1 ? (
 <button
 type="button"
 onClick={goNext}
 disabled={Boolean(leaving)}
 className="o3d-button inline-flex items-center gap-1.5 rounded-full bg-brand-500 px-6 py-2.5 text-sm font-bold text-[var(--ink)] shadow-lg shadow-brand-500/20 transition-colors hover:bg-brand-400 disabled:opacity-60"
 >
 {copy.nav.next} <ArrowRight size={15} />
 </button>
 ) : (
 <span className="text-xs text-[var(--ink-faint)]">{copy.screen8.returnNote?.("") ?? ""}</span>
 )}
 </div>
 </footer>
 </div>
 );
}

/**
 * Scaletta dei passaggi: otto tappe brevi, una per schermata.
 *
 * Non e' clicabile di proposito: avanti/indietro restano gli unici modi per
 * cambiare schermata, cosi' il numero di passo salvato sul server non
 * dipende da un click su una tappa.
 */
function StepRail({ copy, step }: { copy: OnboardingCopy; step: number }) {
 return (
 <ol className="flex items-center gap-1 overflow-x-auto pb-1">
 {copy.steps.labels.map((label, index) => {
 const state = index < step ? "done" : index === step ? "current" : "todo";
 return (
 <li
 key={label}
 aria-current={state === "current" ? "step" : undefined}
 className="flex shrink-0 items-center gap-1.5"
 >
 <span
 aria-hidden
 className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold ${
 state === "done"
 ? "bg-brand-500/20 text-brand-300"
 : state === "current"
 ? "bg-brand-500 text-white"
 : "surface-tint text-neutral-500"
 }`}
 >
 {state === "done" ? <Check size={11} strokeWidth={3} /> : index + 1}
 </span>
 <span
 className={`whitespace-nowrap text-xs font-semibold ${
 state === "current" ? "inline" : "hidden sm:inline"
 } ${
 state === "current"
 ? "text-white"
 : state === "done"
 ? "text-brand-300"
 : "text-neutral-500"
 }`}
 >
 {label}
 </span>
 {index < copy.steps.labels.length - 1 && (
 <span aria-hidden className="ms-1 hidden h-px w-3 surface-tint-soft sm:block" />
 )}
 </li>
 );
 })}
 </ol>
 );
}

/** Titolo + sottotitolo standard di ogni schermata. */
function Heading({
 copy,
 title,
 subtitle,
 icon,
}: {
 copy: OnboardingCopy;
 title: string;
 subtitle?: string;
 icon?: React.ReactNode;
}) {
 return (
 <div>
 <h2 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">
 {icon}
 {title}
 </h2>
 {subtitle && <p className="mt-2 text-sm leading-relaxed text-[var(--ink-muted)]">{subtitle} <span className="sr-only">{copy.meta.privacy}</span></p>}
 {(subtitle === undefined) && (
 <p className="sr-only">{copy.meta.privacy}</p>
 )}
 </div>
 );
}

/** Riepilogo del finale, prima dialoga senza analytics. */
function FinalSummary({
 copy,
 answers,
 defaultAgent,
 agents,
 language,
}: {
 copy: OnboardingCopy;
 answers: OnboardingAnswers;
 defaultAgent: string;
 agents: Array<{ slug: string; name: string }>;
 language: string;
}) {
 const occupationLabel =
 answers.occupation && answers.occupation !== "other"
 ? copy.screen2.options[answers.occupation].label
 : answers.occupationOther || "";
 // "Altro" non ha un id nel ruolo: vive in roleOther, `role` resta vuoto.
 const roleLabel = answers.role
 ? copy.screen3.roleLabels[answers.role]
 : answers.roleOther || "";
 const agentName = defaultAgent
 ? agents.find((a) => a.slug === defaultAgent)?.name ?? defaultAgent
 : copy.screen8.summary.none;

 const rows = [
 { label: copy.screen8.summary.name, value: answers.displayName || "" },
 { label: copy.screen8.summary.occupation, value: occupationLabel },
 ...(roleLabel ? [{ label: copy.screen8.summary.role, value: roleLabel }] : []),
 ...(answers.studyArea ? [{ label: copy.screen8.summary.studyArea, value: answers.studyArea }] : []),
 {
 label: copy.screen8.summary.goals,
 value: (answers.goals ?? []).map((g) => `${copy.screen4.cards[g as keyof typeof copy.screen4.cards]?.emoji ?? ""} ${copy.screen4.cards[g as keyof typeof copy.screen4.cards]?.title ?? ""}`).join(", "),
 },
 {
 label: copy.screen8.summary.tools,
 value: (answers.tools ?? []).map((t) => t).length
 ? (answers.tools ?? []).join(", ")
 : "",
 },
 { label: copy.screen8.summary.tone, value: answers.tone ? copy.screen6.tones[answers.tone].label : "" },
 { label: copy.screen8.summary.language, value: (LOCALE_LABELS[language as keyof typeof LOCALE_LABELS]?.long ?? language) ?? language },
 { label: copy.screen8.summary.defaultAgent, value: agentName },
 ].filter((row) => row.value);

 return (
 <dl className="grid gap-x-6 gap-y-3 rounded-2xl border border-line surface-raised p-5 sm:grid-cols-2">
 {rows.map((row) => (
 <div key={row.label} className="min-w-0">
 <dt className="text-[11px] font-bold text-[var(--ink-faint)]">{row.label}</dt>
 <dd className="truncate text-sm font-semibold text-neutral-100">{row.value}</dd>
 </div>
 ))}
 </dl>
 );
}
