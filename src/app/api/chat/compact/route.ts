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
import { fitTranscript } from "@/lib/chat/compaction";

/**
 * POST /api/chat/compact
 *
 * Riassume la parte vecchia di una conversazione della chat (compattazione
 * del contesto, vedi `components/chat/context-compaction.ts`). La
 * cronologia vive nel browser: il browser manda i messaggi da riassumere e
 * il riepilogo precedente, e salva il riepilogo come divisore.
 *
 * Body: { messages: {role, content}[], previousSummary?, ephemeral?, model? }
 * Risposta: { summary, usage: { input, output } }.
 *
 * Accesso come la chat: abbonato con pool disponibile, oppure piano
 * gratuito ancora attivo. Il riepilogo NON consuma un messaggio gratuito:
 * per chi non è abbonato l'uso non si registra (una run in `agent_runs`
 * conterebbe come messaggio della prova); per gli abbonati i token pesano
 * sul pool. In Ghost (`ephemeral`) niente log di audit e niente cache.
 */
export const maxDuration = 60;

const MAX_MESSAGES = 400;

type InMessage = { role: "user" | "assistant"; content: string };

function readMessages(value: unknown): InMessage[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_MESSAGES) return null;
  const out: InMessage[] = [];
  for (const raw of value) {
    const m = raw as { role?: unknown; content?: unknown };
    if (typeof m?.content !== "string") return null;
    out.push({ role: m.role === "assistant" ? "assistant" : "user", content: m.content });
  }
  return out;
}

export async function POST(req: Request) {
  const locale = await getLocale();
  const noStore = { "Cache-Control": "no-store" };
  let body: { messages?: unknown; previousSummary?: unknown; ephemeral?: unknown; model?: unknown };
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
  const userId = sessionUser?.id ?? "anonymous";
  const ip = getClientIp(req);

  const limited = await rateLimit("chat-compact", userId === "anonymous" ? ip : userId, {
    limit: 10,
    windowMs: RATE_LIMIT_WINDOWS.MINUTE_MS,
  });
  if (!limited.allowed) {
    return Response.json(
      { error: "rate limited", code: "rate_limit", retryAfter: limited.retryAfterSeconds },
      { status: 429, headers: noStore },
    );
  }

  const isSubscriber = userId !== "anonymous" && Boolean(await getPrimaryTokenPool(userId));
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
  }

  const model =
    (typeof body.model === "string" && body.model.trim()) ||
    process.env.XT_MODEL ||
    process.env.AGENT_LLM_MODEL ||
    "claude-sonnet-5";
  // Metà della finestra per la trascrizione: il resto va a istruzioni e risposta.
  const maxChars = Math.floor(contextWindowFor(model) * 4 * 0.5);
  const transcript = fitTranscript(previousSummary, messages, maxChars);
  const summarizer = createLlmConversationSummarizer({
    model,
    maxTokens: 1500,
    maxTranscriptChars: maxChars,
    maxWords: 600,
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
