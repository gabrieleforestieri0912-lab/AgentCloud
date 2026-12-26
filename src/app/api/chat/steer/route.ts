import { getSessionUser } from "@/lib/supabase/server";
import { RATE_LIMIT_WINDOWS, rateLimit } from "@/lib/rate-limit";
import { getLLMProvider } from "@/lib/llm";
import {
  isRelatedVerdict,
  isValidRunId,
  saveSteer,
  STEER_MAX_CHARS,
  STEER_SYSTEM_PROMPT,
  steerPrompt,
} from "@/lib/chat/steering";

/**
 * POST /api/chat/steer
 *
 * Un messaggio scritto mentre l'agente risponde: riguarda il lavoro in corso?
 * Se sì viene consegnato alla run, altrimenti resta nella coda del browser.
 *
 * Body: { runId, messageId, task, message }. Risposta: { merge }.
 * Serve un account; il browser non lo chiama per le chat Ghost, perché il testo
 * passa per qualche secondo dal database.
 */
export const maxDuration = 30;

export async function POST(req: Request) {
  const headers = { "Cache-Control": "no-store" };
  const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const task = typeof body.task === "string" ? body.task.trim().slice(0, STEER_MAX_CHARS) : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const messageId = typeof body.messageId === "string" ? body.messageId : "";
  if (!isValidRunId(body.runId) || !task || !message || !messageId || messageId.length > 64) {
    return Response.json({ error: "runId, messageId, task and message are required" }, { status: 400, headers });
  }

  const user = await getSessionUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401, headers });

  // Troppo lungo per essere un'aggiunta: aspetta il suo turno, intero.
  if (message.length > STEER_MAX_CHARS) return Response.json({ merge: false }, { headers });

  const check = await rateLimit("chat-steer", user.id, { limit: 20, windowMs: RATE_LIMIT_WINDOWS.MINUTE_MS });
  if (!check.allowed) return Response.json({ merge: false }, { headers });

  try {
    const verdict = await getLLMProvider().chat({
      model: process.env.XT_MODEL || process.env.AGENT_LLM_MODEL || "claude-sonnet-5",
      system: STEER_SYSTEM_PROMPT,
      messages: [{ role: "user", content: steerPrompt(task, message) }],
      tools: [],
      // Margine per i modelli che ragionano prima di rispondere.
      maxTokens: 400,
      queueUntil: 0,
    });
    if (isRelatedVerdict(verdict.text ?? "")) {
      const merge = await saveSteer({ runId: body.runId, userId: user.id, messageId, text: message });
      return Response.json({ merge }, { headers });
    }
  } catch {
    // Già nei log del provider: il messaggio resta in coda.
  }
  return Response.json({ merge: false }, { headers });
}
