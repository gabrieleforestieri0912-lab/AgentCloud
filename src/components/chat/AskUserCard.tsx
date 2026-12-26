"use client";

/**
 * Card delle domande dell'AI (strumento `ask_user`): 1–4 domande con opzioni
 * cliccabili e un campo "Altro" a testo libero. Le risposte partono come
 * messaggio dell'utente (vedi `formatAskUserAnswers`), quindi la card non
 * tiene stato oltre alla bozza delle scelte.
 *
 * Tre stati: interattiva (ultimo messaggio, nessuna generazione in corso),
 * risposta (sola lettura con le scelte inviate), superata (l'utente ha
 * risposto a parole o la chat è andata avanti: sola lettura, senza scelte).
 */

import { Check, MessageCircleQuestion } from "@/components/icons";
import { useId, useState } from "react";
import { ASK_USER_LIMITS, type AskUserQuestion } from "@/lib/agents/ask-user";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import { t } from "@/lib/i18n/interpolate";

type Draft = { picked: string[]; otherOn: boolean; otherText: string };

export type AskUserCardProps = {
  questions: AskUserQuestion[];
  /** Risposte già inviate (una lista per domanda): la card è in sola lettura. */
  answers?: string[][];
  /** Si può rispondere: ultimo messaggio e nessuna generazione in corso. */
  interactive: boolean;
  copy: ChatToolsCopy["askUser"];
  onSubmit: (answers: string[][]) => void;
};

function draftFromAnswers(question: AskUserQuestion, answers: string[] | undefined): Draft {
  const labels = new Set(question.options.map((o) => o.label));
  const picked = (answers ?? []).filter((a) => labels.has(a));
  const other = (answers ?? []).find((a) => !labels.has(a)) ?? "";
  return { picked, otherOn: other.length > 0, otherText: other };
}

function answersOf(draft: Draft): string[] {
  const other = draft.otherOn ? draft.otherText.trim() : "";
  return other ? [...draft.picked, other] : draft.picked;
}

function isAnswered(draft: Draft): boolean {
  if (draft.otherOn && !draft.otherText.trim()) return false;
  return answersOf(draft).length > 0;
}

