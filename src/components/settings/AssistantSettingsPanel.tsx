"use client";

/**
 * Scheda "Assistente" della modale impostazioni della chat, usata anche in /account.
 *
 * Riunisce le scelte che cambiano il lavoro dell'assistente, non l'aspetto:
 * agente predefinito, tono, lingua delle risposte, regola di conferma e
 * contesto aziendale. Salvataggio immediato come il resto della modale.
 * Tono, lingua e conferme vanno su `user_preferences` e il server li legge a
 * ogni richiesta; agente predefinito e Business Brain usano i loro canali.
 */

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Building2, Check, ChevronDown } from "@/components/icons";
import { useLanguage } from "@/components/LanguageProvider";
import { useAgentNames } from "@/hooks/useAgentNames";
import { AVAILABLE_AGENTS, localizeAgent } from "@/lib/agents";
import { LOCALES, LOCALE_LABELS } from "@/lib/i18n/constants";
import { t } from "@/lib/i18n/interpolate";
import { assistantSettingsCopy } from "@/lib/i18n/assistant-settings";
import { CHAT_DEFAULT_AGENT_KEY, readDefaultAgent, saveDefaultAgent } from "@/lib/chat-settings";
import { getBrain, fetchBrain, type BusinessBrain } from "@/lib/business-brain";
import {
  ASSISTANT_CONFIRM_KEY,
  ASSISTANT_CONFIRM_RULES,
  ASSISTANT_DEFAULTS,
  ASSISTANT_REPLY_LANGUAGE_KEY,
  ASSISTANT_TONES,
  ASSISTANT_TONE_KEY,
  assistantPreferencesFrom,
  type AssistantPreferences,
} from "@/lib/assistant-preferences";

type SaveState = "idle" | "saved" | "error";

const KEY_OF: Record<keyof AssistantPreferences, string> = {
  tone: ASSISTANT_TONE_KEY,
  replyLanguage: ASSISTANT_REPLY_LANGUAGE_KEY,
  confirm: ASSISTANT_CONFIRM_KEY,
};

const selectClass =
  "w-full appearance-none rounded-xl border border-line surface-sunken py-2.5 pe-10 ps-3 text-sm text-[var(--ink)] outline-none focus-visible:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-500/40";

function SectionTitle({ id, title, hint }: { id: string; title: string; hint: string }) {
  return (
    <div className="mb-2.5">
      <h3 id={id} className="text-sm font-bold text-[var(--ink)]">{title}</h3>
      <p className="mt-0.5 text-xs leading-5 text-[var(--ink-faint)]">{hint}</p>
    </div>
  );
}

