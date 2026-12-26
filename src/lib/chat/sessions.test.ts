import { afterEach, describe, expect, it, vi } from "vitest";
import type { LocalConversation } from "@/components/chat/chat-model";
import { listSessions, otherSessions, runSessionTool, sessionStatus, sessionTranscript, withSessionOrigin } from "./sessions";

const conv = (id: string, extra: Partial<LocalConversation> = {}): LocalConversation => ({
  id,
  title: `Chat ${id}`,
  created_at: "2026-01-01T00:00:00Z",
  messages: [
    { id: `${id}1`, role: "user", content: "preventivo per Rossi", created_at: "2026-01-01T00:00:00Z" },
    { id: `${id}2`, role: "assistant", content: "Totale 100 euro", created_at: "2026-01-02T00:00:00Z" },
  ],
  ...extra,
});
const describeAll = () => ({ agent: "Assistente", status: null });

describe("altre chat", () => {
  it("nasconde la chat attuale, le Ghost, le eliminate e le vuote", () => {
    const all = [conv("a"), conv("b"), conv("c", { ephemeral: true }), conv("d", { deleted_at: "x" }), conv("e", { messages: [] })];
    expect(otherSessions(all, "a").map((c) => c.id)).toEqual(["b"]);
  });

  it("cerca in titoli e messaggi", () => {
    expect(listSessions([conv("a")], "rossi totale", describeAll)).toContain('id a: "Chat a"');
    expect(listSessions([conv("a")], "bianchi", describeAll)).toContain("No other chat");
  });

  it("la trascrizione tiene la fine e accorcia i file", () => {
    const long = conv("a", {
      messages: [
        ...Array.from({ length: 20 }, (_, i) => ({ id: `${i}`, role: "user" as const, content: `${i} ${"x".repeat(3000)}`, created_at: "" })),
        { id: "z", role: "assistant", content: `ok <agentcloud_file id="a" name="a.md">${"y".repeat(5000)}</agentcloud_file> fine`, created_at: "" },
      ],
    });
    const text = sessionTranscript(long);
    expect(text.length).toBeLessThan(21_000);
    expect(text).toContain("fine");
    expect(text).toContain("earlier messages omitted");
    expect(text).not.toContain("y".repeat(2000));
  });

  it("un messaggio da un'altra chat dichiara la provenienza", () => {
    expect(withSessionOrigin("ciao", undefined)).toBe("ciao");
    expect(withSessionOrigin("ciao", { id: "a", title: "Sito" })).toMatch(/chat "Sito"[^]*\nciao/);
  });
});

describe("pallino della chat", () => {
  it("arancione vince su bianco, verde solo a lavoro finito", () => {
    expect(sessionStatus(conv("a"), false, false)).toBeNull();
    expect(sessionStatus(conv("a"), true, false)).toBe("running");
    expect(sessionStatus(conv("a"), true, true)).toBe("waiting");
    expect(sessionStatus(conv("a", { finished: true }), false, false)).toBe("done");
    const asking = conv("a", { finished: true });
    asking.messages[1].questions = [];
    expect(sessionStatus(asking, false, false)).toBe("waiting");
    asking.messages.push({ id: "3", role: "user", content: "scrivo io", created_at: "" });
    expect(sessionStatus(asking, false, false)).toBe("done");
  });
});

describe("messaggio a un'altra chat", () => {
  afterEach(() => void vi.useRealTimers());

  function setup(answer: string | null, awaits = false) {
    vi.useFakeTimers();
    const all = [conv("a"), conv("b")];
    let running = false;
    const sent: unknown[] = [];
    const host = {
      fromId: "a",
      conversations: () => all,
      isRunning: () => running,
      awaitsApproval: () => awaits && !running,
      isQueued: () => false,
      submit: (id: string, message: string, origin: { id?: string }) => {
        sent.push([id, message, origin]);
        running = true;
        all[1].messages.push({ id: origin.id!, role: "user", content: message, created_at: "" });
        setTimeout(() => {
          if (answer) all[1].messages.push({ id: "r", role: "assistant", content: answer, created_at: "" });
          running = false;
        }, 5000);
      },
      agentName: () => "Assistente",
      stopped: () => false,
    };
    return { host, sent };
  }

  it("aspetta la risposta e la riporta, dichiarando da dove viene il messaggio", async () => {
    const { host, sent } = setup("Il totale è 100");
    const result = runSessionTool("sessions_send", { id: "b", message: " quanto? " }, host);
    await vi.advanceTimersByTimeAsync(7000);
    expect(await result).toContain("Il totale è 100");
    expect(sent).toEqual([["b", "quanto?", expect.objectContaining({ fromSession: { id: "a", title: "Chat a" } })]]);
  });

  it("dice se l'altra chat aspetta l'utente o si è fermata; non scrive a chat inesistenti", async () => {
    const waiting = runSessionTool("sessions_send", { id: "b", message: "x" }, setup(null, true).host);
    await vi.advanceTimersByTimeAsync(7000);
    expect(await waiting).toContain("approval");
    const stopped = runSessionTool("sessions_send", { id: "b", message: "x" }, setup(null).host);
    await vi.advanceTimersByTimeAsync(7000);
    expect(await stopped).toContain("without an answer");
    const { host, sent } = setup("ok");
    expect(await runSessionTool("sessions_send", { id: "a", message: "x" }, host)).toContain("No chat");
    expect(sent).toEqual([]);
  });
});
