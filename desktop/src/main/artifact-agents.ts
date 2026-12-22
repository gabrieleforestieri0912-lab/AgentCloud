import type { AgentMessage } from "./artifact-policy";

/**
 * `window.agentCloud.agents.run`: la chiamata al backend con la sessione
 * dell'utente, fatta dal main. All'artefatto torna solo il testo: mai cookie,
 * token, input dei tool o altri eventi della run.
 *
 * Le azioni che in chat chiedono "Approva" (inviare un'email, modificare un
 * documento…) chiedono anche qui, con `confirm`: l'artefatto non può
 * approvarle da solo. Senza Electron: testato in src/lib/artifact-desktop.test.ts.
 */
export type AgentResult = { ok: boolean; text: string; error?: string };
type Post = (body: Record<string, unknown>) => Promise<Response>;
type Confirm = (tool: string, input: unknown) => Promise<boolean>;
type Event = { type?: string; content?: string; message?: string; toolName?: string; toolInput?: unknown; token?: string };

const MAX_CONFIRMATIONS = 10;

export async function runAgent(slug: string, messages: AgentMessage[], post: Post, confirm: Confirm): Promise<AgentResult> {
  let text = "";
  let approval: { token: string } | undefined;
  for (let i = 0; i <= MAX_CONFIRMATIONS; i++) {
    const res = await post({ agentId: slug, messages, ...(approval ? { approval } : {}) });
    if (!res.ok || !res.body) {
      const data = (await res.json().catch(() => null)) as { error?: unknown; message?: unknown } | null;
      const reason = [data?.error, data?.message].find((m) => typeof m === "string") as string | undefined;
      return { ok: false, text, error: reason ?? `Request failed (${res.status})` };
    }
    let pending: Event | null = null;
    let error: string | undefined;
    for await (const event of events(res.body)) {
      if (event.type === "text" && typeof event.content === "string") text += event.content;
      else if (event.type === "tool_confirm") pending = event;
      else if (event.type === "error") error = event.message ?? "The agent failed";
    }
    if (error) return { ok: false, text, error };
    if (!pending?.token) return { ok: true, text };
    if (!(await confirm(pending.toolName ?? "tool", pending.toolInput))) {
      return { ok: false, text, error: "The user did not approve the action" };
    }
    approval = { token: pending.token };
  }
  return { ok: false, text, error: "Too many confirmations" };
}

async function* events(body: ReadableStream<Uint8Array>): AsyncGenerator<Event> {
  const decoder = new TextDecoder();
  const reader = body.getReader();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    buffer += done ? "\n" : decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.startsWith("data: ")) continue;
      try {
        yield JSON.parse(line.slice(6)) as Event;
      } catch {
        // Riga non JSON (keep-alive): si salta.
      }
    }
    if (done) return;
  }
}
