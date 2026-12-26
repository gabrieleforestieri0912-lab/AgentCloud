"use client";

/**
 * Hero "Modalità Crea" (anteprima dietro flag): stesso titolo e decorazioni
 * della hero attuale, ma la casella raccoglie il brief del progetto e mostra
 * dal vivo il team di agenti che lo prenderà in carico. L'invio porta alla
 * creazione del progetto con il brief già compilato.
 */
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, Sparkles } from "@/components/icons";
import { useLanguage } from "./LanguageProvider";
import HeroSideDecor from "./HeroSideDecor";
import PlanPreview from "./command-center/PlanPreview";
import { commandCenterCopy } from "@/lib/i18n/command-center";
import { planFromBrief } from "@/lib/command-center/plan";

export default function CreateHero() {
  const { dict, locale } = useLanguage();
  const copy = commandCenterCopy(locale);
  const router = useRouter();
  const [brief, setBrief] = useState("");
  const turn = useRef(0);
  const input = useRef<HTMLTextAreaElement>(null);
  const plan = planFromBrief(brief);

  const submit = () => {
    if (!brief.trim()) return;
    router.push(`/command-center/new?brief=${encodeURIComponent(brief.trim())}`);
  };
  const surprise = () => {
    const list = copy.hero.examples;
    setBrief(list[turn.current++ % list.length]);
    input.current?.focus();
  };

  return (
    <section className="hero-section relative flex min-h-dvh items-center justify-center overflow-hidden px-4 pb-12 pt-24 sm:px-6 sm:pb-20 sm:pt-32 lg:pb-28 lg:pt-40">
      <HeroSideDecor />
      <div className="relative z-content mx-auto w-full max-w-4xl px-4 text-center">
        <h1 className="relative z-content text-[clamp(1.75rem,7.4vw,4.75rem)] font-bold leading-[1.08] tracking-tight text-[var(--ink)]">
          {dict.hero.titleA}{" "}
          <span className="hero-title-badge relative mt-2 inline-block select-none rounded-[22px] rounded-bl-sm px-4 py-2.5 align-middle leading-none text-fixed-white xs:px-5 xs:py-3 sm:px-6 sm:pb-3.5 md:mx-auto md:mt-3 md:table lg:mx-0 lg:inline-block">
            {dict.hero.titleB}
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base font-medium leading-relaxed text-[var(--ink-muted)] sm:text-lg">{dict.hero.subtitle}</p>

        <form
          className="o3d-panel relative mx-auto mt-10 max-w-2xl rounded-[32px] border border-line text-start"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <label htmlFor="create-brief" className="sr-only">{copy.hero.placeholder}</label>
          <textarea
            id="create-brief"
            ref={input}
            value={brief}
            onChange={(e) => setBrief(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            rows={2}
            placeholder={copy.hero.placeholder}
            className="no-focus-ring block w-full resize-none bg-transparent px-6 pb-2 pt-5 text-[15px] font-medium leading-[26px] text-[var(--ink)] outline-none placeholder:text-[var(--ink-faint)] sm:text-[16px]"
            style={{ minHeight: 84, maxHeight: 180 }}
          />
          <div className="flex items-center gap-2 px-4 pb-4 sm:px-5">
            <button
              type="button"
              onClick={surprise}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-semibold text-[var(--ink-muted)] transition-colors hover:bg-[var(--surface-tint-soft-hover)] hover:text-[var(--ink)]"
            >
              <Sparkles size={14} />
              {copy.hero.surprise}
            </button>
            <button
              type="submit"
              disabled={!brief.trim()}
              aria-label={copy.hero.submit}
              title={copy.hero.submit}
              className={`ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed ${
                brief.trim() ? "bg-brand-500 text-fixed-white hover:bg-brand-600 active:scale-[0.98]" : "surface-sunken text-neutral-500"
              }`}
            >
              <ArrowUp size={18} strokeWidth={2.5} />
            </button>
          </div>
          {/* Il team compare mentre si scrive: l'orchestrazione si vede prima ancora di registrarsi. */}
          <div className="rounded-b-[32px] border-t border-line px-6 py-4" aria-live="polite">
            <div className="mb-2 text-xs font-semibold text-[var(--ink-muted)]">{copy.hero.teamLabel}</div>
            <PlanPreview plan={plan} locale={locale} empty={copy.hero.teamEmpty} />
          </div>
        </form>
      </div>
    </section>
  );
}
