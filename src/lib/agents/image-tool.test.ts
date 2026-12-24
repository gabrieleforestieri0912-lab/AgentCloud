import type { Sandbox } from "@vercel/sandbox";
import { beforeEach, expect, it, vi } from "vitest";

const recordUsage = vi.hoisted(() => vi.fn());
vi.mock("@/lib/billing/usage-tracking", () => ({ recordUsage }));
vi.mock("@/lib/rate-limit", () => ({ RATE_LIMIT_WINDOWS: { HOUR_MS: 1 }, rateLimit: async () => ({ allowed: true }) }));

import { imageOf } from "@/lib/video/artifact";
import { mergeFileRecords } from "@/lib/chat-files";
import { createImage, type ImageContext } from "./image-tool";

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 1, 2]);
const fetchMock = vi.fn();
const emit = vi.fn();
const writeFiles = vi.fn();
const ctx = {
  sb: { writeFiles, readFileToBuffer: async () => PNG } as unknown as Sandbox,
  conversationId: "conv-1", photos: [{ name: "uploads/photo-1a.jpg", data: Buffer.from("x") }],
  emit, timeoutMs: 1000, userId: "u1", agentSlug: "chat",
} as ImageContext;
const input = { title: "Saldi estivi", prompt: "un poster", format: "portrait" };

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("AI_GATEWAY_API_KEY", "test");
  vi.stubGlobal("fetch", fetchMock);
  fetchMock.mockResolvedValue(Response.json({ data: [{ b64_json: PNG.toString("base64") }] }));
});

it("crea, consegna e scala i crediti", async () => {
  expect((await createImage(input, ctx)).content).toMatch(/^Delivered uploads\/saldi-estivi-\w{8}\.png/);
  expect(fetchMock.mock.calls[0][0]).toMatch(/generations$/);
  expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toMatchObject({ size: "1024x1536", prompt: "un poster" });
  const event = emit.mock.calls[0][0];
  const record = mergeFileRecords([], [{ id: event.artifact.id, name: event.filename, type: "image", content: event.content, status: "ready" }])[0];
  expect(imageOf(record)).toMatchObject({ chat: "conv-1", bytes: PNG.length });
  expect(recordUsage).toHaveBeenCalledWith(expect.objectContaining({ user_id: "u1", tokens_output: 20_000 }));
});

it("modifica le foto indicate", async () => {
  await createImage({ ...input, sources: ["photo-1", "uploads/logo-1a.png"] }, ctx);
  expect(fetchMock.mock.calls[0][0]).toMatch(/edits$/);
  expect((fetchMock.mock.calls[0][1].body as FormData).getAll("image[]")).toHaveLength(2);
});

it("se il servizio rifiuta o la foto manca non scala nulla", async () => {
  fetchMock.mockResolvedValue(new Response("no card", { status: 403 }));
  expect((await createImage(input, ctx)).content).toContain("not available");
  expect((await createImage({ ...input, sources: ["photo-9"] }, ctx)).content).toContain("not found");
  expect((await createImage({ ...input, sources: ["videos/scene.mjs"] }, ctx)).content).toContain("not found");
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(recordUsage).not.toHaveBeenCalled();
});
