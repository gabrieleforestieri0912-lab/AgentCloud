"use client";

/**
 * Riquadro "Il tuo piano" nella pagina Abbonamenti: piano attuale, passaggio a
 * un altro piano e, nel Basic, cambio dei 3 agenti. Tutto sull'abbonamento
 * esistente (POST /api/billing/change-plan), mai con un secondo checkout.
 */
import { useState } from "react";
import { Sparkles } from "lucide-react";
import { PLANS } from "@/lib/plans";
import type { PlanTier } from "@/lib/billing/plan-change";
import { pricingCopy } from "@/lib/i18n/pricing";
import BasicAgentPicker from "./BasicAgentPicker";
import { useLanguage } from "./LanguageProvider";

const TIERS: PlanTier[] = ["starter", "growth", "scale"];

const COPY = {
  it: {
    title: "Il tuo piano",
    agents: (n: number) => (n === 1 ? "1 agente incluso" : `${n} agenti inclusi`),
    switchTo: (name: string) => `Passa a ${name}`,
    changeAgents: "Cambia i 3 agenti",
    upgradeNote: (name: string, price: string) =>
      `Passi a ${name} (${price}/mese). Oggi paghi solo la differenza per i giorni che restano del periodo in corso.`,
    downgradeNote: (name: string, price: string) =>
      `Passi a ${name} (${price}/mese). La differenza diventa credito sulla prossima fattura.`,
    confirm: "Conferma",
    cancel: "Annulla",
    error: "Il cambio non è andato a buon fine. Riprova o scrivi al supporto.",
  },
  en: {
    title: "Your plan",
    agents: (n: number) => (n === 1 ? "1 agent included" : `${n} agents included`),
    switchTo: (name: string) => `Switch to ${name}`,
    changeAgents: "Change your 3 agents",
    upgradeNote: (name: string, price: string) =>
      `You're moving to ${name} (${price}/month). Today you only pay the difference for the rest of the current period.`,
    downgradeNote: (name: string, price: string) =>
      `You're moving to ${name} (${price}/month). The difference becomes credit on your next invoice.`,
    confirm: "Confirm",
    cancel: "Cancel",
    error: "The change didn't go through. Try again or contact support.",
  },
};

export default function PlanControls({ tier, agents }: { tier: PlanTier; agents: string[] }) {
  const { locale } = useLanguage();
  const t = locale === "it" ? COPY.it : COPY.en;
  const pricing = pricingCopy(locale);
  const [pending, setPending] = useState<PlanTier | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  const plan = PLANS.find((p) => p.id === tier)!;
  const price = (value: number) => `€${value.toFixed(2)}`;
  const name = (id: PlanTier) => PLANS.find((p) => p.id === id)!.name;

  async function change(target: PlanTier, chosen?: string[]) {
    setBusy(true);
    setError(false);
    try {
      const res = await fetch("/api/billing/change-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan: target, agents: chosen?.join(",") }),
      });
      if (!res.ok) throw new Error("change failed");
      window.location.href = "/dashboard/subscriptions?billing=plan_changed";
    } catch {
      setError(true);
      setBusy(false);
    }
  }

  const pendingPlan = pending ? PLANS.find((p) => p.id === pending)! : null;
  const isUpgrade = pending ? TIERS.indexOf(pending) > TIERS.indexOf(tier) : false;

  return (
    <div className="mb-6 rounded-2xl border border-line-hair surface-raised p-6">
      <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--ink)]">
        <Sparkles size={18} className="text-brand-400" /> {t.title}: {plan.name}
      </h2>
      <p className="mt-1 text-sm text-[var(--ink-muted)]">
        {price(plan.priceMonthly)}
        {pricing.perMonth} · {t.agents(agents.length)}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {TIERS.filter((id) => id !== tier).map((id) => (
          <button
            key={id}
            type="button"
            disabled={busy}
            onClick={() => (id === "starter" ? setPickerOpen(true) : setPending(id))}
            className="rounded-full border border-line px-4 py-2 text-sm font-bold text-[var(--ink)] transition-colors hover:border-brand-400 disabled:opacity-60"
          >
            {t.switchTo(name(id))}
          </button>
        ))}
        {tier === "starter" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setPickerOpen(true)}
            className="rounded-full border border-line px-4 py-2 text-sm font-bold text-[var(--ink)] transition-colors hover:border-brand-400 disabled:opacity-60"
          >
            {t.changeAgents}
          </button>
        )}
      </div>

      {pendingPlan && (
        <div className="mt-4 rounded-xl border border-line surface-tint p-4 text-sm">
          <p className="leading-6 text-[var(--ink-quiet)]">
            {(isUpgrade ? t.upgradeNote : t.downgradeNote)(pendingPlan.name, price(pendingPlan.priceMonthly))}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => change(pendingPlan.id as PlanTier)}
              className="rounded-full bg-brand-500 px-4 py-2 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-60"
            >
              {t.confirm}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => setPending(null)}
              className="rounded-full px-4 py-2 text-sm font-bold text-[var(--ink-muted)] hover:text-[var(--ink)]"
            >
              {t.cancel}
            </button>
          </div>
        </div>
      )}

      {error && (
        <p role="alert" className="mt-3 text-sm text-amber-300">
          {t.error}
        </p>
      )}

      <BasicAgentPicker
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        initialSelection={tier === "starter" ? agents : undefined}
        busy={busy}
        onConfirm={(chosen) => change("starter", chosen)}
        copy={pricing.basicPicker}
      />
    </div>
  );
}
