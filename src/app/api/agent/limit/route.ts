import { NextResponse } from "next/server";
import { AGENT_RUNTIME } from "@/lib/agents/registry";
import { assertRunAllowed } from "@/lib/billing/usage-tracking";
import {
  getTokenPoolForAgent,
  getTokenPoolsForUser,
  getUsageWindows,
  poolWarningLevel,
} from "@/lib/billing/token-pool";
import { planByTier, tierFromPlanId } from "@/lib/billing/plan-change";
import { getNextResetAt } from "@/lib/billing/free-limit";
import { checkFreeUsage } from "@/lib/billing/free-usage";
import { REFERRAL_MESSAGES_PER_REFERRAL } from "@/lib/billing/referral-bonus";
import { getClientIp } from "@/lib/request-ip";
import { getSessionUser } from "@/lib/supabase/server";
import { resolveIsAdmin } from "@/lib/admin-access";

/**
 * GET /api/agent/limit?agent=<slug>
 *
 * Due limiti distinti, e la UI li deve mostrare insieme:
 *
 *  1. il PIANO GRATUITO di chi non ha abbonamento (admin e beta bypassano):
 *     la prova e poi il piano Free per chi ha un account, la demo
 *     giornaliera per gli ospiti;
 *  2. il POOL DI TOKEN del piano, che vale per chi è abbonato: budget
 *     condiviso fra gli agenti del piano, misurato nel periodo di
 *     abbonamento.
 *
 * Risposte:
 *   - abbonato:   { unlimited: true, pool: {...}, exhausted: boolean }
 *     (`unlimited` = nessun limite di messaggi; il vincolo è il budget)
 *   - abbonato con budget finito: { unlimited: true, pool, exhausted: true, code }
 *   - non abbonato: { unlimited: false, used, remaining, limit, resetAt, trial, onFreePlan, code }
 *     (`trial` è null per gli ospiti; `resetAt` è null durante la prova)
 *   - admin/beta:  { unlimited: true, unenforced: true }
 *
 * Con un abbonamento c'è anche `windows`: i limiti di 5 ore e settimanale
 * mostrati accanto all'account nella sidebar della chat.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const agentId = searchParams.get("agent") ?? "";

  // L'agente è opzionale: senza agent si risponde con il pool principale
  // dell'utente (quello del piano più grande), così la chat mostra il budget
  // anche quando l'utente non ha ancora scelto un agente.
  if (agentId && !AGENT_RUNTIME[agentId]) {
    return NextResponse.json({ error: "unknown agent" }, { status: 400 });
  }

  const sessionUser = await getSessionUser();
  const userId = sessionUser?.id ?? "anonymous";
  const isAdmin = await resolveIsAdmin(sessionUser);

  let isBeta = false;
  if (process.env.ENABLE_WAITLIST_BETA_BYPASS === "true" && sessionUser) {
    const { createAdminClient } = await import("@/lib/supabase/admin");
    const admin = createAdminClient();
    if (admin) {
      const { data: profile } = await admin
        .from("profiles")
        .select("role")
        .eq("id", sessionUser.id)
        .maybeSingle();
      isBeta = profile?.role === "beta_tester" || profile?.role === "internal_qa";
    }
  }

  const usageWindows = await getUsageWindows(userId);
  const tier = tierFromPlanId(usageWindows?.planId);
  const windows = usageWindows && {
    planName: tier ? planByTier(tier).name : null,
    session: usageWindows.session,
    weekly: usageWindows.weekly,
  };

  if (isAdmin || isBeta) {
    return NextResponse.json(
      { unlimited: true, unenforced: true, windows },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  // Abbonato: il vincolo è il budget, non il numero di messaggi.
  // Pool dell'agente se ce n'è uno; altrimenti il pool principale.
  let pool = agentId ? await getTokenPoolForAgent(userId, agentId) : null;
  if (!pool) {
    const pools = await getTokenPoolsForUser(userId);
    pool =
      pools.slice().sort((a, b) => b.tokenLimit - a.tokenLimit)[0] ?? null;
  }
  if (pool) {
    const check = await assertRunAllowed(userId, agentId || pool.agents[0], "en", isAdmin);
    return NextResponse.json(
      {
        unlimited: true,
        // Budget del mese: una finestra di 5 ore piena non lo esaurisce.
        exhausted: !check.allowed && check.code !== "WINDOW_LIMIT_REACHED",
        windows,
        code: check.allowed ? null : check.code,
        pool: {
          planId: pool.planId,
          vertical: pool.vertical,
          agents: pool.agents,
          tokenLimit: pool.tokenLimit,
          used: pool.used,
          remaining: pool.remaining,
          ratio: pool.ratio,
          periodStart: pool.periodStart,
          periodEnd: pool.periodEnd,
          level: poolWarningLevel(pool.ratio),
        },
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  }

  // Non abbonato: prova, piano Free o demo giornaliera per gli ospiti. Si
  // passa da checkFreeUsage perché è lo STESSO calcolo che decide il 402
  // sulle run: numero mostrato e numero enforced non possono discostarsi.
  const ip = getClientIp(req);
  const usage = await checkFreeUsage(userId, { ip: ip ?? undefined, agentSlug: agentId });
  return NextResponse.json(
    {
      unlimited: false,
      used: usage.used,
      remaining: usage.remaining,
      limit: usage.limit,
      resetAt: usage.trial && !usage.onFreePlan ? null : getNextResetAt().toISOString(),
      trial: usage.trial,
      onFreePlan: usage.onFreePlan,
      code: usage.code,
      // Bonus e codice invito servono al banner paywall della chat: senza
      // inviti validi (o per gli ospiti) sono a zero/null e il banner non
      // mostra nulla di diverso da prima.
      bonus: {
        available: usage.bonus.available,
        earned: usage.bonus.earned,
        spent: usage.bonus.spent,
        referrals: usage.bonus.referrals,
        perReferral: REFERRAL_MESSAGES_PER_REFERRAL,
      },
      inviteCode: usage.bonus.code,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
