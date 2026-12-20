/**
 * Domande dell'AI all'utente (strumento `ask_user`), come AskUserQuestion di
 * Claude: 1–4 domande, ognuna con 2–4 opzioni brevi; "Altro" a testo libero lo
 * aggiunge sempre la card, quindi il modello non lo mette fra le opzioni.
 *
 * Perché non una pausa con token firmato (`tool_confirm` / `client_tool`): una
 * domanda può restare aperta più dei 5 minuti del token e sopravvivere a un
 * ricaricamento della pagina. La chiamata chiude il turno, la card vive nel
 * messaggio salvato e le risposte tornano come nuovo messaggio dell'utente
 * ("Domanda: risposta"), che il modello legge come qualsiasi altra risposta.
 *
 * Usato dalle route (definizione, validazione, direttiva) e dal client
 * (lettura dell'evento SSE, testo della risposta): niente dipendenze server.
 */

import type { LLMTool, LLMToolResult, LLMToolUse } from "@/lib/llm/types";

export const ASK_USER_TOOL_NAME = "ask_user";

export const ASK_USER_LIMITS = {
  minQuestions: 1,
  maxQuestions: 4,
  minOptions: 2,
  maxOptions: 4,
  header: 24,
  question: 300,
  label: 60,
  description: 200,
  /** Testo libero di "Altro": oltre, la risposta diventa un messaggio enorme. */
  otherAnswer: 500,
} as const;

export type AskUserOption = { label: string; description: string };

export type AskUserQuestion = {
  header: string;
  question: string;
  options: AskUserOption[];
  multiSelect: boolean;
};

export const ASK_USER_TOOL: LLMTool = {
  name: ASK_USER_TOOL_NAME,
  description:
    "Ask the user 1-4 multiple-choice questions when the answer depends on key facts about their business that you do not have (industry, customers, goals, budget, timeline, constraints). The chat shows a card with clickable options plus a free-text 'Other' field, and your turn ends: the user's answers arrive as their next message. Call it alone, as the last step of your reply. Write all texts in the user's language.",
  input_schema: {
    type: "object",
    properties: {
      questions: {
        type: "array",
        description: "1 to 4 questions, most important first.",
        items: {
          type: "object",
          properties: {
            header: {
              type: "string",
              description: "Very short label shown as a chip, max 24 characters (e.g. 'Industry', 'Budget').",
            },
            question: {
              type: "string",
              description: "The full question, clear and specific, ending with a question mark.",
            },
            options: {
              type: "array",
              description:
                "2 to 4 distinct choices. Do not add an 'Other' option: the card always offers free text.",
              items: {
                type: "object",
                properties: {
                  label: { type: "string", description: "1-5 words." },
                  description: {
                    type: "string",
                    description: "One short line on what this choice means or implies.",
                  },
                },
                required: ["label"],
              },
            },
            multiSelect: {
              type: "boolean",
              description: "true when several options can apply at once.",
            },
          },
          required: ["header", "question", "options"],
        },
      },
    },
    required: ["questions"],
  },
};

/** Direttiva di prompt: accodata solo dove lo strumento è esposto. */
export const ASK_USER_DIRECTIVE = `Asking the user (ask_user tool):
- When the request depends on key facts about the user's business that you do not have (industry, customers, goals, budget, timeline) and they are neither in the conversation nor in the business context above, do not guess: call ask_user with 1-4 multiple-choice questions, most important first.
- Ask only what changes your answer. If you can give a useful answer with a sensible assumption, answer and state the assumption instead.
- This is the one exception to "never end with only a question" in the Delivery rules: when the answer truly depends on those facts, a short sentence plus ask_user is a complete reply. Questions written as plain text still follow the Delivery rules.
- One round of questions at most: once the user has answered (or answered in their own words), proceed with what you have and never ask the same thing again.
- Write every header, question, option label and description in the language of your reply (the user's language), not in English unless the user writes in English. Before the tool call write at most one short sentence on why you are asking; do not repeat the questions as text.
- Call ask_user alone, as your last action: other tools in the same step are not run.`;

const OTHER_LABELS = new Set(["altro", "other", "otro", "andere", "anderes", "sonstiges", "autre"]);

function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  const text = value.replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

