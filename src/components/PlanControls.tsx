"use client";

/**
 * Riquadro "Il tuo piano" nella pagina Abbonamenti: piano attuale, passaggio a
 * un altro piano e, nel Basic, cambio dei 3 agenti. Tutto sull'abbonamento
 * esistente (POST /api/billing/change-plan), mai con un secondo checkout.
 */
import { useState } from "react";
import { Sparkles } from "@/components/icons";
import { PLANS } from "@/lib/plans";
import type { PlanTier } from "@/lib/billing/plan-change";
import { t as fill } from "@/lib/i18n/interpolate";
import { pricingCopy } from "@/lib/i18n/pricing";
import BasicAgentPicker from "./BasicAgentPicker";
import { useLanguage } from "./LanguageProvider";

const TIERS: PlanTier[] = ["starter", "growth", "scale"];

export default function PlanControls({ tier, agents }: { tier: PlanTier; agents: string[] }) {
  const { locale, dict } = useLanguage();
  const t = dict.planControls;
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
        {pricing.perMonth} · {agents.length === 1 ? t.agentsOne : fill(t.agentsOther, { n: agents.length })}
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {TIERS.filter((id) => id !== tier).map((id) => (
          <button
            key={id}
            type="button"
            disabled={busy}
            onClick={() => (id === "starter" ? setPickerOpen(true) : setPending(id))}
            className="o3d-button o3d-button--white inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-bold disabled:opacity-60"
          >
            {fill(t.switchTo, { name: name(id) })}
          </button>
        ))}
        {tier === "starter" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setPickerOpen(true)}
            className="o3d-button o3d-button--white inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-bold disabled:opacity-60"
          >
            {t.changeAgents}
          </button>
        )}
      </div>

      {pendingPlan && (
        <div className="mt-4 rounded-xl border border-line surface-tint p-4 text-sm">
          <p className="leading-6 text-[var(--ink-quiet)]">
            {fill(isUpgrade ? t.upgradeNote : t.downgradeNote, {
              name: pendingPlan.name,
              price: price(pendingPlan.priceMonthly),
            })}
          </p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() => change(pendingPlan.id as PlanTier)}
              className="o3d-button inline-flex items-center justify-center rounded-full bg-brand-500 px-4 py-2 text-sm font-bold text-white hover:bg-brand-600 disabled:opacity-60"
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
