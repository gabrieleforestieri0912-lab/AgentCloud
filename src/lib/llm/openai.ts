import type { LLMChatParams, LLMMessage, LLMProvider, LLMResponse, LLMTool, LLMToolResult } from "./types";
import { openAIReasoningEffortFor, withReasoningGuidance } from "./reasoning";

/**
 * Provider OpenAI-compatibile — è il backend xKiro (https://api.xkiro.com/v1).
 *
 * Si attiva con:
 *   XT_API_KEY=sk-xt-... (fornita dall'utente)  oppure  XKIRO_API_KEY=sk-xt-...
 *   XT_API_BASE=https://api.xkiro.com/v1  (opzionale, default OpenAI)
 *   XT_MODEL=mistralai/mistral-small-2603 (opzionale)
 *   AGENT_LLM_PROVIDER=xt  |  openai  |  xkiro
 *
 * Accetta anche OPENAI_API_KEY / OPENAI_API_BASE / LLM_API_KEY come fallback.
 * I modelli in stile Anthropic (claude-*) vengono mappati sul modello
 * configurato su xKiro, che è un gateway multi-provider: `claude-sonnet-5`
 * non esiste come id, esiste `anthropic/claude-sonnet-5`.
 */

const DEFAULT_OPENAI_MODEL =
  cleanEnvValue(process.env.XT_MODEL) ||
  cleanEnvValue(process.env.XKIRO_MODEL) ||
  // AGENT_LLM_MODEL vale solo se non è un id Claude (quelli verrebbero
  // rimappati sul default e diventerebbero un circolo vizioso).
  (process.env.AGENT_LLM_MODEL && !process.env.AGENT_LLM_MODEL.startsWith("claude")
    ? process.env.AGENT_LLM_MODEL
    : undefined) ||
  process.env.OPENAI_MODEL ||
  "gpt-4o-mini";
const DEFAULT_BASE_URL = "https://api.openai.com/v1";

/**
 * Valore di una variabile d'ambiente ripulito: chi incolla una chiave nel
 * pannello di Vercel si porta spesso dietro spazi, a capo o virgolette, e
 * un header `Authorization` con un a capo fa fallire `fetch` prima ancora di
 * raggiungere xKiro. Stringa vuota = non impostata.
 */
