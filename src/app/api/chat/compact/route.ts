import { getSessionUser } from "@/lib/supabase/server";
import { getLocale } from "@/lib/i18n/locale";
import { apiErrorMessageForLocale } from "@/lib/i18n/api-errors";
import { getClientIp } from "@/lib/request-ip";
import { RATE_LIMIT_WINDOWS, rateLimit } from "@/lib/rate-limit";
import { logAudit } from "@/lib/audit";
import { checkFreeUsage, freeUsageDeniedBody } from "@/lib/billing/free-usage";
import { readGuestUsed } from "@/lib/billing/guest-counter";
import { assertPrimaryPoolAllowed, recordUsage } from "@/lib/billing/usage-tracking";
import { GENERIC_AGENT_SLUG, getPrimaryTokenPool } from "@/lib/billing/token-pool";
import { contextWindowFor } from "@/lib/llm/context-window";
import { estimateTokens } from "@/lib/memory/similarity";
import { createLlmConversationSummarizer } from "@/lib/memory/summarizer";
import { capCompactMessages, fitTranscript, transcriptBudget } from "@/lib/chat/compaction";

/**
 * POST /api/chat/compact
 *
 * Riassume la parte vecchia di una conversazione della chat (compattazione
 * del contesto, vedi `components/chat/context-compaction.ts`). La
 * cronologia vive nel browser: il browser manda i messaggi da riassumere e
 * il riepilogo precedente, e salva il riepilogo come divisore.
 *
 * Body: { messages: {role, content}[], previousSummary?, ephemeral? }
 * Il modello è sempre quello predefinito: il client non lo sceglie.
 * Risposta: { summary, usage: { input, output } }.
 *
 * Serve un account (gli ospiti hanno pochi messaggi: non arrivano al
 * limite). Accesso come la chat: abbonato con pool disponibile, oppure
 * piano gratuito ancora attivo, con un tetto giornaliero. Il riepilogo NON consuma un messaggio gratuito:
 * per chi non è abbonato l'uso non si registra (una run in `agent_runs`
 * conterebbe come messaggio della prova); per gli abbonati i token pesano
 * sul pool. In Ghost (`ephemeral`) niente log di audit e niente cache.
 */
export const maxDuration = 60;

type InMessage = { role: "user" | "assistant"; content: string };

function readMessages(value: unknown): InMessage[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const out: InMessage[] = [];
  for (const raw of value) {
    const m = raw as { role?: unknown; content?: unknown };
    if (typeof m?.content !== "string") return null;
    out.push({ role: m.role === "assistant" ? "assistant" : "user", content: m.content });
  }
  // Una chat lunghissima resta compattabile: si tengono i messaggi più recenti.
  return capCompactMessages(out);
}

export async function POST(req: Request) {
  const locale = await getLocale();
  const noStore = { "Cache-Control": "no-store" };
  let body: { messages?: unknown; previousSummary?: unknown; ephemeral?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: apiErrorMessageForLocale(locale, "invalidJson") }, { status: 400, headers: noStore });
  }
  const messages = readMessages(body.messages);
  if (!messages) {
    return Response.json({ error: "messages must be a non-empty array of text messages" }, { status: 400, headers: noStore });
  }
  const isEphemeral = body.ephemeral === true;
  const previousSummary = typeof body.previousSummary === "string" ? body.previousSummary.slice(0, 12_000) : null;

  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });
  }
  const userId = sessionUser.id;
  const ip = getClientIp(req);

  const limited = await rateLimit("chat-compact", userId, {
    limit: 10,
    windowMs: RATE_LIMIT_WINDOWS.MINUTE_MS,
  });
  if (!limited.allowed) {
    return Response.json(
      { error: "rate limited", code: "rate_limit", retryAfter: limited.retryAfterSeconds },
      { status: 429, headers: noStore },
    );
  }

  const isSubscriber = Boolean(await getPrimaryTokenPool(userId));
  if (isSubscriber) {
    const check = await assertPrimaryPoolAllowed(userId, locale);
    if (!check.allowed) {
      return Response.json({ error: check.message, code: check.code }, { status: check.status, headers: noStore });
    }
  } else {
    // Solo controllo, nessun consumo: il riepilogo non è un messaggio.
    const free = await checkFreeUsage(userId, { ip: ip ?? undefined, guestUsed: readGuestUsed(req) });
    if (!free.allowed) {
      return Response.json(freeUsageDeniedBody(free, locale), { status: 402, headers: noStore });
    }
    // Senza abbonamento l'uso non si registra: un tetto giornaliero lo limita.
    const daily = await rateLimit("chat-compact-day", userId, { limit: 30, windowMs: 24 * RATE_LIMIT_WINDOWS.HOUR_MS });
    if (!daily.allowed) {
      return Response.json(
        { error: "rate limited", code: "rate_limit", retryAfter: daily.retryAfterSeconds },
        { status: 429, headers: noStore },
      );
    }
  }

  const model =
    process.env.XT_MODEL ||
    process.env.AGENT_LLM_MODEL ||
    "claude-sonnet-5";
  // Metà della finestra (con un tetto fisso): il resto va a istruzioni e risposta.
  const maxChars = transcriptBudget(contextWindowFor(model));
  const transcript = fitTranscript(previousSummary, messages, maxChars);
  const summarizer = createLlmConversationSummarizer({
    model,
    maxTokens: 1500,
    maxTranscriptChars: maxChars,
    maxWords: 600,
    // Il riepilogo deve stare nei 60 secondi della funzione.
    queueUntil: Date.now() + 20_000,
  });
  const summary = await summarizer.summarize(transcript, { maxChars: 6000 });
  if (!summary) {
    return Response.json({ error: apiErrorMessageForLocale(locale, "aiStreamError") }, { status: 502, headers: noStore });
  }

  const usage = {
    input: transcript.reduce((n, m) => n + estimateTokens(m.content), 0),
    output: estimateTokens(summary),
  };
  if (isSubscriber) {
    await recordUsage({
      user_id: userId,
      agent_slug: GENERIC_AGENT_SLUG,
      tokens_input: usage.input,
      tokens_output: usage.output,
      ephemeral: isEphemeral,
    });
  }
  if (!isEphemeral) {
    logAudit("chat_compact", {
      userId,
      messagesIn: messages.length,
      summaryChars: summary.length,
    });
  }

  return Response.json({ summary, usage }, { headers: noStore });
}
