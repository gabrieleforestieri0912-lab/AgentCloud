import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { rateLimit, RATE_LIMIT_WINDOWS } from "@/lib/rate-limit";
import { cleanEnvValue, getApiKey, getBaseUrl } from "@/lib/llm/openai";

/**
 * POST /api/transcribe — dettatura: audio registrato nel browser → testo.
 *
 * Serve dove il riconoscimento vocale del browser non c'è o non funziona:
 * app desktop (Electron non ha il servizio vocale di Google), Firefox, e
 * Chrome quando il servizio risponde "network". Usa l'endpoint
 * OpenAI-compatibile `/audio/transcriptions` del gateway già configurato
 * per la chat (xKiro); `TRANSCRIBE_MODEL` / `TRANSCRIBE_API_KEY` /
 * `TRANSCRIBE_API_BASE` permettono di puntare un altro fornitore.
 */
export const maxDuration = 60;

const MAX_BYTES = 10 * 1024 * 1024; // ~10 minuti di webm/opus
const MODELS = ["openai/gpt-4o-mini-transcribe", "whisper-1"];

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const limit = await rateLimit("transcribe", user.id, { limit: 60, windowMs: RATE_LIMIT_WINDOWS.HOUR_MS });
  if (!limit.allowed) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const audio = form.get("audio");
  if (!(audio instanceof Blob) || audio.size === 0) {
    return NextResponse.json({ error: "no_audio" }, { status: 400 });
  }
  if (audio.size > MAX_BYTES) return NextResponse.json({ error: "too_large" }, { status: 413 });
  const language = String(form.get("language") ?? "").slice(0, 2).toLowerCase();

  const key = cleanEnvValue(process.env.TRANSCRIBE_API_KEY) ?? getApiKey();
  if (!key) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const base = getBaseUrl(process.env.TRANSCRIBE_API_BASE);
  const custom = cleanEnvValue(process.env.TRANSCRIBE_MODEL);

  for (const model of custom ? [custom] : MODELS) {
    const body = new FormData();
    body.append("file", audio, "dictation.webm");
    body.append("model", model);
    if (/^[a-z]{2}$/.test(language)) body.append("language", language);
    try {
      const res = await fetch(`${base}/audio/transcriptions`, {
        method: "POST",
        headers: { Authorization: `Bearer ${key}` },
        body,
        signal: AbortSignal.timeout(45_000),
      });
      if (res.ok) {
        const data = (await res.json()) as { text?: unknown };
        return NextResponse.json({ text: typeof data.text === "string" ? data.text.trim() : "" });
      }
      console.error(`[transcribe] ${model}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
      if (res.status === 401 || res.status === 403) break;
    } catch (error) {
      console.error(`[transcribe] ${model}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  return NextResponse.json({ error: "failed" }, { status: 502 });
}
