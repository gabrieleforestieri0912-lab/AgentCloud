import { createOpenAIProvider } from "./openai";
import type { LLMProvider } from "./types";

/**
 * Risolutore del provider LLM.
 *
 * L'AI integrata di AgentCloud è solo xKiro (gateway OpenAI-compatibile,
 * `https://api.xkiro.com/v1`), configurato con `XT_API_KEY` (o
 * `XKIRO_API_KEY`), `XT_API_BASE` e `XT_MODEL`.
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

/** Descrizione dell'errore per i log: niente stack, niente header. */
function describeError(error: unknown): string {
  if (error instanceof Error) return error.message.slice(0, 600);
  return String(error).slice(0, 600);
}

/** Provider xKiro con ogni errore registrato nei log, motivo compreso. */
function xkiroProvider(): LLMProvider {
  const primary = createOpenAIProvider();
  return {
    name: primary.name,
    async chat(params, onText) {
      try {
        return await primary.chat(params, onText);
      } catch (error) {
        console.error(`[llm] xKiro failed: ${describeError(error)}`);
        throw error;
      }
    },
  };
}

/**
 * L'AI integrata è solo xKiro: nessun ripiego su altri provider, qualunque
 * sia l'override richiesto o `AGENT_LLM_PROVIDER`. Il parametro resta per
 * compatibilità con i chiamanti.
 */
export function getLLMProvider(override?: string): LLMProvider {
  void override;
  return xkiroProvider();
}
