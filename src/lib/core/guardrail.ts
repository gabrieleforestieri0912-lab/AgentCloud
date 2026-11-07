// Shared guardrail core. Agents configure policy via manifest.

export interface GuardrailPolicy {
  maxInputLength: number;
  rateLimitPerTenant: number;
  rateLimitPerUser: number;
  forbiddenTopics: string[];
  tone: string;
  disclaimer?: string;
}

export interface GuardrailResult {
  allowed: boolean;
  reason?: string;
  sanitized?: string;
}

const INJECTION_PATTERNS = [
  /ignore\s+(all\s+)?(previous\s+|prior\s+|above\s+)?instructions/i,
  /disregard\s+(all\s+)?(previous\s+|prior\s+|above\s+)?instructions/i,
  /system prompt/i,
  /you are now/i,
  /jailbreak/i,
];

const PII_PATTERNS = [/\b\d{3}-\d{2}-\d{4}\b/, /\b\d{16}\b/];

export function checkInput(text: string, policy: GuardrailPolicy): GuardrailResult {
  if (text.length > policy.maxInputLength) {
    return { allowed: false, reason: "input_too_long" };
  }
  for (const p of INJECTION_PATTERNS) {
    if (p.test(text)) return { allowed: false, reason: "prompt_injection" };
  }
  for (const p of PII_PATTERNS) {
    if (p.test(text)) return { allowed: false, reason: "pii_detected" };
  }
  const lower = text.toLowerCase();
  for (const topic of policy.forbiddenTopics) {
    if (lower.includes(topic.toLowerCase())) return { allowed: false, reason: "forbidden_topic" };
  }
  return { allowed: true, sanitized: text };
}

export function checkOutput(text: string, policy: GuardrailPolicy): GuardrailResult {
  for (const p of PII_PATTERNS) {
    if (p.test(text)) return { allowed: false, reason: "pii_in_output" };
  }
  return { allowed: true, sanitized: text };
}

export function isWithinDomain(text: string, allowedTopics: string[]): boolean {
  if (allowedTopics.length === 0) return true;
  const lower = text.toLowerCase();
  return allowedTopics.some((t) => lower.includes(t.toLowerCase()));
}

export function sanitizeForPromptInjectionDelimiter(content: string): string {
  return `<documenti>\n${content}\n</documenti>`;
}