export default function AskUserCard({ questions, answers, interactive, copy, onSubmit }: AskUserCardProps) {
  const baseId = useId();
  const answeredAlready = Array.isArray(answers);
  const editable = interactive && !answeredAlready;
  const [drafts, setDrafts] = useState<Draft[]>(() =>
    questions.map((q, i) => draftFromAnswers(q, answers?.[i])),
  );
  // Dopo l'invio le scelte restano visibili anche prima che il messaggio
  // arrivi con le risposte salvate.
  const shown = answeredAlready
    ? questions.map((q, i) => draftFromAnswers(q, answers?.[i]))
    : drafts;
  const doneCount = shown.filter(isAnswered).length;
  const complete = doneCount === questions.length;

  const update = (index: number, next: (draft: Draft) => Draft) => {
    if (!editable) return;
    setDrafts((prev) => prev.map((d, i) => (i === index ? next(d) : d)));
  };

  const toggleOption = (index: number, label: string) => {
    const multi = questions[index].multiSelect;
    update(index, (d) => {
      if (!multi) return { ...d, picked: [label], otherOn: false };
      const picked = d.picked.includes(label) ? d.picked.filter((l) => l !== label) : [...d.picked, label];
      return { ...d, picked };
    });
  };

  const toggleOther = (index: number) => {
    const multi = questions[index].multiSelect;
    update(index, (d) =>
      multi ? { ...d, otherOn: !d.otherOn } : { ...d, picked: [], otherOn: true },
    );
  };

  const submit = () => {
    if (!editable || !complete) return;
    onSubmit(drafts.map(answersOf));
  };

  return (
    <section
      aria-labelledby={`${baseId}-title`}
      className="my-3 rounded-2xl border border-line surface-tint-hair p-4"
    >
      <header className="flex items-start gap-2.5">
        <MessageCircleQuestion size={18} aria-hidden className="mt-0.5 shrink-0 text-brand-500" />
        <div className="min-w-0 flex-1">
          <h3 id={`${baseId}-title`} className="text-sm font-semibold text-[var(--ink)]">
            {copy.title}
          </h3>
          {editable && <p className="mt-0.5 text-xs text-[var(--ink-muted)]">{copy.hint}</p>}
        </div>
        {editable && questions.length > 1 && (
          <span className="shrink-0 text-[11px] font-medium tabular-nums text-[var(--ink-faint)]">
            {t(copy.progress, { done: String(doneCount), total: String(questions.length) })}
          </span>
        )}
      </header>

      <div className="mt-4 space-y-5">
        {questions.map((question, qi) => {
          const draft = shown[qi];
          const groupId = `${baseId}-q${qi}`;
          const role = question.multiSelect ? "checkbox" : "radio";
          return (
            <fieldset key={groupId} className="min-w-0" disabled={!editable}>
              <legend id={groupId} className="w-full">
                <span className="inline-flex rounded-full border border-line px-2 py-0.5 text-[11px] font-semibold text-[var(--ink-muted)]">
                  {question.header}
                </span>
                <span className="mt-1.5 block text-sm font-medium text-[var(--ink)]">{question.question}</span>
                {question.multiSelect && (
                  <span className="mt-0.5 block text-xs text-[var(--ink-faint)]">{copy.multiHint}</span>
                )}
              </legend>
              <div
                role={question.multiSelect ? "group" : "radiogroup"}
                aria-labelledby={groupId}
                className="mt-2 grid gap-1.5 sm:grid-cols-2"
              >
                {question.options.map((option) => (
                  <OptionButton
                    key={option.label}
                    role={role}
                    selected={draft.picked.includes(option.label)}
                    disabled={!editable}
                    label={option.label}
                    description={option.description}
                    onClick={() => toggleOption(qi, option.label)}
                  />
                ))}
                <OptionButton
                  role={role}
                  selected={draft.otherOn}
                  disabled={!editable}
                  label={copy.other}
                  onClick={() => toggleOther(qi)}
                />
              </div>
              {draft.otherOn && (
                <input
                  type="text"
                  value={draft.otherText}
                  readOnly={!editable}
                  maxLength={ASK_USER_LIMITS.otherAnswer}
                  placeholder={copy.otherPlaceholder}
                  aria-label={`${question.header}: ${copy.other}`}
                  autoFocus={editable}
                  onChange={(e) => update(qi, (d) => ({ ...d, otherText: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      submit();
                    }
                  }}
                  className="mt-2 w-full rounded-xl border border-line bg-transparent px-3 py-2 text-sm text-[var(--ink)] placeholder:text-[var(--ink-faint)] focus:border-brand-500/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
                />
              )}
            </fieldset>
          );
        })}
      </div>

      {editable ? (
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={submit}
            disabled={!complete}
            className="rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copy.submit}
          </button>
        </div>
      ) : answeredAlready ? (
        <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--ink-muted)]">
          <Check size={13} aria-hidden className="text-emerald-500" />
          {copy.answered}
        </p>
      ) : null}
    </section>
  );
}

function OptionButton({
  role,
  selected,
  disabled,
  label,
  description,
  onClick,
}: {
  role: "radio" | "checkbox";
  selected: boolean;
  disabled: boolean;
  label: string;
  description?: string;
  onClick: () => void;
}) {
  const indicator = role === "radio" ? "rounded-full" : "rounded-[5px]";
  return (
    <button
      type="button"
      role={role}
      aria-checked={selected}
      disabled={disabled}
      onClick={onClick}
      className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 ${
        selected
          ? "border-brand-500/60 bg-brand-500/10"
          : "border-line hover:surface-hover-chip-soft"
      } ${disabled ? "cursor-default" : "cursor-pointer"} ${disabled && !selected ? "opacity-60" : ""}`}
    >
      <span
        aria-hidden
        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center border ${indicator} ${
          selected ? "border-brand-500 bg-brand-500 text-white" : "border-[var(--ink-faint)]"
        }`}
      >
        {selected && <Check size={11} strokeWidth={3} />}
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-[var(--ink)]">{label}</span>
        {description && (
          <span className="mt-0.5 block text-xs leading-snug text-[var(--ink-muted)]">{description}</span>
        )}
      </span>
    </button>
  );
}
