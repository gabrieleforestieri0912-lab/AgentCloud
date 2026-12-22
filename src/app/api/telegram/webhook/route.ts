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
import { LOCALES, type Locale } from "@/lib/i18n/constants";
import { getDictionary } from "@/lib/i18n/dictionaries";

/**
 * Webhook del bot Telegram (impostato da /api/telegram/setup). Gestisce solo
 * `/start <token>`: il token firmato dice a quale account collegare la chat.
 * Telegram firma ogni chiamata con l'header del segreto: senza, 401.
 *
 * Le risposte del bot stanno nel dizionario (`telegramBot`): la lingua è quella
 * salvata sull'account, altrimenti quella dell'app Telegram di chi scrive.
 */
/** Lingua dell'app Telegram ("it", "pt-BR"…) ridotta a una lingua della piattaforma; inglese se non c'è. */
function telegramLocale(code: string | undefined): Locale {
  const base = code?.toLowerCase().split("-")[0];
  return LOCALES.find((locale) => locale === base) ?? "en";
}

const reply = (locale: Locale) => getDictionary(locale).telegramBot;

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
  const lang = telegramLocale(update?.message?.from?.language_code);

  const start = /^\/start(?:\s+(\S+))?$/.exec(text);
  const userId = start?.[1] ? verifyLinkToken(start[1]) : null;
  if (!userId) {
    await sendTelegram(String(chatId), start?.[1] ? reply(lang).expired : reply(lang).help);
    return NextResponse.json({ ok: true });
  }

  const record = (await readChannelRecord<TelegramRecord>(userId, TELEGRAM_CHAT_KEY)) ?? {};
  const chat = String(chatId);
  await writeChannelRecord(userId, TELEGRAM_CHAT_KEY, { ...record, chatId: chat, sig: chatSignature(userId, chat) });
  await sendTelegram(chat, reply(LOCALES.find((locale) => locale === record.locale) ?? lang).linked);
  // Sempre 200: un errore farebbe ripetere a Telegram lo stesso messaggio.
  return NextResponse.json({ ok: true });
}