export function cleanEnvValue(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const v = raw.trim().replace(/^["']+|["']+$/g, "").trim();
  return v || undefined;
}

export function getApiKey(override?: string): string | undefined {
  const anthropic = cleanEnvValue(process.env.ANTHROPIC_API_KEY);
  return (
    cleanEnvValue(override) ||
    cleanEnvValue(process.env.XT_API_KEY) ||
    cleanEnvValue(process.env.XKIRO_API_KEY) ||
    cleanEnvValue(process.env.OPENAI_API_KEY) ||
    cleanEnvValue(process.env.LLM_API_KEY) ||
    (anthropic?.startsWith("sk-xt-") ? anthropic : undefined)
  );
}

/**
 * Base URL del gateway. Tollera le forme sbagliate più comuni: barra finale,
 * URL completo di `/chat/completions` e host xKiro senza `/v1`.
 */
export function normalizeBaseUrl(raw: string): string {
  let url = raw.trim().replace(/\/+$/, "");
  url = url.replace(/\/chat\/completions$/, "");
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  try {
    const parsed = new URL(url);
    if (/(^|\.)xkiro\.com$/i.test(parsed.hostname) && !/\/v\d+/.test(parsed.pathname)) {
      url = `${url}/v1`;
    }
  } catch {
    // URL non valido: lo lasciamo com'è, l'errore di fetch lo dirà nei log.
  }
  return url;
}

export function getBaseUrl(override?: string): string {
  const raw =
    cleanEnvValue(override) ||
    cleanEnvValue(process.env.XT_API_BASE) ||
    cleanEnvValue(process.env.XKIRO_API_BASE) ||
    cleanEnvValue(process.env.OPENAI_API_BASE) ||
    cleanEnvValue(process.env.LLM_API_BASE) ||
    DEFAULT_BASE_URL;
  return normalizeBaseUrl(raw);
}

function resolveModel(requested?: string): string {
  if (!requested) return DEFAULT_OPENAI_MODEL;
  if (requested.startsWith("claude")) return DEFAULT_OPENAI_MODEL;
  if (requested.startsWith("gpt") || requested.startsWith("o1") || requested.startsWith("o3")) return requested;
  return requested;
}

function normalizeTools(tools: LLMTool[]): unknown[] {
  return tools.map((t) => ({
    type: "function",
    function: {
      name: t.name,
      description: t.description,
      parameters: t.input_schema,
    },
  }));
}

function llmMessagesToOpenAI(system: string, messages: LLMMessage[]): unknown[] {
  const out: unknown[] = [{ role: "system", content: system }];
  for (const m of messages) {
    if (typeof m.content === "string") {
      out.push({ role: m.role, content: m.content });
      continue;
    }
    if (Array.isArray(m.content) && m.content.length > 0) {
      const first = m.content[0] as Record<string, unknown>;
      if (first.type === "text" || first.type === "image") {
        const blocks = m.content as unknown as { type: string; text?: string; source?: { media_type: string; data: string } }[];
        const content: unknown[] = blocks.map((b) => {
          if (b.type === "image" && b.source) {
            return {
              type: "image_url",
              image_url: { url: `data:${b.source.media_type};base64,${b.source.data}` },
            };
          }
          return { type: "text", text: b.text ?? "" };
        });
        out.push({ role: m.role, content });
        continue;
      }
      // toolUses (assistant) or toolResults (user)
      if (m.role === "assistant") {
        const uses = m.content as unknown as { id: string; name: string; input: Record<string, unknown> }[];
        out.push({
          role: "assistant",
          content: null,
          tool_calls: uses.map((u) => ({
            id: u.id,
            type: "function",
            function: { name: u.name, arguments: JSON.stringify(u.input) },
          })),
        });
        continue;
      } else {
        // user tool results -> role tool
        const results = m.content as LLMToolResult[];
        for (const r of results) {
          out.push({ role: "tool", tool_call_id: r.id, content: r.content });
        }
        // Un messaggio "tool" qui è solo testo: le immagini seguono come utente.
        const images = results.flatMap((r) => r.images ?? []);
        if (images.length) {
          out.push({
            role: "user",
            content: images.map((data) => ({ type: "image_url", image_url: { url: `data:image/jpeg;base64,${data}` } })),
          });
        }
        continue;
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Rete: la chat non deve mai restare appesa.
// Ogni chiamata a xKiro ha un tempo massimo per rispondere e, in streaming,
// un tempo massimo di silenzio tra un pezzo e l'altro. Errori temporanei
// (rete, timeout, 429, 5xx) vengono ritentati con una breve attesa.
// ---------------------------------------------------------------------------

export const RESPONSE_TIMEOUT_MS = 60_000;
export const STREAM_IDLE_TIMEOUT_MS = 45_000;
export const MAX_ATTEMPTS = 3;
/** Attesa massima di un posto libero quando l'account ha troppe risposte in corso. */
export const QUEUE_MAX_MS = 90_000;

export function isRetryableStatus(status: number): boolean {
  return status === 408 || status === 409 || status === 425 || status === 429 || status >= 500;
}

/** Attende `ms`, o meno se `signal` viene annullato. */
function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    if (signal?.aborted) return resolve();
    const done = () => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", done);
      resolve();
    };
    const timer = setTimeout(done, ms);
    signal?.addEventListener("abort", done);
  });
}

/** xKiro limita le risposte contemporanee per account (2 sul piano gratuito). */
async function isConcurrencyLimit(res: Response): Promise<boolean> {
  if (res.status !== 429) return false;
  const text = await res.clone().text().catch(() => "");
  return text.includes("concurrency_limit_exceeded");
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Rifiuta se `promise` non si risolve entro `ms`; `onTimeout` libera le risorse. */
export async function withTimeout<T>(promise: Promise<T>, ms: number, label: string, onTimeout?: () => void): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          onTimeout?.();
          reject(new Error(`xKiro timeout: ${label} after ${Math.round(ms / 1000)}s`));
        }, ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * POST a `/chat/completions` con timeout e nuovi tentativi. Restituisce la
 * risposta (anche non ok, se l'errore non è temporaneo o i tentativi sono
 * finiti): il chiamante legge il corpo dell'errore e lo riporta.
 *
 * Se l'account ha già troppe risposte in corso aspetta un posto libero, senza
 * consumare tentativi.
 * shortcut: nessun ordine di arrivo, serve una coda vera se le attese diventano la norma.
 */
export async function postCompletion(
  url: string,
  key: string,
  body: unknown,
  fetchImpl: typeof fetch = fetch,
  backoffMs = 700,
  queue: Pick<LLMChatParams, "queueUntil" | "queueSignal"> = {},
): Promise<Response> {
  const queueDeadline = Math.min(Date.now() + QUEUE_MAX_MS, queue.queueUntil ?? Infinity);
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const controller = new AbortController();
    try {
      const res = await withTimeout(
        fetchImpl(url, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${key}`,
            "x-api-key": key,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
          signal: controller.signal,
        }),
        RESPONSE_TIMEOUT_MS,
        "no response",
        () => controller.abort(),
      );
      if (await isConcurrencyLimit(res)) {
        const left = queueDeadline - Date.now();
        if (left <= 0) return res;
        // Attesa variabile: chi è in coda non riprova tutto nello stesso istante.
        await sleep(Math.min(2000 + Math.random() * 2000, left), queue.queueSignal);
        if (queue.queueSignal?.aborted) return res;
        attempt--;
        continue;
      }
      if (res.ok || !isRetryableStatus(res.status) || attempt === MAX_ATTEMPTS) return res;
      const detail = await res.text().catch(() => "");
      lastError = new Error(`OpenAI API error ${res.status}: ${detail.slice(0, 300)}`);
      const retryAfter = Number(res.headers.get("retry-after"));
      console.warn(`[llm] xKiro ${res.status}, retry ${attempt}/${MAX_ATTEMPTS - 1}`);
      await sleep(Number.isFinite(retryAfter) && retryAfter > 0 ? Math.min(retryAfter * 1000, 5000) : backoffMs * attempt);
    } catch (error) {
      lastError = error;
      if (attempt === MAX_ATTEMPTS) break;
      console.warn(`[llm] xKiro request failed (${errorText(error)}), retry ${attempt}/${MAX_ATTEMPTS - 1}`);
      await sleep(backoffMs * attempt);
    }
  }
  throw new Error(`xKiro unreachable after ${MAX_ATTEMPTS} attempts: ${errorText(lastError).slice(0, 400)}`);
}

export function createOpenAIProvider(options?: { apiKey?: string; baseUrl?: string; model?: string }): LLMProvider {
  const defaultModel = options?.model || DEFAULT_OPENAI_MODEL;

  function getRuntimeApiKey(): string | undefined {
    return getApiKey(options?.apiKey);
  }
  function ensureKey(): string {
    const k = getRuntimeApiKey();
    if (!k) {
      throw new Error(
        "xKiro/OpenAI provider requires XT_API_KEY (sk-xt-...), XKIRO_API_KEY or OPENAI_API_KEY environment variable.",
      );
    }
    return k;
  }
  function getRuntimeBaseUrl(): string {
    return getBaseUrl(options?.baseUrl);
  }

  return {
    // Il nome dichiara il backend reale: `xt` (xKiro, gateway OpenAI-compatible).
    name: "xt",

    async chat(params: LLMChatParams, onText?: (delta: string) => void): Promise<LLMResponse> {
      const key = ensureKey();
      const baseUrl = getRuntimeBaseUrl();
      const model = resolveModel(params.model || defaultModel);
      const nativeEffort = params.reasoningEffort
        ? openAIReasoningEffortFor(model, params.reasoningEffort)
        : undefined;
      const system = params.reasoningEffort && !nativeEffort
        ? withReasoningGuidance(params.system, params.reasoningEffort)
        : params.system;
      const messages = llmMessagesToOpenAI(system, params.messages);
      const tools = params.tools.length > 0 ? normalizeTools(params.tools) : undefined;

      const body: Record<string, unknown> = {
        model,
        messages,
        ...(nativeEffort
          ? { max_completion_tokens: params.maxTokens, reasoning_effort: nativeEffort }
          : { max_tokens: params.maxTokens }),
        stream: Boolean(onText),
      };
      if (tools) {
        body.tools = tools;
        body.tool_choice = "auto";
      }

      // Streaming path
      if (onText) {
        // `stream_options.include_usage` fa arrivare il consumo di token
        // nell'ultimo chunk: senza, il billing delle run resterebbe a zero.
        // Alcuni gateway OpenAI-compatible non lo accettano: in quel caso si
        // ritenta senza (il consumo resta semplicemente non disponibile).
        const streamingBody = { ...body, stream_options: { include_usage: true } };
        const url = `${baseUrl}/chat/completions`;
        let res = await postCompletion(url, key, streamingBody, undefined, undefined, params);
        if (!res.ok) {
          const errText = await res.text().catch(() => "");
          if (errText.includes("stream_options")) {
            res = await postCompletion(url, key, body, undefined, undefined, params);
          } else {
            throw new Error(`OpenAI API error ${res.status}: ${errText.slice(0, 500)}`);
          }
        }
        if (!res.ok) {
          const text = await res.text().catch(() => "");
          throw new Error(`OpenAI API error ${res.status}: ${text.slice(0, 500)}`);
        }
        if (!res.body) throw new Error("OpenAI streaming response has no body");

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        let fullText = "";
        const toolUses: LLMResponse["toolUses"] = [];
        // accumulator for tool call arguments streaming
        const toolCallsMap = new Map<number, { id: string; name: string; arguments: string }>();
        let usage = { inputTokens: 0, outputTokens: 0 };
        let finishReason: string | null = null;

        while (true) {
          // Un gateway che smette di mandare dati senza chiudere lo stream
          // terrebbe la chat ferma per sempre: oltre il limite si interrompe.
          const { done, value } = await withTimeout(
            reader.read(),
            STREAM_IDLE_TIMEOUT_MS,
            "stream stalled",
            () => void reader.cancel().catch(() => {}),
          );
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || trimmed === "data: [DONE]") continue;
            // Il framing SSE è "data: {...}", ma alcuni gateway (xKiro)
            // mandano "data:{...}" senza spazio: si accettano entrambi.
            if (!trimmed.startsWith("data:")) continue;
            const payload = trimmed.slice(5).trim();
            if (!payload || payload === "[DONE]") continue;
            let data: {
              choices?: { delta?: { content?: string; tool_calls?: { index: number; id?: string; function?: { name?: string; arguments?: string } }[] }; finish_reason?: string | null }[];
              usage?: { prompt_tokens?: number; completion_tokens?: number };
            };
            try {
              data = JSON.parse(payload);
            } catch {
              continue;
            }
            if (data.usage) {
              usage = {
                inputTokens: data.usage.prompt_tokens ?? usage.inputTokens,
                outputTokens: data.usage.completion_tokens ?? usage.outputTokens,
              };
            }
            const choice = data.choices?.[0];
            if (!choice) continue;
            if (choice.finish_reason) finishReason = choice.finish_reason;
            const delta = choice.delta;
            if (delta?.content) {
              fullText += delta.content;
              onText(delta.content);
            }
            if (delta?.tool_calls) {
              for (const tc of delta.tool_calls) {
                const idx = tc.index ?? 0;
                const cur = toolCallsMap.get(idx) || { id: "", name: "", arguments: "" };
                if (tc.id) cur.id = tc.id;
                if (tc.function?.name) cur.name = tc.function.name;
                if (tc.function?.arguments) cur.arguments += tc.function.arguments;
                toolCallsMap.set(idx, cur);
              }
            }
            if (choice.finish_reason === "tool_calls" || choice.finish_reason === "function_call") {
              for (const [, v] of toolCallsMap) {
                let input: Record<string, unknown> = {};
                try {
                  input = JSON.parse(v.arguments || "{}");
                } catch {
                  input = {};
                }
                toolUses.push({ id: v.id || `call_${toolUses.length}`, name: v.name, input });
              }
            }
          }
        }
        // fallback if tool_calls finished without finish_reason
        if (toolUses.length === 0 && toolCallsMap.size > 0) {
          for (const [, v] of toolCallsMap) {
            if (v.name) {
              let input: Record<string, unknown> = {};
              try {
                input = JSON.parse(v.arguments || "{}");
              } catch {
                input = {};
              }
              toolUses.push({ id: v.id || `call_${toolUses.length}`, name: v.name, input });
            }
          }
        }

        return {
          text: fullText,
          toolUses,
          stopReason:
            toolUses.length > 0
              ? "tool_use"
              : finishReason === "length"
                ? "max_tokens"
                : "end_turn",
          usage,
        };
      }

      // Non-streaming
      const res = await postCompletion(`${baseUrl}/chat/completions`, key, { ...body, stream: false }, undefined, undefined, params);
      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`OpenAI API error ${res.status}: ${text.slice(0, 500)}`);
      }
      const json = (await withTimeout(res.json(), RESPONSE_TIMEOUT_MS, "response body")) as {
        choices: { message: { content?: string | null; tool_calls?: { id: string; function: { name: string; arguments: string } }[] }; finish_reason?: string }[];
        usage?: { prompt_tokens?: number; completion_tokens?: number };
      };
      const choice = json.choices?.[0];
      const text = choice?.message?.content ?? "";
      const toolUses: LLMResponse["toolUses"] = [];
      if (choice?.message?.tool_calls) {
        for (const tc of choice.message.tool_calls) {
          let input: Record<string, unknown> = {};
          try {
            input = JSON.parse(tc.function.arguments || "{}");
          } catch {
            input = {};
          }
          toolUses.push({ id: tc.id, name: tc.function.name, input });
        }
      }
      return {
        text,
        toolUses,
        stopReason: toolUses.length > 0 ? "tool_use" : choice?.finish_reason === "length" ? "max_tokens" : "end_turn",
        usage: {
          inputTokens: json.usage?.prompt_tokens ?? 0,
          outputTokens: json.usage?.completion_tokens ?? 0,
        },
      };
    },
  };
}

export const openAIProvider: LLMProvider = createOpenAIProvider();
