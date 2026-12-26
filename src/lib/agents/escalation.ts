/**
 * Passaggio di un cliente a una persona: avviso al titolare in app (e su
 * Telegram/SMS se li ha accesi) più un'email. Tutto a chi possiede l'account,
 * mai al cliente.
 */

import { readAgentSettings } from "@/lib/agents/agent-settings-store";
import { fetchUserEmail, siteOrigin } from "@/lib/agents/background/approval-email";
import { createAgentNotification } from "@/lib/agents/notifications";
import { rateLimit, RATE_LIMIT_WINDOWS } from "@/lib/rate-limit";
import { getResend } from "@/lib/resend";
import type { Urgency } from "@/lib/agents/urgency";

export async function escalateToOwner(input: {
  userId: string;
  agentSlug: string;
  customer: string;
  summary: string;
  urgency: Urgency;
}): Promise<boolean> {
  const notified = await createAgentNotification({
    userId: input.userId,
    agentSlug: input.agentSlug,
    kind: "ticket_escalated",
    params: { customer: input.customer, summary: input.summary, urgency: input.urgency },
  });
  try {
    const settings = await readAgentSettings(input.userId, input.agentSlug);
    if (settings.notifyApprovals && process.env.RESEND_API_KEY) {
      const [to, allowed] = await Promise.all([
        fetchUserEmail(input.userId),
        // Una raffica di email dei clienti non deve diventare una raffica al titolare.
        rateLimit("escalation_email", input.userId, { limit: 10, windowMs: RATE_LIMIT_WINDOWS.HOUR_MS }),
      ]);
      if (to && allowed.allowed) {
        await getResend().emails.send({
          from: process.env.QUOTE_FROM_EMAIL || "notifiche@agentcloud.agency",
          to,
          subject: `AgentCloud: ${input.customer}`,
          text: `${input.summary}\n\n${siteOrigin()}/dashboard`,
        });
      }
    }
  } catch (error) {
    console.error("escalation: email non inviata", String(error));
  }
  return notified;
}
