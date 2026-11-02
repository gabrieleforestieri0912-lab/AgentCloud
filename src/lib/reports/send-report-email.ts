/**
 * Send Daily Business Report email via Resend.
 * Called by business-manager agent when running on a schedule.
 */

import { createAdminClient } from "@/lib/supabase/admin";
import { getResend } from "@/lib/resend";

export type ReportEmailParams = {
  userId: string;
  reportType: "daily" | "weekly";
  periodStart: string;
  periodEnd: string;
  reportContent: string;
  storeName?: string;
};

export async function sendReportEmail(params: ReportEmailParams): Promise<{ ok: boolean; error?: string }> {
  if (!process.env.RESEND_API_KEY) {
    return { ok: false, error: "resend_not_configured" };
  }

  const client = createAdminClient();
  if (!client) {
    return { ok: false, error: "db_unavailable" };
  }

  try {
    const { data } = await client
      .from("profiles")
      .select("email, full_name")
      .eq("id", params.userId)
      .maybeSingle();

    const email = data?.email;
    if (!email) {
      return { ok: false, error: "user_email_not_found" };
    }

    const firstName = data?.full_name?.split(" ")[0] || "";
    const greeting = firstName ? `Ciao ${firstName},` : "Ciao,";

    const from = process.env.QUOTE_FROM_EMAIL || "report@agentcloud.agency";
    const subject = params.reportType === "daily"
      ? `Report giornaliero e-commerce${params.storeName ? ` - ${params.storeName}` : ""}`
      : `Report settimanale e-commerce${params.storeName ? ` - ${params.storeName}` : ""}`;

    const text = `${greeting}

Ecco il tuo ${params.reportType === "daily" ? "report giornaliero" : "report settimanale"} per il periodo ${params.periodStart} - ${params.periodEnd}.

${params.reportContent}

---
Questo report è stato generato automaticamente dal tuo agente Business Manager.
Puoi visualizzare lo storico dei report nella dashboard di AgentCloud.`;

    await getResend().emails.send({
      from,
      to: email,
      subject,
      text,
    });

    return { ok: true };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}
