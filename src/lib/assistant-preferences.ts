/**
 * Preferenze dell'assistente — modulo SHARED (client e server).
 *
 * Sono le scelte che riguardano come lavora l'assistente, non l'interfaccia:
 * tono, lingua delle risposte e regola di conferma delle azioni. Vivono in
 * `user_preferences` come le altre preferenze dell'account (stesse chiavi del
 * localStorage, niente traduzioni nel sync) e il server le legge da lì a ogni
 * richiesta: il client non può aggirare la regola di conferma mandando un
 * valore diverso nel body.
 *
 * L'agente predefinito e il contesto aziendale hanno già una loro casa
 * (`chat-settings.ts` e Business Brain): la scheda "Assistente" delle
 * impostazioni li riunisce, ma la persistenza resta quella esistente.
 */

import { LOCALES, type Locale } from "@/lib/i18n/constants";

export const ASSISTANT_TONE_KEY = "agentcloud_assistant_tone" as const;
export const ASSISTANT_REPLY_LANGUAGE_KEY = "agentcloud_assistant_reply_language" as const;
export const ASSISTANT_CONFIRM_KEY = "agentcloud_assistant_confirm" as const;

export const ASSISTANT_TONES = ["auto", "professional", "friendly", "concise", "formal"] as const;
export type AssistantTone = (typeof ASSISTANT_TONES)[number];

/**
 * Regola di conferma in chat.
 *  - default: chiede conferma solo per le modifiche a contenuti esistenti e
 *    gli invii già protetti (comportamento storico);
 *  - external: chiede conferma anche prima di ogni azione che arriva a
 *    persone o sistemi esterni (email, negozio, calendario, fatture, social);
 *  - always: chiede conferma prima di qualunque azione con effetti, compresa
 *    la creazione di file.
 */
export const ASSISTANT_CONFIRM_RULES = ["default", "external", "always"] as const;
export type AssistantConfirmRule = (typeof ASSISTANT_CONFIRM_RULES)[number];

export type AssistantReplyLanguage = "auto" | Locale;

export type AssistantPreferences = {
  tone: AssistantTone;
  replyLanguage: AssistantReplyLanguage;
  confirm: AssistantConfirmRule;
};

export const ASSISTANT_DEFAULTS: AssistantPreferences = {
  tone: "auto",
  replyLanguage: "auto",
  confirm: "default",
};

export function isAssistantTone(v: unknown): v is AssistantTone {
  return typeof v === "string" && (ASSISTANT_TONES as readonly string[]).includes(v);
}

export function isAssistantConfirmRule(v: unknown): v is AssistantConfirmRule {
  return typeof v === "string" && (ASSISTANT_CONFIRM_RULES as readonly string[]).includes(v);
}

export function isAssistantReplyLanguage(v: unknown): v is AssistantReplyLanguage {
  return v === "auto" || (typeof v === "string" && (LOCALES as readonly string[]).includes(v));
}

/** Da una mappa di preferenze salvate ai valori validi (default se mancano). */
export function assistantPreferencesFrom(
  saved: Partial<Record<string, unknown>>,
): AssistantPreferences {
  const tone = saved[ASSISTANT_TONE_KEY];
  const lang = saved[ASSISTANT_REPLY_LANGUAGE_KEY];
  const confirm = saved[ASSISTANT_CONFIRM_KEY];
  return {
    tone: isAssistantTone(tone) ? tone : ASSISTANT_DEFAULTS.tone,
    replyLanguage: isAssistantReplyLanguage(lang) ? lang : ASSISTANT_DEFAULTS.replyLanguage,
    confirm: isAssistantConfirmRule(confirm) ? confirm : ASSISTANT_DEFAULTS.confirm,
  };
}

/**
 * Direttiva di tono per il system prompt. In inglese come i prompt degli
 * agenti: riguarda lo stile, la lingua resta quella della direttiva di lingua.
 */
const TONE_DIRECTIVES: Record<Exclude<AssistantTone, "auto">, string> = {
  professional:
    "Tone: professional and clear. Complete sentences, no slang, no emoji.",
  friendly:
    "Tone: warm and friendly, like a helpful colleague. Plain words, a light touch, no excess enthusiasm.",
  concise:
    "Tone: concise. Lead with the answer, keep it short, use lists only when they help. No preambles or recaps.",
  formal:
    "Tone: formal. Courteous, polite form of address (e.g. 'Lei' in Italian, 'Sie' in German, 'usted' in Spanish, 'vous' in French), no emoji.",
};

export function toneDirective(tone: AssistantTone): string {
  return tone === "auto" ? "" : TONE_DIRECTIVES[tone];
}

/**
 * Lingua della risposta: la preferenza, se scelta, vince sul rilevamento
 * automatico (`detected`, già calcolato da `replyLanguage`).
 */
export function resolveReplyLocale(pref: AssistantReplyLanguage, detected: Locale): Locale {
  return pref === "auto" ? detected : pref;
}
