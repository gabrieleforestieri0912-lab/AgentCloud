import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { resolveIsAdmin } from "@/lib/admin-access";
import { getSiteUrl } from "@/lib/site-url";
import { webhookSecret } from "@/lib/telegram/link";
import { botUsername, setTelegramWebhook } from "@/lib/telegram/send";

/**
 * GET /api/telegram/setup — solo admin, una volta dopo aver impostato
 * TELEGRAM_BOT_TOKEN (o dopo averlo cambiato): dice a Telegram dove mandare
 * i messaggi del bot (/api/telegram/webhook) e con quale segreto firmarli.
 */
export async function GET() {
  const user = await getSessionUser();
  if (!(await resolveIsAdmin(user))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return NextResponse.json({ error: "telegram_not_configured" }, { status: 503 });
  const url = `${getSiteUrl()}/api/telegram/webhook`;
  const result = await setTelegramWebhook(url, webhookSecret(token));
  return NextResponse.json({ webhook: url, bot: await botUsername(), telegram: result });
}
