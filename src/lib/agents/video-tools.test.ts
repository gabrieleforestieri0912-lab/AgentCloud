import { describe, expect, it } from "vitest";

import type { LLMMessage } from "@/lib/llm";
import { SandboxLimitError } from "@/lib/sandbox/runtime";
import { catalogBody } from "@/lib/skills/runtime";
import { VIDEO_TOOL_DEFINITIONS, applyEdits, buildVideoContext, executeVideoTool, nextVersion, photosFrom, videoRunner, videoToolInput } from "./video-tools";

describe("strumenti video", () => {
  it("applica le modifiche solo se il testo è univoco", () => {
    expect(applyEdits("a b c", [{ find: "b", replace: "$& x" }])).toEqual({ script: "a $& x c" });
    expect(applyEdits("a a", [{ find: "a", replace: "b" }])).toMatchObject({ error: expect.stringContaining("2 times") });
    expect(applyEdits("a", [{ find: "z", replace: "b" }])).toMatchObject({ error: expect.stringContaining("0 times") });
  });

  it("numera le versioni per titolo", () => {
    expect(nextVersion([], "saldi")).toBe(1);
    expect(nextVersion(["saldi-v1.mp4", "saldi-v10.mp4", "saldi-v10.mjs", "saldi-estivi-v30.mp4"], "saldi")).toBe(11);
  });

  it("prende le foto allegate, una volta sola e in ordine", () => {
    const image = (data: string, media_type = "image/jpeg") => ({ type: "image", source: { type: "base64", media_type, data: Buffer.from(data).toString("base64") } });
    const messages = [
      { role: "user", content: [{ type: "text", text: "x" }, image("a"), image("b", "image/png")] },
      { role: "assistant", content: "ok" },
      { role: "user", content: [{ id: "t1", content: "risultato" }] },
      { role: "user", content: [image("a"), image("c", "image/svg+xml")] },
    ] as unknown as LLMMessage[];
    expect(photosFrom(messages).map((p) => p.name.replace(/[0-9a-f]{8}/, "#"))).toEqual(["uploads/photo-#.jpg", "uploads/photo-#.png"]);
  });

  it("ogni skill proposta ha la sua procedura nel catalogo", () => {
    const { skill } = VIDEO_TOOL_DEFINITIONS.video_open.input_schema.properties as { skill: { enum: string[] } };
    expect(skill.enum).toHaveLength(4);
    for (const slug of skill.enum) {
      expect(catalogBody(slug)).toContain("Procedure:");
      expect(buildVideoContext(true)).toContain(slug);
    }
    expect(buildVideoContext(false)).toBe("");
  });

  it("non mostra la scena nei passi e spiega gli errori al modello", async () => {
    expect(videoToolInput({ script: "codice", title: "Saldi" })).toEqual({ title: "Saldi" });
    const ctx = { userId: "u", agentSlug: "a", conversationId: "c", photos: [], emit: () => {}, timeoutMs: 1000 };
    const limit = await executeVideoTool("video_open", {}, { ...ctx, open: async () => { throw new SandboxLimitError(60); } });
    expect(limit.content).toMatch(/^Error: .*limit/);
    const late = await videoRunner({ locale: "it", userId: "u", agentSlug: "a", conversationId: "c", messages: [], emit: () => {}, endsAt: Date.now() })("video_render", {});
    expect(late.content).toContain("no time left");
  });
});
