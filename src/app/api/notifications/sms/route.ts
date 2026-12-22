import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { rateLimit, RATE_LIMIT_WINDOWS } from "@/lib/rate-limit";
import {
  SMS_CODE_TTL_MS,
  SMS_PHONE_KEY,
  type SmsPhoneRecord,
  codeHash,
  codeMatches,
  generateCode,
  normalizePhone,
  phoneSignature,
  verifiedPhone,
} from "@/lib/sms/phone";
import { sendSms, smsConfigured } from "@/lib/sms/send";
import { readChannelRecord, writeChannelRecord } from "@/lib/channel-store";

/**
 * Numero di telefono per gli SMS degli agenti (uno per account, valido per
 * tutti gli agenti; ogni agente sceglie se usarlo nelle sue impostazioni).
 *
 * GET              → { configured, phone (verificato o null), pending }
 * POST { phone, locale } → manda un codice di 6 cifre al numero
 * PUT  { code }    → conferma il numero
 * DELETE           → toglie il numero
 */

const CODE_TEXT: Record<string, string> = {
  it: "AgentCloud: il tuo codice è {code}. Scade tra 10 minuti.",
  en: "AgentCloud: your code is {code}. It expires in 10 minutes.",
  es: "AgentCloud: tu código es {code}. Caduca en 10 minutos.",
  de: "AgentCloud: dein Code ist {code}. Er läuft in 10 Minuten ab.",
  fr: "AgentCloud : ton code est {code}. Il expire dans 10 minutes.",
  zh: "AgentCloud：你的验证码是 {code}，10 分钟内有效。",
  ja: "AgentCloud: 認証コードは {code} です。有効期限は10分です。",
  ru: "AgentCloud: ваш код — {code}. Действует 10 минут.",
  fi: "AgentCloud: koodisi on {code}. Se vanhenee 10 minuutissa.",
  ro: "AgentCloud: codul tău este {code}. Expiră în 10 minute.",
  hu: "AgentCloud: a kódod {code}. 10 perc múlva lejár.",
  ar: "AgentCloud: رمزك هو {code}. تنتهي صلاحيته خلال 10 دقائق.",
  sk: "AgentCloud: tvoj kód je {code}. Platí 10 minút.",
  pl: "AgentCloud: Twój kod to {code}. Wygaśnie za 10 minut.",
  el: "AgentCloud: ο κωδικός σου είναι {code}. Λήγει σε 10 λεπτά.",
};

async function body(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const json = (await req.json()) as unknown;
    return json && typeof json === "object" ? (json as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const user = await getSessionUser();
  if (!user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const record = await readChannelRecord<SmsPhoneRecord>(user.id, SMS_PHONE_KEY);
  return NextResponse.json(
    {
      configured: smsConfigured(),
      phone: verifiedPhone(user.id, record),
      pending: record?.pending && record.pending.exp > Date.now() ? record.pending.phone : null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!smsConfigured()) return NextResponse.json({ error: "sms_not_configured" }, { status: 503 });
  const b = await body(req);
  const phone = normalizePhone(String(b?.phone ?? ""));
  if (!phone) return NextResponse.json({ error: "invalid_phone" }, { status: 400 });
  // Ogni codice è un SMS pagato e arriva a un numero scelto dall'utente: pochi per ora.
  const limit = await rateLimit("sms_code_send", user.id, { limit: 5, windowMs: RATE_LIMIT_WINDOWS.HOUR_MS });
  if (!limit.allowed) {
    return NextResponse.json({ error: "rate_limited", retryAfter: limit.retryAfterSeconds }, { status: 429 });
  }
  const locale = typeof b?.locale === "string" && b.locale in CODE_TEXT ? b.locale : "en";
  const code = generateCode();
  const record = (await readChannelRecord<SmsPhoneRecord>(user.id, SMS_PHONE_KEY)) ?? {};
  const saved = await writeChannelRecord(user.id, SMS_PHONE_KEY, {
    ...record,
    locale,
    pending: { phone, hash: codeHash(user.id, phone, code), exp: Date.now() + SMS_CODE_TTL_MS },
  });
  if (!saved) return NextResponse.json({ error: "db_unavailable" }, { status: 503 });
  const sent = await sendSms(phone, CODE_TEXT[locale].replace("{code}", code));
  if (!sent.ok) return NextResponse.json({ error: "send_failed" }, { status: 502 });
  return NextResponse.json({ ok: true, pending: phone });
}

export async function PUT(req: Request) {
  const user = await getSessionUser();
  if (!user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const limit = await rateLimit("sms_code_verify", user.id, { limit: 10, windowMs: RATE_LIMIT_WINDOWS.HOUR_MS });
  if (!limit.allowed) {
    return NextResponse.json({ error: "rate_limited", retryAfter: limit.retryAfterSeconds }, { status: 429 });
  }
  const b = await body(req);
  const code = String(b?.code ?? "").replace(/\s/g, "");
  const record = await readChannelRecord<SmsPhoneRecord>(user.id, SMS_PHONE_KEY);
  if (!record?.pending || !codeMatches(user.id, record, code)) {
    return NextResponse.json({ error: "invalid_code" }, { status: 400 });
  }
  const phone = record.pending.phone;
  const saved = await writeChannelRecord(user.id, SMS_PHONE_KEY, { phone, sig: phoneSignature(user.id, phone), locale: record.locale });
  if (!saved) return NextResponse.json({ error: "db_unavailable" }, { status: 503 });
  return NextResponse.json({ ok: true, phone });
}

export async function DELETE() {
  const user = await getSessionUser();
  if (!user?.id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const ok = await writeChannelRecord(user.id, SMS_PHONE_KEY, null);
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "db_unavailable" }, { status: 503 });
}
