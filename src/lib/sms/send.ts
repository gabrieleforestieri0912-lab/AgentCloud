/**
 * Invio SMS (Twilio, API REST) per le notifiche degli agenti.
 *
 * Come `whatsapp/send.ts`: senza TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN e
 * TWILIO_FROM_NUMBER l'invio viene saltato e registrato nell'audit, senza
 * errori. Server-only (usa segreti d'ambiente).
 */
import { logAudit } from "@/lib/audit";

/** shortcut: SMS "prossimamente" nelle impostazioni, mettere true quando si aprono agli utenti. */
const SMS_ENABLED = false;

export function smsConfigured(): boolean {
  return SMS_ENABLED && Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER);
}

export async function sendSms(to: string, text: string): Promise<{ ok: boolean; status?: number }> {
  if (!SMS_ENABLED) return { ok: false };
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!sid || !token || !from) {
    await logAudit("sms_send_skipped", { reason: "not_configured" });
    return { ok: false };
  }
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ To: to, From: from, Body: text.slice(0, 480) }),
    });
    // Niente numero né testo nell'audit: sono dati personali.
    await logAudit("sms_send", { ok: res.ok, status: res.status });
    return { ok: res.ok, status: res.status };
  } catch (e) {
    await logAudit("sms_send_error", { error: e instanceof Error ? e.message : String(e) });
    return { ok: false };
  }
}
