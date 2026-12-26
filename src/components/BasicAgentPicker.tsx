"use client";

/**
 * Scelta dei 3 agenti del piano Basic, prima del checkout.
 *
 * La pagina prezzi promette "3 agenti a scelta": qui l'acquirente li sceglie,
 * poi si va al pagamento con la scelta nell'URL (`agents=a,b,c`). La route di
 * checkout e il webhook la validano con le stesse regole (`basic-agents.ts`).
 */
import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Check, X } from "@/components/icons";
import { AGENTS, localizeAgent } from "@/lib/agents";
import { BASIC_AGENT_CHOICES, BASIC_AGENT_LIMIT, DEFAULT_BASIC_AGENTS } from "@/lib/billing/basic-agents";
import type { PricingCopy } from "@/lib/i18n/pricing";
import { useLanguage } from "./LanguageProvider";

export default function BasicAgentPicker({
  open,
  onClose,
  checkoutHref,
  onConfirm,
  initialSelection = DEFAULT_BASIC_AGENTS,
  busy = false,
  copy,
}: {
  open: boolean;
  onClose: () => void;
  /** Link di checkout del Basic (mensile o annuale), senza la scelta. */
  checkoutHref?: string;
  /** In alternativa al checkout: conferma la scelta (cambio agenti o piano). */
  onConfirm?: (agents: string[]) => void;
  initialSelection?: string[];
  busy?: boolean;
  copy: PricingCopy["basicPicker"];
}) {
  const { locale } = useLanguage();
  const [selected, setSelected] = useState<string[]>(initialSelection);

  const agents = useMemo(
    () =>
      BASIC_AGENT_CHOICES.map((slug) => AGENTS.find((a) => a.slug === slug))
        .filter((a): a is (typeof AGENTS)[number] => Boolean(a) && !a?.comingSoon)
        .map((a) => localizeAgent(a, locale)),
    [locale],
  );

  if (!open) return null;

  const full = selected.length >= BASIC_AGENT_LIMIT;
  const toggle = (slug: string) =>
    setSelected((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : full ? prev : [...prev, slug],
    );
  const ready = selected.length === BASIC_AGENT_LIMIT;
  const href = `${checkoutHref}&agents=${encodeURIComponent(selected.join(","))}`;

  // Portale sul body: la sezione prezzi della landing crea un proprio
  // contesto di impilamento e la barra del sito finirebbe sopra la finestra.
  return createPortal(
    <div className="fixed inset-0 z-modal flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="basic-picker-title">
      <div className="absolute inset-0 overlay-mid backdrop-blur-sm" onClick={onClose} />
      <div className="relative flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-line surface-raised shadow-2xl">
        <div className="border-b border-line p-6 pb-4">
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.cancel}
            className="touch-target absolute end-3 top-3 flex h-8 w-8 items-center justify-center rounded-full surface-tint text-[var(--ink-muted)] hover:surface-tint-soft-hover hover:text-[var(--ink)]"
          >
            <X size={14} />
          </button>
          <h3 id="basic-picker-title" className="pe-8 text-lg font-bold text-[var(--ink)]">
            {copy.title}
          </h3>
          <p className="mt-1 text-sm leading-6 text-[var(--ink-muted)]">{copy.subtitle}</p>
          <p className="mt-2 text-xs font-semibold tabular-nums text-brand-600" aria-live="polite">
            {copy.selected.replace("{n}", String(selected.length)).replace("{max}", String(BASIC_AGENT_LIMIT))}
          </p>
        </div>

        <ul className="flex-1 space-y-2 overflow-y-auto overscroll-contain p-4">
          {agents.map((agent) => {
            const isOn = selected.includes(agent.slug);
            const disabled = !isOn && full;
            return (
              <li key={agent.slug}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={isOn}
                  disabled={disabled}
                  onClick={() => toggle(agent.slug)}
                  className={`flex w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-start transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400 ${
                    isOn
                      ? "border-brand-400 bg-brand-500/10"
                      : "border-line hover:surface-tint-soft-hover"
                  } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                >
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      isOn ? "border-brand-500 bg-brand-500 text-white" : "border-line-strong"
                    }`}
                  >
                    {isOn && <Check size={13} strokeWidth={3} />}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[var(--ink)]">{agent.name}</span>
                    <span className="mt-0.5 line-clamp-2 block text-xs leading-5 text-[var(--ink-muted)]">
                      {agent.description}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center justify-end gap-3 border-t border-line p-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full px-4 py-2.5 text-sm font-bold text-[var(--ink-muted)] hover:text-[var(--ink)]"
          >
            {copy.cancel}
          </button>
          {ready && onConfirm ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => onConfirm(selected)}
              className="o3d-button inline-flex items-center justify-center rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-60"
            >
              {copy.continue}
            </button>
          ) : ready ? (
            <a
              href={href}
              className="o3d-button inline-flex items-center justify-center rounded-full bg-brand-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-600"
            >
              {copy.continue}
            </a>
          ) : (
            <span
              aria-disabled="true"
              className="inline-flex cursor-not-allowed items-center justify-center rounded-full bg-brand-500/40 px-5 py-2.5 text-sm font-bold text-white"
            >
              {copy.continue}
            </span>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
