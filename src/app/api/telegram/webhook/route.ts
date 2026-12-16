import { NextResponse } from "next/server";
import { readChannelRecord, writeChannelRecord } from "@/lib/channel-store";
import {
  TELEGRAM_CHAT_KEY,
  chatSignature,
  verifyLinkToken,
  webhookSecretMatches,
  type TelegramRecord,
} from "@/lib/telegram/link";
import { sendTelegram } from "@/lib/telegram/send";

/**
 * Webhook del bot Telegram (impostato da /api/telegram/setup). Gestisce solo
 * `/start <token>`: il token firmato dice a quale account collegare la chat.
 * Telegram firma ogni chiamata con l'header del segreto: senza, 401.
 */
const REPLY = {
  linked: {
    it: "✅ Telegram collegato ad AgentCloud. Qui riceverai gli avvisi degli agenti per cui lo attivi.",
    en: "✅ Telegram is connected to AgentCloud. You'll get alerts here from the agents you turn it on for.",
  },
  expired: {
    it: "Il link è scaduto o non è valido. Torna su AgentCloud e premi di nuovo «Collega Telegram».",
    en: "This link has expired or isn't valid. Go back to AgentCloud and press “Connect Telegram” again.",
  },
  help: {
    it: "Per ricevere gli avvisi: su AgentCloud apri le impostazioni di un agente e premi «Collega Telegram».",
    en: "To get alerts: on AgentCloud, open an agent's settings and press “Connect Telegram”.",
  },
};

type Update = { message?: { text?: string; chat?: { id?: number }; from?: { language_code?: string } } };

export async function POST(req: Request) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !webhookSecretMatches(token, req.headers.get("x-telegram-bot-api-secret-token"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const update = (await req.json().catch(() => null)) as Update | null;
  const chatId = update?.message?.chat?.id;
  const text = update?.message?.text?.trim() ?? "";
  if (!chatId) return NextResponse.json({ ok: true });
  const lang = update?.message?.from?.language_code?.startsWith("it") ? "it" : "en";

  const start = /^\/start(?:\s+(\S+))?$/.exec(text);
  const userId = start?.[1] ? verifyLinkToken(start[1]) : null;
  if (!userId) {
    await sendTelegram(String(chatId), start?.[1] ? REPLY.expired[lang] : REPLY.help[lang]);
    return NextResponse.json({ ok: true });
  }

  const record = (await readChannelRecord<TelegramRecord>(userId, TELEGRAM_CHAT_KEY)) ?? {};
  const chat = String(chatId);
  await writeChannelRecord(userId, TELEGRAM_CHAT_KEY, { ...record, chatId: chat, sig: chatSignature(userId, chat) });
  await sendTelegram(chat, REPLY.linked[record.locale === "it" ? "it" : lang]);
  // Sempre 200: un errore farebbe ripetere a Telegram lo stesso messaggio.
  return NextResponse.json({ ok: true });
}
