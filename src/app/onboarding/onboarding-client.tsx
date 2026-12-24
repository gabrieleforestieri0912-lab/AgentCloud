"use client";

/**
 * Cliente del setup guidato: 8 schermate brevi, poi il piano di automazione.
 *
 * Domande, in ordine: nome → attività (tipo + nome) → ruolo e squadra →
 * aree da delegare (+ ore a settimana e il lavoro che ruba più tempo) →
 * strumenti → tono e lingua → agente predefinito → piano.
 *
 * Punti architetturali:
 * - PERSISTENZA: dopo ogni schermata POST /api/user/setup con l'intero stato
 *   (patch cumulativa) + numero passo. 3 retry silenziosi: l'utente non perde
 *   mai risposte date, semmai una riga segnala il problema senza bloccare.
 * - Tono e lingua diventano le preferenze della chat (le scrive il server),
 *   nome e tipo di attività il Business Brain: le risposte servono davvero.
 * - L'agente predefinito rispetta il canale esistente della chat:
 *   `saveDefaultAgent` scrive localStorage + user_preferences.
 * - Scoring agenti e piano: moduli puri (`recommendAgents`, `buildPlan`),
 *   eseguiti qui con i dati passati dalla pagina server.
 * - Tastiera: Invio per avanti, cifre 1–9 per l'opzione n-esima.
 * - Movimento: `prefers-reduced-motion` rispettato (fade senza slide).
 */

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Sparkles, AlertCircle, Check, Clock } from "lucide-react";
import BrandLogo from "@/components/BrandLogo";
import AgentDefaultPicker, { type PickerAgent } from "@/components/AgentDefaultPicker";
import { saveDefaultAgent } from "@/lib/chat-settings";
import {
  BUSINESS_TYPES,
  GOALS,
  GOALS_MAX,
  LANGUAGES,
  NAME_MAX,
  FREE_TEXT_MAX,
  ONBOARDING_DEFER_COOKIE,
  ROLES,
  TEAM_SIZES,
  TOOLS,
  TONES,
  WEEKLY_HOURS,
  normalizeTone,
  type OnboardingAnswers,
  type OnboardingPatch,
} from "@/lib/onboarding/constants";
import { PAIN_POINT_MAX } from "@/lib/onboarding/schema";
import { recommendAgents } from "@/lib/onboarding/recommendation";
import { buildPlan, goalText, hoursTarget, starterPrompt, type PlanRow } from "@/lib/onboarding/plan";
import { LOCALE_LABELS, type Locale } from "@/lib/i18n/constants";
import { getOnboardingCopy, type OnboardingCopy } from "@/lib/i18n/onboarding";

type AgentCandidate = PickerAgent & {
  /** Categoria canonica del catalogo (inglese), per scoring e piano. */
  categoryKey: string;
  priceCents: number;
  integrations: string[];
};

type Props = {
  locale: Locale;
  agents: AgentCandidate[];
  eligibleSlugs: string[];
  ownedSlugs: string[];
  /** Senza abbonamento né prova: è incluso solo l'assistente. */
  onFreePlan: boolean;
  initialName: string;
  googleHint: boolean;
  initialAnswers: OnboardingAnswers;
  initialStep: number;
  returnTo: string;
};

const TOTAL = 8;

const FIELD =
  "w-full rounded-xl border border-line surface-raised px-4 py-3 text-[var(--ink)] placeholder:text-[var(--ink-faint)] outline-none focus:border-brand-500/60 focus-visible:ring-2 focus-visible:ring-brand-500/40";

/** Lingua del browser, se è tra quelle della piattaforma. */
function detectPreferredLanguage(locale: Locale): Locale {
  try {
    const nav = navigator.language.slice(0, 2);
    const match = LANGUAGES.find((l) => l === nav);
    return (match ?? locale) as Locale;
  } catch {
    return locale;
  }
}

function languageLabel(lang: string): string {
  return LOCALE_LABELS[lang as keyof typeof LOCALE_LABELS]?.long ?? lang;
}

/** Una voce selezionabile delle schermate a scelta singola/multipla. */
type Option = { id: string; label: string; hint?: string };

/**
 * Gruppo di opzioni selezionabili — riusato da più schermate.
 *
 * Vive FUORI dal componente di proposito: dichiarato nel render sarebbe un
 * componente nuovo a ogni render, quindi React smonterebbe e rimonterebbe i
 * pulsanti a ogni cambio di stato (focus e animazioni persi).
 */
