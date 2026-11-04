// Helper lato server per registrare un evento di consumo (Fase 4).
// Scrittura via service role; fail-silent come referral-bonus.

import { createAdminClient } from "@/lib/supabase/admin";
import { creditsFor, type CreditAction } from "@/lib/credits";

export async function recordUsageEvent(params: {
  userId: string;
  agentSlug?: string;
  action: CreditAction;
  tokensIn?: number;
  tokensOut?: number;
}): Promise<void> {
  const db = createAdminClient();
  if (!db) return;
  try {
    await db.from("usage_events").insert({
      user_id: params.userId,
      agent_slug: params.agentSlug ?? null,
      action: params.action,
      credits: creditsFor(params.action),
      tokens_in: params.tokensIn ?? null,
      tokens_out: params.tokensOut ?? null,
    });
  } catch {
    // fail-silent
  }
}