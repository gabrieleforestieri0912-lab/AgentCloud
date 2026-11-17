export const REASONING_EFFORTS = [
  "shallow",
  "light",
  "medium",
  "high",
  "max",
] as const;

export type ReasoningEffort = (typeof REASONING_EFFORTS)[number];

export function isReasoningEffort(value: unknown): value is ReasoningEffort {
  return (
    typeof value === "string" &&
    REASONING_EFFORTS.includes(value as ReasoningEffort)
  );
}

const ANTHROPIC_EFFORT: Record<
  ReasoningEffort,
  "low" | "medium" | "high" | "xhigh" | "max"
> = {
  shallow: "low",
  light: "medium",
  medium: "high",
  high: "xhigh",
  max: "max",
};

const OPENAI_EFFORT: Record<
  ReasoningEffort,
  "minimal" | "low" | "medium" | "high" | "xhigh"
> = {
  shallow: "minimal",
  light: "low",
  medium: "medium",
  high: "high",
  max: "xhigh",
};

/** Claude 4.6+ / 5 models support adaptive thinking and output effort. */
export function supportsAnthropicAdaptiveThinking(model: string): boolean {
  return /^claude-[a-z0-9]+-(?:5(?:-|$)|4-6(?:-|$))/i.test(model);
}

export function anthropicEffortFor(
  effort: ReasoningEffort,
): (typeof ANTHROPIC_EFFORT)[ReasoningEffort] {
  return ANTHROPIC_EFFORT[effort];
}

/** GPT-5 Chat Completions supports all five corresponding reasoning levels. */
export function openAIReasoningEffortFor(
  model: string,
  effort: ReasoningEffort,
): (typeof OPENAI_EFFORT)[ReasoningEffort] | undefined {
  if (!/(?:^|\/)gpt-5(?:[.-]|$)/i.test(model)) return undefined;
  return OPENAI_EFFORT[effort];
}

const REASONING_GUIDANCE: Record<ReasoningEffort, string> = {
  shallow:
    "Use the lightest analysis that is sufficient. Prioritize a direct, concise answer and skip unnecessary alternatives.",
  light:
    "Do a brief internal check of the key facts and likely pitfalls, then answer concisely.",
  medium:
    "Balance speed and care: check the important details, consider relevant alternatives, and explain the conclusion clearly.",
  high:
    "Analyze the important details carefully, compare plausible alternatives, and check edge cases before answering.",
  max:
    "Use the most thorough analysis available for this model: verify assumptions, compare alternatives, and check edge cases. Keep the final answer focused.",
};

/** Used only when the configured model has no native effort parameter. */
export function withReasoningGuidance(
  system: string,
  effort: ReasoningEffort,
): string {
  return `${system}\n\nReasoning depth for this request: ${REASONING_GUIDANCE[effort]} Keep private reasoning internal; do not reveal hidden chain-of-thought.`;
}