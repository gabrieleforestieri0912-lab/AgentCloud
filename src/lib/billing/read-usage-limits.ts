/**
 * Limiti e consumi dell'utente per la dashboard e la pagina dei consumi:
 * stesse funzioni che bloccano le run, quindi stessi numeri.
 */

import type { User } from "@supabase/supabase-js";
import { resolveIsAdmin } from "@/lib/admin-access";
import type { UsageLimits } from "@/lib/billing/describe-limits";
import { getNextResetAt } from "@/lib/billing/free-limit";
import { checkFreeUsage } from "@/lib/billing/free-usage";
import { planByTier, tierFromPlanId } from "@/lib/billing/plan-change";
import { getTokenPoolsForUser, getUsageWindows } from "@/lib/billing/token-pool";
import type { UsageWindow } from "@/lib/billing/usage-windows";

export async function readUsageLimits(user: User) {
  const [pools, windows, isAdmin] = await Promise.all([
    getTokenPoolsForUser(user.id),
    getUsageWindows(user.id),
    resolveIsAdmin(user),
  ]);
  const free = windows || isAdmin ? null : await checkFreeUsage(user.id);
  const tier = tierFromPlanId(windows?.planId);
  const used = pools.reduce((sum, p) => sum + p.used, 0);
  const limit = pools.reduce((sum, p) => sum + p.tokenLimit, 0);
  const resetAt = pools.map((p) => p.periodEnd).filter(Boolean).sort()[0] ?? null;

  const limits: UsageLimits = {
    windows: windows && { ...windows, planName: tier ? planByTier(tier).name : null },
    trial: free?.trial
      ? {
          used: free.used,
          limit: free.limit,
          endsAt: free.trial.endsAt,
          freeResetAt: free.onFreePlan ? getNextResetAt().toISOString() : null,
        }
      : null,
    unenforced: isAdmin,
  };
  const month: UsageWindow | null =
    pools.length > 0 ? { used, limit, ratio: limit > 0 ? used / limit : 0, resetAt } : null;
  return { limits, month, pools, tier, free };
}
