/**
 * Regola di conferma scelta dall'utente nelle impostazioni dell'assistente
 * (vedi `@/lib/assistant-preferences`). Modulo solo server: dipende dalla
 * classificazione dei tool di `autonomy.ts`, che porta con sé il client admin.
 */

import type { AssistantConfirmRule } from "@/lib/assistant-preferences";
import { SIDE_EFFECT_TOOLS } from "./autonomy";

/** Strumenti con effetti che restano dentro l'account: file, schede dell'app. */
const INTERNAL_EFFECT_TOOLS = new Set<string>([
  "write_file",
  "create_artifact",
  "rewrite_artifact",
  "update_artifact",
  "flashcards_create",
  "quiz_create",
  "create_presentation",
  "run_python",
  "marketplace_add_to_cart",
  "request_integration_connect",
]);

/**
 * Conferma aggiuntiva richiesta dalla regola dell'utente. Si somma (OR) a
 * quella già prevista dal server: una regola non toglie mai una conferma.
 */
export function ruleRequiresConfirmation(toolName: string, rule: AssistantConfirmRule): boolean {
  if (rule === "default") return false;
  if (!SIDE_EFFECT_TOOLS.has(toolName)) return false;
  if (rule === "always") return true;
  return !INTERNAL_EFFECT_TOOLS.has(toolName);
}
