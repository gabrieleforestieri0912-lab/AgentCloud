import { afterEach, describe, expect, it, vi } from "vitest";

const sdk = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("@anthropic-ai/sdk", () => ({
  default: class {
    messages = { create: sdk.create, stream: sdk.create };
  },
}));

import { createAnthropicProvider } from "./anthropic";
import type { LLMMessage } from "./types";

const messages: LLMMessage[] = [
  { role: "user", content: "guarda" },
  { role: "assistant", content: [{ type: "tool_use", id: "t1", name: "video_look", input: {} }] } as unknown as LLMMessage,
  { role: "user", content: [{ id: "t1", content: "2 fotogrammi", images: ["QUJD"] }] },
];

afterEach(() => vi.clearAllMocks());

describe("immagini nei risultati degli strumenti", () => {
  it("arrivano a Claude dentro il tool_result", async () => {
    sdk.create.mockRejectedValue(new Error("stop"));
    await createAnthropicProvider({ apiKey: "k" })
      .chat({ model: "claude-x", system: "s", messages, tools: [], maxTokens: 100 })
      .catch(() => undefined);
    const sent = sdk.create.mock.calls[0][0] as { messages: { content: unknown }[] };
    expect(sent.messages.at(-1)?.content).toMatchObject([
      {
        type: "tool_result",
        tool_use_id: "t1",
        content: [
          { type: "text", text: "2 fotogrammi" },
          { type: "image", source: { type: "base64", media_type: "image/jpeg", data: "QUJD" } },
        ],
      },
    ]);
  });
});
