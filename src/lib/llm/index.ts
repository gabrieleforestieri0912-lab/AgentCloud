import { anthropicProvider, createAnthropicProvider } from "./anthropic";
import { cleanEnvValue, createOpenAIProvider } from "./openai";
import type { LLMProvider } from "./types";

/**
 * Risolutore del provider LLM per l'esecuzione degli agenti.
 *
 * Backend supportati:
 *  - xKiro (OpenAI-compatibile, `https://api.xkiro.com/v1`) — `XT_API_KEY`
 *    oppure `XKIRO_API_KEY`, `AGENT_LLM_PROVIDER=xt|xkiro|openai`.
 *    È il backend di default quando è presente una chiave xKiro.
 *  - Anthropic (Claude) — `ANTHROPIC_API_KEY`, `AGENT_LLM_PROVIDER=anthropic`.
 *
 * L'override esplicito (es. `provider: "xt"` dal client della hero) ha
 * priorità sulla configurazione: serve a indirizzare UNA superficie (la demo
 * pubblica) su un provider economico, lasciando il default di produzione
 * alla configurazione. Valori non riconosciuti → si ignora e vale la
 * configurazione.
 *
 * Modulo server-only.
 */

export type { LLMProvider, LLMProviderName } from "./types";
export type {
  LLMChatParams,
  LLMMessage,
  LLMResponse,
  LLMTool,
  LLMToolUse,
  LLMToolResult,
} from "./types";

/** Alias che tutti indicano lo stesso backend: xKiro via API OpenAI-compatible. */
const OPENAI_COMPATIBLE_ALIASES = new Set([
  "xt",
  "xkiro",
  "openai",
  "openai-compatible",
  "openaicompatible",
]);

/** Una chiave xKiro (o OpenAI) è configurata nel ambiente? */
function hasCompatibleKey(): boolean {
  return Boolean(
    cleanEnvValue(process.env.XT_API_KEY) ||
      cleanEnvValue(process.env.XKIRO_API_KEY) ||
      cleanEnvValue(process.env.OPENAI_API_KEY) ||
      cleanEnvValue(process.env.LLM_API_KEY) ||
      cleanEnvValue(process.env.ANTHROPIC_API_KEY)?.startsWith("sk-xt-"),
  );
}

/** Una chiave Anthropic vera (non una sk-xt- finita nella variabile sbagliata). */
function hasAnthropicKey(): boolean {
  const key = cleanEnvValue(process.env.ANTHROPIC_API_KEY);
  return Boolean(key && !key.startsWith("sk-xt-"));
}

/** Descrizione dell'errore per i log: niente stack, niente header. */
function describeError(error: unknown): string {
  if (error instanceof Error) return error.message.slice(0, 600);
  return String(error).slice(0, 600);
}

/**
 * Avvolge il provider principale con uno di riserva: se il principale
 * fallisce PRIMA di aver mandato testo al client (chiave rifiutata, credito
 * finito, gateway giù, modello inesistente) la stessa richiesta passa al
 * secondo. Dopo che il testo ha iniziato a uscire non si ripete nulla:
 * l'utente vedrebbe la risposta due volte.
 *
 * Ogni fallimento del principale finisce nei log con il motivo, così un
 * problema di chiave si vede subito invece di restare nascosto dietro il
 * ripiego.
 */
export function withFallback(primary: LLMProvider, secondary: LLMProvider): LLMProvider {
  return {
    name: primary.name,
    async chat(params, onText) {
      let emitted = false;
      try {
        return await primary.chat(
          params,
          onText
            ? (delta) => {
                emitted = true;
                onText(delta);
              }
            : undefined,
        );
      } catch (error) {
        if (emitted) throw error;
        console.error(
          `[llm] ${primary.name} failed, falling back to ${secondary.name}: ${describeError(error)}`,
        );
        return secondary.chat(params, onText);
      }
    },
  };
}

/** Provider xKiro con log degli errori e, se c'è una chiave Anthropic, ripiego. */
function compatibleProvider(): LLMProvider {
  const primary = createOpenAIProvider();
  if (hasAnthropicKey()) {
    // Il modello configurato può essere un id xKiro (non Claude): per il
    // ripiego serve un modello Anthropic, quindi si lascia il default.
    const model = cleanEnvValue(process.env.AGENT_LLM_MODEL);
    const fallback = createAnthropicProvider(
      model?.startsWith("claude") ? { model } : { model: "claude-sonnet-5" },
    );
    return withFallback(primary, fallback);
  }
  return {
    name: primary.name,
    async chat(params, onText) {
      try {
        return await primary.chat(params, onText);
      } catch (error) {
        console.error(`[llm] ${primary.name} failed: ${describeError(error)}`);
        throw error;
      }
    },
  };
}

export function getLLMProvider(override?: string): LLMProvider {
  const normalized = (override ?? "").trim().toLowerCase();
  if (OPENAI_COMPATIBLE_ALIASES.has(normalized)) {
    return compatibleProvider();
  }
  if (normalized === "anthropic" && hasAnthropicKey()) return anthropicProvider;

  const configured = (process.env.AGENT_LLM_PROVIDER ?? "").trim().toLowerCase();
  if (OPENAI_COMPATIBLE_ALIASES.has(configured)) {
    return compatibleProvider();
  }
  // "anthropic" senza una chiave Anthropic vera (es. una sk-xt- messa in
  // ANTHROPIC_API_KEY) manderebbe ogni richiesta a vuoto: si usa xKiro.
  if (configured === "anthropic" && (hasAnthropicKey() || !hasCompatibleKey())) {
    return anthropicProvider;
  }

  // Nessun provider esplicito: se è configurata una chiave xKiro/OpenAI si
  // usa quel backend, altrimenti si cade su Anthropic (che richiede la sua
  // chiave). La chiave xKiro è quella economica e già impostata.
  if (hasCompatibleKey()) return compatibleProvider();

  return anthropicProvider;
}