function OptionGroup({
  options,
  values,
  onToggle,
  label,
  multi = false,
  variant = "card",
}: {
  options: Option[];
  values: string[];
  onToggle: (id: string) => void;
  label?: string;
  multi?: boolean;
  variant?: "card" | "chip";
}) {
  const reducedMotion = useReducedMotion();
  return (
    <div
      role={multi ? "group" : "radiogroup"}
      aria-label={label}
      className={variant === "chip" ? "flex flex-wrap gap-2" : "grid gap-3 sm:grid-cols-2"}
    >
      {options.map((option, index) => {
        const selected = values.includes(option.id);
        const common = {
          type: "button" as const,
          "data-option-index": index,
          role: multi ? undefined : "radio",
          "aria-pressed": multi ? selected : undefined,
          "aria-checked": multi ? undefined : selected,
          onClick: () => onToggle(option.id),
        };
        if (variant === "chip") {
          return (
            <motion.button
              key={option.id}
              {...common}
              whileTap={reducedMotion ? undefined : { scale: 0.96 }}
              className={`rounded-full border px-4 py-2.5 text-sm font-bold transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
                selected
                  ? "border-brand-500/70 bg-brand-500/15 text-[var(--ink)]"
                  : "border-line surface-raised text-[var(--ink)] hover:border-line-strong-hover hover:surface-hover-sunken"
              }`}
            >
              {option.label}
            </motion.button>
          );
        }
        return (
          <motion.button
            key={option.id}
            {...common}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            className={`flex items-start gap-3 rounded-2xl border p-4 text-start transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${
              selected
                ? "border-brand-500/60 bg-brand-500/10"
                : "border-line surface-raised hover:border-line-strong-hover hover:surface-hover-sunken-soft"
            }`}
          >
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-bold text-[var(--ink)]">{option.label}</span>
              {option.hint && (
                <span className="mt-0.5 block text-xs leading-relaxed text-[var(--ink-muted)]">{option.hint}</span>
              )}
            </span>
            <span
              aria-hidden
              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                selected ? "border-brand-500 bg-brand-500 text-white" : "border-line-strong"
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

/** Etichetta di una sotto-domanda dentro la stessa schermata. */
function SubQuestion({ children }: { children: React.ReactNode }) {
  return <p className="mb-2.5 text-sm font-bold text-[var(--ink)]">{children}</p>;
}

export default function OnboardingClient({
  locale,
  agents,
  eligibleSlugs,
  ownedSlugs,
  onFreePlan,
  initialName,
  googleHint,
  initialAnswers,
  initialStep,
  returnTo,
}: Props) {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  // I testi si risolvono QUI, non nel server component: `copy` contiene anche
  // funzioni e React non serializza le funzioni nelle props server → client.
  const copy = getOnboardingCopy(locale);

  const [step, setStep] = useState(() => Math.min(Math.max(initialStep, 0), TOTAL - 1));
  const [direction, setDirection] = useState<1 | -1>(1);
  // Ripresa a metà: quello che è già stato salvato vince sempre. Chi arriva
  // la prima volta parte col nome del profilo (Google/email) già scritto.
  // I toni della versione precedente del setup si convertono nei nuovi.
  const [answers, setAnswers] = useState<OnboardingAnswers>(() => {
    const tone = normalizeTone(initialAnswers.tone) ?? undefined;
    const base = { ...initialAnswers, tone };
    return base.displayName || !initialName ? base : { ...base, displayName: initialName };
  });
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
  // POST — un retry automatico non dipende da stati intermedi persi.
  const persist = useCallback(
    async (stepIndex: number, extra: OnboardingPatch = {}, action?: "complete" | "skip") => {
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
            setAnswers((prev) => ({ ...prev, defaultAgentSlug: "" }));
            return true;
          }
        } catch {
          // Rete: si riprova, l'utente non vede niente.
        }
        await new Promise((resolve) => setTimeout(resolve, 400 * (attempt + 1)));
      }
      setSaveNotice(copy.nav.saveError);
      return false;
    },
    [answers, copy],
  );

  /** Avanza al passo successivo, con persistenza. */
  const goNext = useCallback(() => {
    if (step >= TOTAL - 1 || leaving) return;
    setDirection(1);
    const next = step + 1;
    setStep(next);
    void persist(next);
  }, [step, leaving, persist]);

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
    // Skip = nessuna risposta, nessun default: il server pulisce anche la KV.
    await persist(TOTAL - 1, {}, "skip");
    router.push("/dashboard");
  }

  /**
   * "Più tardi": esce senza decidere. Il cookie di sessione dice al proxy di
   * non forzare il redirect per ora; alla chiusura del browser sparisce e
   * il setup viene riproposto, riprendendo dal passo salvato.
   */
  function handleDefer() {
    if (leaving) return;
    setLeaving("chat");
    // Il POST ha keepalive e sopravvive alla navigazione.
    void persist(step);
    try {
      document.cookie = `${ONBOARDING_DEFER_COOKIE}=1; path=/; samesite=lax`;
    } catch {
      // Cookie non scritto: il guard riporta a /onboarding, niente di peggio.
    }
    router.push(returnTo || "/dashboard");
  }

  function updateAnswers(patch: OnboardingAnswers) {
    setAnswers((prev) => ({ ...prev, ...patch }));
  }

  // ── Raccomandazioni e piano (moduli puri) ─────────────────────────────────
  const scoringAgents = useMemo(
    () => agents.map((a) => ({ ...a, category: a.categoryKey || a.category })),
    [agents],
  );

  const recommendations = useMemo(
    () =>
      recommendAgents({
        agents: scoringAgents,
        eligibleSlugs,
        ownedSlugs,
        goals: answers.goals ?? [],
        tools: answers.tools ?? [],
        role: answers.role ?? null,
        occupation: answers.occupation ?? null,
        businessType: answers.businessType ?? null,
      }).map((r) => r.slug),
    [scoringAgents, eligibleSlugs, ownedSlugs, answers.goals, answers.tools, answers.role, answers.occupation, answers.businessType],
  );

  const plan = useMemo(
    () => buildPlan({ copy, answers, agents: scoringAgents, recommended: recommendations }),
    [copy, answers, scoringAgents, recommendations],
  );

  // Ritorno richiesto? Se era /agents/<slug>, è con quell'agente che si parte.
  const returnToAgent = useMemo(() => {
    const match = /^\/agents\/([a-z0-9-]+)/.exec(returnTo);
    const slug = match?.[1] ?? "";
    return slug && eligibleSlugs.includes(slug) ? slug : "";
  }, [returnTo, eligibleSlugs]);

  const pickerAgents: PickerAgent[] = useMemo(
    () => agents.map(({ slug, name, shortName, category }) => ({ slug, name, shortName, category })),
    [agents],
  );

  /** Con chi si apre la prima chat: scelta esplicita, poi il primo del piano. */
  const firstAgentSlug = onFreePlan ? "" : returnToAgent || defaultAgent || plan.find((row) => row.agent)?.agent?.slug || "";
  const firstAgentName = agents.find((a) => a.slug === firstAgentSlug)?.name ?? "";
  const prompt = starterPrompt(copy, answers);

  // ── Navigazione da tastiera ───────────────────────────────────────────────
  const onScreenKeyDown = useCallback(
    (event: React.KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const inField = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT";
      if (event.key === "Enter" && target.tagName !== "TEXTAREA" && target.tagName !== "BUTTON" && target.tagName !== "A") {
        goNext();
        return;
      }
      if (inField) return;
      const digit = /^[1-9]$/.exec(event.key);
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
    const chosen = defaultAgent ?? "";
    saveDefaultAgent(chosen); // localStorage + KV: la chat lo legge subito
    await persist(TOTAL - 1, { defaultAgentSlug: chosen }, "complete");
    if (returnTo) {
      router.push(returnTo);
      return;
    }
    const qs = new URLSearchParams();
    if (firstAgentSlug) qs.set("agent", firstAgentSlug);
    qs.set("q", prompt);
    router.push(`/chat?${qs.toString()}`);
  }

  async function goDashboard() {
    if (leaving) return;
    setLeaving("dashboard");
    const chosen = defaultAgent ?? "";
    saveDefaultAgent(chosen);
    await persist(TOTAL - 1, { defaultAgentSlug: chosen }, "complete");
    router.push("/dashboard");
  }

  const goals = answers.goals ?? [];

  // ── Schermate ─────────────────────────────────────────────────────────────
  const screens: Array<{ id: string; content: React.ReactNode }> = [
    // 0 · Nome
    {
      id: "name",
      content: (
        <div className="space-y-5">
          <Heading copy={copy} title={copy.screen1.title} subtitle={copy.screen1.subtitle} />
          <label className="block max-w-md">
            <span className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">{copy.screen1.label}</span>
            <input
              autoFocus
              autoComplete="given-name"
              value={answers.displayName ?? ""}
              onChange={(e) => updateAnswers({ displayName: e.target.value })}
              maxLength={NAME_MAX}
              placeholder={copy.screen1.placeholder}
              className={`${FIELD} text-lg`}
            />
            {googleHint && <span className="mt-1.5 block text-xs text-[var(--ink-muted)]">{copy.screen1.fromGoogle}</span>}
          </label>
        </div>
      ),
    },
    // 1 · Attività
    {
      id: "business",
      content: (
        <div className="space-y-5">
          <Heading copy={copy} title={copy.screen2.title} subtitle={copy.screen2.subtitle} />
          <OptionGroup
            label={copy.screen2.title}
            options={BUSINESS_TYPES.map((id) => ({
              id,
              label: copy.screen2.options[id].label,
              hint: copy.screen2.options[id].hint,
            }))}
            values={answers.businessType ? [answers.businessType] : []}
            onToggle={(id) => updateAnswers({ businessType: id as OnboardingAnswers["businessType"] })}
          />
          {answers.businessType === "other" && (
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">{copy.screen2.otherField.label}</span>
              <input
                autoFocus
                value={answers.businessTypeOther ?? ""}
                onChange={(e) => updateAnswers({ businessTypeOther: e.target.value })}
                maxLength={FREE_TEXT_MAX}
                placeholder={copy.screen2.otherField.placeholder}
                className={FIELD}
              />
            </label>
          )}
          <label className="block max-w-md">
            <span className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">{copy.screen2.nameLabel}</span>
            <input
              autoComplete="organization"
              value={answers.businessName ?? ""}
              onChange={(e) => updateAnswers({ businessName: e.target.value })}
              maxLength={NAME_MAX}
              placeholder={copy.screen2.namePlaceholder}
              className={FIELD}
            />
            <span className="mt-1.5 block text-xs text-[var(--ink-muted)]">{copy.screen2.nameHint}</span>
          </label>
        </div>
      ),
    },
    // 2 · Ruolo e squadra
    {
      id: "team",
      content: (
        <div className="space-y-6">
          <Heading copy={copy} title={copy.screen3.title} subtitle={copy.screen3.subtitle} />
          <div>
            <SubQuestion>{copy.screen3.roleTitle}</SubQuestion>
            <OptionGroup
              label={copy.screen3.roleTitle}
              variant="chip"
              options={[
                ...ROLES.map((id) => ({ id, label: copy.screen3.roleLabels[id] })),
                { id: "other", label: copy.screen3.other },
              ]}
              values={answers.role ? [answers.role] : answers.roleOther !== undefined ? ["other"] : []}
              onToggle={(id) => {
                if (id === "other") {
                  updateAnswers({ role: undefined, roleOther: answers.roleOther ?? "" });
                } else {
                  updateAnswers({ role: id as OnboardingAnswers["role"], roleOther: undefined });
                }
              }}
            />
            {answers.role === undefined && answers.roleOther !== undefined && (
              <label className="mt-3 block max-w-md">
                <span className="mb-1.5 block text-sm font-semibold text-[var(--ink-quiet)]">{copy.screen3.roleOther.label}</span>
                <input
                  autoFocus
                  value={answers.roleOther ?? ""}
                  onChange={(e) => updateAnswers({ roleOther: e.target.value })}
                  maxLength={FREE_TEXT_MAX}
                  placeholder={copy.screen3.roleOther.placeholder}
                  className={FIELD}
                />
              </label>
            )}
          </div>
          <div>
            <SubQuestion>{copy.screen3.teamTitle}</SubQuestion>
            <OptionGroup
              label={copy.screen3.teamTitle}
              variant="chip"
              options={TEAM_SIZES.map((id) => ({ id, label: copy.screen3.teamSizes[id] }))}
              values={answers.teamSize ? [answers.teamSize] : []}
              onToggle={(id) => updateAnswers({ teamSize: id as OnboardingAnswers["teamSize"] })}
            />
          </div>
        </div>
      ),
    },
    // 3 · Aree da delegare (max 3) + tempo + lavoro che pesa di più
    {
      id: "goals",
      content: (
        <div className="space-y-6">
          <Heading copy={copy} title={copy.screen4.title} subtitle={copy.screen4.subtitle} />
          <div className="space-y-2">
            <OptionGroup
              label={copy.screen4.title}
              options={GOALS.map((id) => {
                const text = goalText(copy, id, answers.businessType);
                return { id, label: text.title, hint: text.row };
              })}
              values={goals}
              multi
              onToggle={(id) => {
                const goal = id as (typeof GOALS)[number];
                const next = goals.includes(goal)
                  ? goals.filter((g) => g !== goal)
                  : goals.length >= GOALS_MAX
                    ? goals
                    : [...goals, goal];
                updateAnswers({ goals: next });
              }}
            />
            <p aria-live="polite" className="min-h-4 text-xs text-[var(--ink-muted)]">
              {goals.length >= GOALS_MAX ? copy.screen4.maxReached : ""}
            </p>
          </div>
          <div>
            <SubQuestion>{copy.screen4.hoursTitle}</SubQuestion>
            <OptionGroup
              label={copy.screen4.hoursTitle}
              variant="chip"
              options={WEEKLY_HOURS.map((id) => ({ id, label: copy.screen4.hours[id] }))}
              values={answers.weeklyHours ? [answers.weeklyHours] : []}
              onToggle={(id) => updateAnswers({ weeklyHours: id as OnboardingAnswers["weeklyHours"] })}
            />
          </div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-[var(--ink)]">{copy.screen4.painLabel}</span>
            <textarea
              rows={2}
              value={answers.painPoint ?? ""}
              onChange={(e) => updateAnswers({ painPoint: e.target.value })}
              maxLength={PAIN_POINT_MAX}
              placeholder={copy.screen4.painPlaceholder}
              className={`${FIELD} resize-none`}
            />
            <span className="mt-1.5 block text-xs text-[var(--ink-muted)]">{copy.screen4.painHint}</span>
          </label>
        </div>
      ),
    },
    // 4 · Strumenti
    {
      id: "tools",
      content: (
        <div className="space-y-5">
          <Heading copy={copy} title={copy.screen5.title} subtitle={copy.screen5.subtitle} />
          <div role="group" aria-label={copy.screen5.title} className="grid grid-cols-2 gap-3 sm:grid-cols-4">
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
                  <span className="block text-center text-[11px] font-bold text-[var(--ink)]">{tool.label}</span>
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
                ? "border-brand-500/60 bg-brand-500/10 text-[var(--ink)]"
                : "border-line text-[var(--ink-muted)] hover:text-[var(--ink)]"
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
        <div className="space-y-6">
          <Heading copy={copy} title={copy.screen6.title} subtitle={copy.screen6.subtitle} />
          <OptionGroup
            label={copy.screen6.title}
            options={TONES.map((tone) => ({
              id: tone,
              label: copy.screen6.tones[tone].label,
              hint: copy.screen6.tones[tone].desc,
            }))}
            values={answers.tone ? [answers.tone] : []}
            onToggle={(id) => updateAnswers({ tone: id as OnboardingAnswers["tone"] })}
          />
          <label className="block max-w-xs">
            <span className="mb-1.5 block text-sm font-bold text-[var(--ink)]">{copy.screen6.languageLabel}</span>
            <select
              value={language}
              onChange={(e) => {
                setLanguage(e.target.value);
                updateAnswers({ language: e.target.value as OnboardingAnswers["language"] });
              }}
              className={`${FIELD} text-sm`}
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang === language && answers.language === undefined && lang !== locale
                    ? copy.screen6.languageDefault(languageLabel(lang))
                    : languageLabel(lang)}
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
            <p className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-500">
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
                ? "border-brand-500/60 bg-brand-500/10 text-[var(--ink)]"
                : "border-line surface-raised text-[var(--ink-quiet)] hover:border-line-strong-hover"
            }`}
          >
            {copy.screen7.none}
          </button>
        </div>
      ),
    },
    // 7 · Piano di automazione
    {
      id: "plan",
      content: (
        <div className="space-y-6">
          <div>
            <button
              type="button"
              onClick={goBack}
              disabled={Boolean(leaving)}
              className="-ms-1 mb-3 inline-flex items-center gap-1.5 rounded-lg px-1 py-1 text-xs font-bold text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] disabled:opacity-40"
            >
              <ArrowLeft size={13} aria-hidden /> {copy.nav.back}
            </button>
            <h2 className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">
              {copy.screen8.title(answers.displayName?.trim() ?? "")}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)]">
              {plan.length > 0 ? copy.screen8.intro : copy.screen8.noGoals}
            </p>
          </div>

          {hoursTarget(answers) !== null && (
            <div className="flex items-start gap-3 rounded-2xl border border-brand-500/30 bg-brand-500/[0.07] px-4 py-3.5">
              <Clock size={18} className="mt-0.5 shrink-0 text-brand-500" aria-hidden />
              <div>
                <p className="text-sm font-bold text-[var(--ink)]">{copy.screen8.hoursGoal(hoursTarget(answers) ?? 0)}</p>
                <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{copy.screen8.hoursNote}</p>
              </div>
            </div>
          )}

          {plan.length > 0 && <AutomationPlan copy={copy} rows={plan} reducedMotion={Boolean(reducedMotion)} />}

          <div className="rounded-2xl border border-line surface-raised p-4">
            <p className="text-xs leading-relaxed text-[var(--ink-muted)]">{copy.screen8.starterPrompt}</p>
            <p className="mt-1.5 text-sm font-semibold leading-relaxed text-[var(--ink)]">«{prompt}»</p>
            <p className="mt-2 text-xs text-[var(--ink-faint)]">
              {copy.screen8.starterAutoSend} {copy.screen8.trialNote}
            </p>
          </div>

          {saveNotice && (
            <p role="status" className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-300">
              <AlertCircle size={12} /> {saveNotice}
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={openFirstChat}
              disabled={Boolean(leaving)}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 py-3.5 text-base font-bold text-white shadow-lg shadow-brand-500/20 transition-colors hover:bg-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {returnTo ? copy.screen8.returnCta : copy.screen8.primaryCta(firstAgentName)}
              <ArrowRight size={16} aria-hidden />
            </button>
            <button
              type="button"
              onClick={goDashboard}
              disabled={Boolean(leaving)}
              className="rounded-xl px-4 py-3 text-sm font-semibold text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] disabled:opacity-60"
            >
              {copy.screen8.secondaryCta}
            </button>
          </div>

          <ProfileSummary copy={copy} answers={answers} defaultAgent={defaultAgent ?? ""} agents={agents} language={language} />

          {(answers.tools?.length ?? 0) > 0 && (
            <div className="rounded-2xl border border-line surface-raised p-4">
              <p className="text-sm font-bold text-[var(--ink)]">{copy.screen8.integrationsTitle}</p>
              <p className="mt-1 text-xs text-[var(--ink-muted)]">{copy.screen8.integrationsHint}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {TOOLS.filter((t) => answers.tools?.includes(t.id)).map((t) => (
                  <span key={t.id} className="inline-flex items-center gap-1.5 rounded-full border border-line px-2.5 py-1 text-[11px] font-bold text-[var(--ink)]">
                    <BrandLogo slug={t.brand} size={14} />
                    {t.label}
                  </span>
                ))}
              </div>
              <Link
                href="/dashboard/connections"
                className="mt-3 inline-flex rounded-full border border-line surface-tint px-4 py-2 text-xs font-bold text-[var(--ink)] hover:surface-tint-soft-hover"
              >
                {copy.screen8.connectCta}
              </Link>
            </div>
          )}
        </div>
      ),
    },
  ];

  const current = screens[step] ?? screens[0];

  return (
    <div
      className="onboard-surface relative isolate flex min-h-dvh flex-col overflow-x-hidden surface-base text-[var(--ink)]"
      onKeyDown={onScreenKeyDown}
    >
      <a
        href="#onboard-screen"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-modal focus:rounded-lg focus:bg-brand-500 focus:px-4 focus:py-2 focus:text-white"
      >
        {copy.nav.skipToContent}
      </a>

      {/* Testata: progresso, scaletta dei passaggi, uscite */}
      <div className="fixed start-0 end-0 top-0 z-header surface-veil-80 backdrop-blur-xl">
        <div className="h-1 w-full surface-tint">
          <motion.div
            className="h-full bg-brand-500"
            initial={false}
            animate={{ width: `${((step + 1) / TOTAL) * 100}%` }}
            transition={reducedMotion ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 20 }}
          />
        </div>
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <span className="inline-flex items-center gap-2 text-sm font-bold tracking-tight">
            <span className="rounded-lg bg-brand-500 px-2 py-0.5 text-[11px] font-bold text-white">AC</span>
            AgentCloud
          </span>
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1">
            <span className="hidden text-xs text-[var(--ink-faint)] sm:block" aria-hidden>
              {copy.nav.stepOf(step + 1, TOTAL)}
            </span>
            {step < TOTAL - 1 && (
              <>
                <button
                  type="button"
                  onClick={handleDefer}
                  className="text-xs font-bold text-[var(--ink-quiet)] transition-colors hover:text-[var(--ink)]"
                >
                  {copy.nav.defer}
                </button>
                <button
                  type="button"
                  onClick={handleSkip}
                  className="text-xs font-bold text-[var(--ink-quiet)] transition-colors hover:text-[var(--ink)]"
                >
                  {copy.nav.skip}
                </button>
              </>
            )}
          </div>
        </div>
        <div className="mx-auto w-full max-w-3xl px-4 pb-3">
          <StepRail copy={copy} step={step} />
        </div>
      </div>

      {/* Schermata corrente */}
      <main
        id="onboard-screen"
        data-onboard-screen="true"
        className={`relative z-content mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 pt-32 ${step === TOTAL - 1 ? "pb-16" : "pb-32"}`}
      >
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: direction * -40 }}
            transition={reducedMotion ? { duration: 0.15 } : { type: "spring", stiffness: 280, damping: 28 }}
          >
            {current.content}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer: indietro / avanti — sticky, rispetta la safe-area mobile */}
      {step < TOTAL - 1 && (
        <footer className="fixed bottom-0 start-0 end-0 z-header border-t border-line-hair surface-veil-80 backdrop-blur-xl">
          <div
            className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-3"
            style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom))" }}
          >
            <button
              type="button"
              onClick={goBack}
              disabled={step === 0 || Boolean(leaving)}
              className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-bold text-[var(--ink-muted)] transition-colors hover:text-[var(--ink)] disabled:opacity-40"
            >
              <ArrowLeft size={15} aria-hidden /> {copy.nav.back}
            </button>
            <button
              type="button"
              onClick={goNext}
              disabled={Boolean(leaving)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 disabled:opacity-60"
            >
              {copy.nav.next} <ArrowRight size={15} aria-hidden />
            </button>
          </div>
        </footer>
      )}
    </div>
  );
}

/**
 * Il piano: una riga per area scelta, nell'ordine in cui conviene partire.
 * A sinistra cosa smetti di fare tu, a destra chi lo fa al posto tuo. Il
 * filo verticale tiene insieme le tappe; è l'unico momento animato della
 * schermata (le righe si posano una dopo l'altra).
 */
function AutomationPlan({
  copy,
  rows,
  reducedMotion,
}: {
  copy: OnboardingCopy;
  rows: PlanRow[];
  reducedMotion: boolean;
}) {
  return (
    <ol className="relative space-y-3">
      {rows.length > 1 && (
        <span aria-hidden className="absolute bottom-6 start-[19px] top-6 w-px bg-brand-500/30" />
      )}
      {rows.map((row, index) => (
        <motion.li
          key={row.goal}
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reducedMotion ? 0 : 0.12 + index * 0.1, duration: 0.3 }}
          className="relative flex gap-4"
        >
          <span
            aria-hidden
            className={`relative z-content mt-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
              index === 0 ? "bg-brand-500 text-white" : "border border-brand-500/40 surface-base text-brand-500"
            }`}
          >
            {index + 1}
          </span>
          <div className="min-w-0 flex-1 rounded-2xl border border-line surface-raised p-4 sm:flex sm:items-start sm:gap-5">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold text-[var(--ink)]">{row.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--ink-muted)]">{row.action}</p>
            </div>
            <div className="mt-3 shrink-0 sm:mt-0 sm:w-48 sm:text-end">
              {row.agent ? (
                <>
                  <p className="text-[11px] font-semibold text-[var(--ink-faint)]">{copy.screen8.planAgent}</p>
                  <p className="truncate text-sm font-bold text-brand-500">{row.agent.name}</p>
                </>
              ) : (
                <Link href="/agents" className="text-sm font-bold text-brand-500 underline-offset-4 hover:underline">
                  {copy.screen8.planChooseAgent}
                </Link>
              )}
            </div>
          </div>
        </motion.li>
      ))}
    </ol>
  );
}

/**
 * Scaletta dei passaggi: otto tappe brevi, una per schermata.
 *
 * Non è cliccabile di proposito: avanti/indietro restano gli unici modi per
 * cambiare schermata, così il passo salvato sul server non dipende da un
 * click su una tappa.
 */
function StepRail({ copy, step }: { copy: OnboardingCopy; step: number }) {
  return (
    <ol className="flex items-center gap-1 overflow-x-auto pb-0.5">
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
                  ? "bg-brand-500/15 text-brand-500"
                  : state === "current"
                    ? "bg-brand-500 text-white"
                    : "surface-tint text-[var(--ink-faint)]"
              }`}
            >
              {state === "done" ? <Check size={11} strokeWidth={3} /> : index + 1}
            </span>
            <span
              className={`whitespace-nowrap text-xs font-semibold ${state === "current" ? "inline" : "hidden md:inline"} ${
                state === "current"
                  ? "text-[var(--ink)]"
                  : state === "done"
                    ? "text-[var(--ink-muted)]"
                    : "text-[var(--ink-faint)]"
              }`}
            >
              {label}
            </span>
            {index < copy.steps.labels.length - 1 && (
              <span aria-hidden className="ms-1 hidden h-px w-3 bg-[var(--line)] md:block" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Titolo + sottotitolo standard di ogni schermata. */
function Heading({ copy, title, subtitle }: { copy: OnboardingCopy; title: string; subtitle?: string }) {
  return (
    <div>
      <h2 className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-3xl">{title}</h2>
      {subtitle && <p className="mt-2 max-w-xl text-sm leading-relaxed text-[var(--ink-muted)]">{subtitle}</p>}
      <p className="sr-only">{copy.meta.privacy}</p>
    </div>
  );
}

/** Riepilogo compatto delle risposte, chiuso di default sotto il piano. */
function ProfileSummary({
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
  const businessType =
    answers.businessType === "other"
      ? answers.businessTypeOther || copy.screen2.options.other.label
      : answers.businessType
        ? copy.screen2.options[answers.businessType].label
        : "";
  const business = [answers.businessName?.trim(), businessType].filter(Boolean).join(" · ");
  const roleLabel = answers.role ? copy.screen3.roleLabels[answers.role] : answers.roleOther || "";
  const agentName = defaultAgent
    ? agents.find((a) => a.slug === defaultAgent)?.name ?? defaultAgent
    : copy.screen8.summary.none;
  const toolLabels = TOOLS.filter((t) => answers.tools?.includes(t.id)).map((t) => t.label);

  const rows = [
    { label: copy.screen8.summary.name, value: answers.displayName?.trim() || "" },
    { label: copy.screen8.summary.business, value: business },
    { label: copy.screen8.summary.role, value: roleLabel },
    { label: copy.screen8.summary.team, value: answers.teamSize ? copy.screen3.teamSizes[answers.teamSize] : "" },
    { label: copy.screen8.summary.tools, value: toolLabels.join(", ") },
    { label: copy.screen8.summary.tone, value: answers.tone ? copy.screen6.tones[answers.tone].label : "" },
    { label: copy.screen8.summary.language, value: languageLabel(language) },
    { label: copy.screen8.summary.defaultAgent, value: agentName },
  ].filter((row) => row.value);

  return (
    <details className="group rounded-2xl border border-line surface-raised">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-bold text-[var(--ink)] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
        {copy.screen8.profileTitle}
        <ArrowRight size={14} aria-hidden className="text-[var(--ink-faint)] transition-transform group-open:rotate-90" />
      </summary>
      <dl className="grid gap-x-6 gap-y-3 border-t border-line-hair px-4 py-4 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="min-w-0">
            <dt className="text-[11px] font-bold text-[var(--ink-faint)]">{row.label}</dt>
            <dd className="truncate text-sm font-semibold text-[var(--ink)]">{row.value}</dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
