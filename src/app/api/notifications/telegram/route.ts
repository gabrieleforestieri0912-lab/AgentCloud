import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { readChannelRecord, writeChannelRecord } from "@/lib/channel-store";
import { TELEGRAM_CHAT_KEY, linkToken, verifiedChat, type TelegramRecord } from "@/lib/telegram/link";
import { botUsername, telegramConfigured } from "@/lib/telegram/send";
import { isLocale } from "@/lib/i18n/constants";

/**
 * Chat Telegram per gli avvisi degli agenti (una per account; ogni agente
 * sceglie se usarla nelle sue impostazioni).
 *
 * GET              → { configured, linked }
 * POST { locale }  → { url }: link al bot; premendo Avvia la chat si collega
 *                    (vedi /api/telegram/webhook)
 * DELETE           → scollega
 */
export async function GET() {
  const user = await getSessionUser();
  if (!user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const record = await readChannelRecord<TelegramRecord>(user.id, TELEGRAM_CHAT_KEY);
  return NextResponse.json(
    { configured: telegramConfigured(), linked: Boolean(verifiedChat(user.id, record)) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const bot = telegramConfigured() ? await botUsername() : null;
  if (!bot) return NextResponse.json({ error: "telegram_not_configured" }, { status: 503 });
  const body = (await req.json().catch(() => null)) as { locale?: unknown } | null;
  const locale = isLocale(body?.locale) ? body.locale : "en";
  const record = (await readChannelRecord<TelegramRecord>(user.id, TELEGRAM_CHAT_KEY)) ?? {};
  await writeChannelRecord(user.id, TELEGRAM_CHAT_KEY, { ...record, locale });
  return NextResponse.json({ url: `https://t.me/${bot}?start=${linkToken(user.id)}` });
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const ok = await writeChannelRecord(user.id, TELEGRAM_CHAT_KEY, null);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "db_unavailable" }, { status: 503 });
}