function parseOptions(raw: unknown): AskUserOption[] | null {
  if (!Array.isArray(raw)) return null;
  const options: AskUserOption[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (!item || typeof item !== "object") return null;
    const { label, description } = item as { label?: unknown; description?: unknown };
    const cleanLabel = cleanText(label, ASK_USER_LIMITS.label);
    if (!cleanLabel) return null;
    const key = cleanLabel.toLowerCase();
    // "Altro" lo aggiunge la card: un'opzione omonima sarebbe un doppione.
    if (OTHER_LABELS.has(key)) continue;
    if (seen.has(key)) return null;
    seen.add(key);
    options.push({ label: cleanLabel, description: cleanText(description, ASK_USER_LIMITS.description) });
  }
  if (options.length < ASK_USER_LIMITS.minOptions || options.length > ASK_USER_LIMITS.maxOptions) {
    return null;
  }
  return options;
}

function parseQuestion(raw: unknown): AskUserQuestion | null {
  if (!raw || typeof raw !== "object") return null;
  const { header, question, options, multiSelect } = raw as Record<string, unknown>;
  const cleanQuestion = cleanText(question, ASK_USER_LIMITS.question);
  if (!cleanQuestion) return null;
  const parsedOptions = parseOptions(options);
  if (!parsedOptions) return null;
  return {
    header: cleanText(header, ASK_USER_LIMITS.header) || cleanText(cleanQuestion, ASK_USER_LIMITS.header),
    question: cleanQuestion,
    options: parsedOptions,
    multiSelect: multiSelect === true,
  };
}

/** Domande valide dall'input del modello, `null` se la forma non è quella attesa. */
export function parseAskUserInput(input: unknown): AskUserQuestion[] | null {
  if (!input || typeof input !== "object") return null;
  const raw = (input as { questions?: unknown }).questions;
  if (!Array.isArray(raw)) return null;
  if (raw.length < ASK_USER_LIMITS.minQuestions || raw.length > ASK_USER_LIMITS.maxQuestions) {
    return null;
  }
  const questions: AskUserQuestion[] = [];
  for (const item of raw) {
    const parsed = parseQuestion(item);
    if (!parsed) return null;
    questions.push(parsed);
  }
  return questions;
}

/**
 * La prima chiamata ad `ask_user` del batch. `questions: null` = input non
 * valido: la route risponde con `askUserErrorResults` e il modello riprova.
 */
export function findAskUser(
  uses: LLMToolUse[],
): { questions: AskUserQuestion[] | null } | null {
  const use = uses.find((u) => u.name === ASK_USER_TOOL_NAME);
  if (!use) return null;
  return { questions: parseAskUserInput(use.input) };
}

const INVALID_INPUT = `Error: invalid ask_user input. Send 1-${ASK_USER_LIMITS.maxQuestions} questions, each with a header (max ${ASK_USER_LIMITS.header} characters), a question and ${ASK_USER_LIMITS.minOptions}-${ASK_USER_LIMITS.maxOptions} options with distinct labels; do not include an "Other" option.`;
const NOT_EXECUTED = "Not executed: ask_user must be called alone. Call this tool again after the user answers, if still needed.";

/** Risultati per un batch con `ask_user` non valido: nessun altro tool gira. */
export function askUserErrorResults(uses: LLMToolUse[]): LLMToolResult[] {
  return uses.map((u) => ({
    id: u.id,
    content: u.name === ASK_USER_TOOL_NAME ? INVALID_INPUT : NOT_EXECUTED,
  }));
}

/** Domande dell'evento SSE `ask_user`, rilette come se venissero dal modello. */
export function readAskUserQuestions(event: unknown): AskUserQuestion[] | null {
  return parseAskUserInput(event);
}

/** Testo del messaggio dell'utente con le risposte: "Titolo: risposta", una riga per domanda. */
export function formatAskUserAnswers(questions: AskUserQuestion[], answers: string[][]): string {
  return questions
    .map((q, i) => {
      const chosen = (answers[i] ?? []).map((a) => a.trim()).filter(Boolean);
      return chosen.length > 0 ? `${q.header}: ${chosen.join(", ")}` : "";
    })
    .filter(Boolean)
    .join("\n");
}

/**
 * Contenuto da mandare al modello per un messaggio con la card: la cronologia
 * porta solo testo, quindi le domande vanno scritte in chiaro, altrimenti la
 * risposta dell'utente ("Settore: Ristorazione") arriva senza la domanda.
 */
export function withAskedQuestions(content: string, questions: AskUserQuestion[] | undefined): string {
  if (!questions || questions.length === 0) return content;
  const lines = questions.map(
    (q) => `- ${q.header}: ${q.question} (${q.options.map((o) => o.label).join(" / ")})`,
  );
  return [content.trim(), `[Questions asked to the user with ask_user]\n${lines.join("\n")}`]
    .filter(Boolean)
    .join("\n\n");
}
