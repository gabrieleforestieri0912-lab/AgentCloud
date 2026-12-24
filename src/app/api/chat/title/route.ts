import { getSessionUser } from "@/lib/supabase/server";
import { RATE_LIMIT_WINDOWS, rateLimit } from "@/lib/rate-limit";
import { getLLMProvider } from "@/lib/llm";
import { cleanTitle, TITLE_SYSTEM_PROMPT } from "@/lib/chat/title";

/**
 * POST /api/chat/title
 *
 * Titolo di una conversazione dal suo primo messaggio. La cronologia vive nel
 * browser: qui non si salva nulla. Il browser non lo chiama per le chat Ghost.
 *
 * Body: { message }. Risposta: { title }.
 * Serve un account. Non consuma crediti né messaggi della prova: la chiamata è
 * minuscola e la limita un tetto per minuto e per giorno.
 */
export const maxDuration = 30;

export async function POST(req: Request) {
  const noStore = { "Cache-Control": "no-store" };
  const body = (await req.json().catch(() => null)) as { message?: unknown } | null;
  const message = typeof body?.message === "string" ? body.message.trim().slice(0, 2000) : "";
  if (!message) return Response.json({ error: "message is required" }, { status: 400, headers: noStore });

  const user = await getSessionUser();
  if (!user) return Response.json({ error: "unauthorized" }, { status: 401, headers: noStore });

  for (const [bucket, limit, windowMs] of [
    ["chat-title", 20, RATE_LIMIT_WINDOWS.MINUTE_MS],
    ["chat-title-day", 200, 24 * RATE_LIMIT_WINDOWS.HOUR_MS],
  ] as const) {
    const check = await rateLimit(bucket, user.id, { limit, windowMs });
    if (!check.allowed) {
      return Response.json({ error: "rate limited", code: "rate_limit" }, { status: 429, headers: noStore });
    }
  }

  try {
    const response = await getLLMProvider().chat({
      model: process.env.XT_MODEL || process.env.AGENT_LLM_MODEL || "claude-sonnet-5",
      system: TITLE_SYSTEM_PROMPT,
      messages: [{ role: "user", content: `First message:\n\n${message}` }],
      tools: [],
      // Margine per i modelli che ragionano prima di rispondere.
      maxTokens: 400,
      // Facoltativo: la chat ha già un titolo provvisorio, niente coda.
      queueUntil: 0,
    });
    const title = cleanTitle(response.text ?? "");
    if (title) return Response.json({ title }, { headers: noStore });
  } catch {
    // Già nei log del provider: la chat tiene il titolo provvisorio.
  }
  return Response.json({ error: "title unavailable" }, { status: 502, headers: noStore });
}
