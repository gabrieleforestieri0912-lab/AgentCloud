import { expect, it } from "vitest";
import { formatDuration } from "@/lib/format-duration";
import { withTurnStats, type LocalMessage } from "@/components/chat/chat-model";
import { summarizeRuns } from "./usage-summary";

const at = (s: number) => new Date(Date.UTC(2026, 0, 1, 0, 0, s)).toISOString();

it("le run senza durata contano per i token, non per le medie dei tempi", () => {
  const s = summarizeRuns([
    { trigger: "manual", input_tokens: 100, output_tokens: 50, started_at: at(0), finished_at: at(10) },
    { trigger: null, input_tokens: 50, output_tokens: null, started_at: at(0), finished_at: at(0) },
    { trigger: "delegation", input_tokens: 10, output_tokens: 0, started_at: at(0), finished_at: at(30) },
    { trigger: "schedule", input_tokens: 5, output_tokens: 0, started_at: at(0), finished_at: null },
  ]);
  expect(s.chat).toEqual({ runs: 2, tokens: 200, ms: 10_000, avgMs: 10_000, avgTokens: 100 });
  expect(s.background).toMatchObject({ runs: 1, ms: 30_000 });
  expect(s.schedule).toMatchObject({ runs: 1, avgMs: null });
  expect(s.all).toMatchObject({ runs: 4, tokens: 215, ms: 40_000 });
});

it("formatta le durate senza mai mostrare 60 secondi", () => {
  expect([4_230, 59_960, 65_000, 3_599_900, 3_720_000].map(formatDuration)).toEqual([
    "4.2s",
    "1m 00s",
    "1m 05s",
    "1h 00m",
    "1h 02m",
  ]);
});

it("i totali restano solo sull'ultima bolla del turno", () => {
  const stats = { ms: 1, input: 2, output: 3 };
  const msgs = [{ id: "old", stats }, { id: "a", stats }, { id: "b" }] as LocalMessage[];
  const out = withTurnStats(msgs, ["a", "b"], { ...stats, ms: 9 });
  expect(out.map((m) => m.stats?.ms)).toEqual([1, undefined, 9]);
});