export default function AssistantSettingsPanel() {
  const { locale } = useLanguage();
  const copy = assistantSettingsCopy(locale);
  const agentNames = useAgentNames();
  const [prefs, setPrefs] = useState<AssistantPreferences>(ASSISTANT_DEFAULTS);
  const [defaultAgent, setDefaultAgent] = useState("");
  const [brain, setBrain] = useState<BusinessBrain | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [signedIn, setSignedIn] = useState(true);

  const agents = useMemo(
    () =>
      AVAILABLE_AGENTS.map((a) => localizeAgent(a, locale, agentNames))
        .map((a) => ({ slug: a.slug, name: a.shortName || a.name }))
        .sort((a, b) => a.name.localeCompare(b.name, locale)),
    [locale, agentNames],
  );

  useEffect(() => {
    queueMicrotask(() => {
      setDefaultAgent(readDefaultAgent());
      setBrain(getBrain("default"));
    });
    fetch("/api/user/preferences", { cache: "no-store" })
      .then((r) => {
        if (r.status === 401) setSignedIn(false);
        return r.ok ? (r.json() as Promise<{ preferences?: Record<string, unknown> }>) : null;
      })
      .then((d) => {
        if (!d?.preferences) return;
        setPrefs(assistantPreferencesFrom(d.preferences));
        // Dispositivo nuovo: il browser non ha ancora la scelta, il server sì.
        const serverAgent = d.preferences[CHAT_DEFAULT_AGENT_KEY];
        if (!readDefaultAgent() && typeof serverAgent === "string") setDefaultAgent(serverAgent);
      })
      .catch(() => {});
    void fetchBrain("default").then((b) => {
      if (b) setBrain(b);
    });
  }, []);

  useEffect(() => {
    if (saveState === "idle") return;
    const timer = setTimeout(() => setSaveState("idle"), 2200);
    return () => clearTimeout(timer);
  }, [saveState]);

  async function update<K extends keyof AssistantPreferences>(key: K, value: AssistantPreferences[K]) {
    const previous = prefs[key];
    setPrefs((p) => ({ ...p, [key]: value }));
    try {
      const res = await fetch("/api/user/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: KEY_OF[key], value }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setSaveState("saved");
    } catch {
      // Il server applica solo ciò che ha salvato: la scelta torna indietro.
      setPrefs((p) => ({ ...p, [key]: previous }));
      setSaveState("error");
    }
  }

  function changeDefaultAgent(slug: string) {
    setDefaultAgent(slug);
    saveDefaultAgent(slug);
    setSaveState("saved");
  }

  const activeTone = copy.tones[prefs.tone];
  const brandName = brain?.brandName?.trim() ?? "";
  const brainFilled = Boolean(brandName || brain?.offer?.trim() || brain?.targetAudience?.trim());

  return (
    <section className="space-y-7">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm leading-6 text-[var(--ink-muted)]">{copy.intro}</p>
        <p
          role="status"
          aria-live="polite"
          className={`shrink-0 text-xs font-semibold ${
            saveState === "error" ? "text-red-300" : "text-emerald-300"
          } ${saveState === "idle" ? "invisible" : ""}`}
        >
          {saveState === "error" ? copy.saveError : copy.saved}
        </p>
      </div>
      {!signedIn && (
        <p className="rounded-xl border border-line-hair surface-tint-faint px-3 py-2 text-xs text-[var(--ink-muted)]">
          {copy.signInHint}
        </p>
      )}

      {/* Agente predefinito */}
      <div>
        <SectionTitle id="as-agent" title={copy.defaultAgentTitle} hint={copy.defaultAgentHint} />
        <div className="relative">
        <select
          aria-labelledby="as-agent"
          value={defaultAgent}
          onChange={(e) => changeDefaultAgent(e.target.value)}
          className={selectClass}
        >
          <option value="" className="surface-raised">{copy.defaultAgentNone}</option>
          {agents.map((a) => (
            <option key={a.slug} value={a.slug} className="surface-raised">{a.name}</option>
          ))}
        </select>
          <ChevronDown size={16} aria-hidden className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
        </div>
      </div>

      {/* Tono: le opzioni a sinistra, l'anteprima di come suona sotto. */}
      <div>
        <SectionTitle id="as-tone" title={copy.toneTitle} hint={copy.toneHint} />
        <div role="radiogroup" aria-labelledby="as-tone" className="flex flex-wrap gap-1.5">
          {ASSISTANT_TONES.map((tone) => {
            const active = prefs.tone === tone;
            return (
              <button
                key={tone}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={!signedIn}
                onClick={() => void update("tone", tone)}
                title={copy.tones[tone].desc}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50 ${
                  active
                    ? "border-brand-500 bg-brand-500/15 text-[var(--ink)]"
                    : "border-line-hair text-[var(--ink-muted)] hover:border-line-hover hover:text-[var(--ink)]"
                }`}
              >
                {copy.tones[tone].name}
              </button>
            );
          })}
        </div>
        <figure className="mt-3 rounded-2xl rounded-tl-md border border-line-hair surface-sunken px-4 py-3">
          <blockquote className="text-sm leading-6 text-[var(--ink)]">{activeTone.sample}</blockquote>
          <figcaption className="mt-1.5 text-[11px] text-[var(--ink-faint)]">{activeTone.desc}</figcaption>
        </figure>
      </div>

      {/* Lingua delle risposte */}
      <div>
        <SectionTitle id="as-lang" title={copy.languageTitle} hint={copy.languageHint} />
        <div className="relative">
        <select
          aria-labelledby="as-lang"
          value={prefs.replyLanguage}
          disabled={!signedIn}
          onChange={(e) => void update("replyLanguage", e.target.value as AssistantPreferences["replyLanguage"])}
          className={selectClass}
        >
          <option value="auto" className="surface-raised">{copy.languageAuto}</option>
          {LOCALES.map((code) => (
            <option key={code} value={code} className="surface-raised">{LOCALE_LABELS[code].long}</option>
          ))}
        </select>
          <ChevronDown size={16} aria-hidden className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[var(--ink-faint)]" />
        </div>
      </div>

      {/* Regola di conferma */}
      <div>
        <SectionTitle id="as-confirm" title={copy.confirmTitle} hint={copy.confirmHint} />
        <div role="radiogroup" aria-labelledby="as-confirm" className="grid gap-2">
          {ASSISTANT_CONFIRM_RULES.map((rule) => {
            const active = prefs.confirm === rule;
            return (
              <button
                key={rule}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={!signedIn}
                onClick={() => void update("confirm", rule)}
                className={`flex items-start gap-3 rounded-xl border p-3 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50 ${
                  active
                    ? "border-brand-500 bg-brand-500/10"
                    : "border-line-hair surface-sunken hover:surface-hover-chip-soft"
                }`}
              >
                <span
                  aria-hidden
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    active ? "border-brand-400 bg-brand-500" : "border-line-fine"
                  }`}
                >
                  {active && <Check size={10} strokeWidth={3} className="text-white" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-[var(--ink)]">{copy.confirms[rule].name}</span>
                  <span className="mt-0.5 block text-xs leading-5 text-[var(--ink-faint)]">{copy.confirms[rule].desc}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Contesto aziendale: vive nel Business Brain, qui lo stato e il link. */}
      <div>
        <SectionTitle id="as-context" title={copy.contextTitle} hint={copy.contextHint} />
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-line-hair surface-sunken p-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg surface-tint text-[var(--ink-muted)]">
            <Building2 size={16} aria-hidden />
          </span>
          <p className="min-w-[12rem] flex-1 text-xs leading-5 text-[var(--ink-muted)]">
            {brainFilled
              ? t(copy.contextSet, { brand: brandName || "—" })
              : copy.contextEmpty}
          </p>
          <Link
            href="/dashboard/brain"
            className="shrink-0 rounded-full border border-line px-3 py-1.5 text-xs font-bold text-[var(--ink)] transition-colors hover:surface-tint-soft-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {copy.contextEdit}
          </Link>
        </div>
      </div>
    </section>
  );
}
