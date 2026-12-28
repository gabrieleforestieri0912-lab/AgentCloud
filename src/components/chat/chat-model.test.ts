import { describe, expect, it } from "vitest";
import {
  extractCartSlugs,
  extractDisconnectedProviders,
  forkConversation,
  getConvTitle,
  hasAutoTitle,
  lastAgentSlugFor,
  stripCartMarkers,
  stripDisconnectedMarkers,
  type LocalConversation,
  type LocalMessage,
  insertBeforeQueued,
  mergeIntoMessage,
} from "./chat-model";

const msg = (over: Partial<LocalMessage>): LocalMessage => ({
  id: "m",
  role: "user",
  content: "",
  created_at: "2026-01-01T00:00:00Z",
  ...over,
});

describe("marcatori carrello", () => {
  it("estrae gli slug dai marcatori e dal JSON, senza duplicati e in minuscolo", () => {
    const text =
      'Fatto [[CART:Shopify-Agent]] e [[CART:shopify-agent]] {"type":"cart_added","agent_slug":"lead-capture"}';
    expect(extractCartSlugs(text)).toEqual(["shopify-agent", "lead-capture"]);
  });

  it("rimuove i marcatori dal testo mostrato", () => {
    expect(stripCartMarkers('Ok [[CART:a]] {"type":"cart_added","agent_slug":"b"}')).toBe("Ok");
  });
});

describe("marcatori connettori scollegati", () => {
  it("estrae i provider dai marcatori e dal JSON", () => {
    const text = '[[DISCONNECTED:Gmail]] {"type":"integration_disconnected","provider":"slack"}';
    expect(extractDisconnectedProviders(text)).toEqual(["gmail", "slack"]);
  });

  it("rimuove i marcatori dal testo mostrato", () => {
    expect(stripDisconnectedMarkers("Ricollega [[DISCONNECTED:gmail]]")).toBe("Ricollega");
  });
});

describe("getConvTitle", () => {
  it("usa il primo messaggio utente, troncato a 36 caratteri", () => {
    const long = "a".repeat(40);
    expect(getConvTitle([msg({ role: "assistant", content: "x" }), msg({ content: long })], "Nuova")).toBe(
      "a".repeat(36) + "...",
    );
  });

  it("ricade sul fallback senza messaggi utente", () => {
    expect(getConvTitle([], "Nuova chat")).toBe("Nuova chat");
  });
});

describe("hasAutoTitle", () => {
  it("distingue il titolo provvisorio da uno generato o scelto a mano", () => {
    const messages = [msg({ content: "ciao vorrei capire come aumentare le vendite a gennaio" })];
    expect(hasAutoTitle({ title: "Nuova chat", messages }, "Nuova chat")).toBe(true);
    expect(hasAutoTitle({ title: getConvTitle(messages, "Nuova chat"), messages }, "Nuova chat")).toBe(true);
    expect(hasAutoTitle({ title: "Vendite di gennaio", messages }, "Nuova chat")).toBe(false);
  });
});

describe("lastAgentSlugFor", () => {
  const conv = (messages: LocalMessage[], agentSlugs?: string[]): LocalConversation => ({
    id: "c",
    title: "t",
    created_at: "2026-01-01T00:00:00Z",
    messages,
    agentSlugs,
  });

  it("prende l'agente dell'ultima bolla che ne ha uno", () => {
    const c = conv([
      msg({ role: "assistant", agentSlug: "a" }),
      msg({ role: "assistant", agentSlug: "b" }),
      msg({ role: "user" }),
    ]);
    expect(lastAgentSlugFor(c)).toBe("b");
  });

  it("in una chat vuota torna l'agente selezionato", () => {
    expect(lastAgentSlugFor(conv([], ["seller"]))).toBe("seller");
  });
});

describe("messaggi in coda", () => {
  const msg = (id: string, role: "user" | "assistant" = "user") => ({ id, role, content: id, created_at: "" });

  it("la risposta entra sopra le bolle ancora in coda", () => {
    const list = [msg("u1"), msg("u2")];
    const ids = (queued: string[]) => insertBeforeQueued(list, msg("a1", "assistant"), new Set(queued)).map((m) => m.id);
    expect(ids(["u2"])).toEqual(["u1", "a1", "u2"]);
    expect(ids([])).toEqual(["u1", "u2", "a1"]);
  });

  it("i messaggi collegati confluiscono in quello iniziale", () => {
    const merged = mergeIntoMessage([msg("u1"), msg("a1", "assistant"), msg("u2"), msg("u3")], "u1", ["u2"]);
    expect(merged.map((m) => m.content)).toEqual(["u1\n\nu2", "a1", "u3"]);
  });
});

describe("biforcazione", () => {
  const conv: LocalConversation = {
    id: "c",
    title: "Prezzi",
    created_at: "2026-01-01T00:00:00Z",
    agentSlugs: ["a"],
    projectId: "p",
    pinned: true,
    shareToken: "t",
    github: { owner: "o", repo: "r", at: 0 },
    messages: [
      msg({ id: "1", content: "domanda" }),
      msg({ id: "2", role: "assistant", content: "risposta" }),
      msg({ id: "3", content: "altra" }),
      msg({ id: "4", role: "assistant", content: "fine" }),
    ],
  };
  const texts = (c: LocalConversation | null) => c?.messages.map((m) => m.content);

  it("da una risposta la comprende, da un messaggio dell'utente si ferma prima", () => {
    expect(texts(forkConversation(conv, "2", "Nuova", []))).toEqual(["domanda", "risposta"]);
    expect(texts(forkConversation(conv, "3", "Nuova", []))).toEqual(["domanda", "risposta"]);
    expect(forkConversation(conv, "1", "Nuova", [])).toMatchObject({ title: "Nuova", messages: [] });
    expect(forkConversation(conv, "x", "Nuova", [])).toBeNull();
  });

  it("ha id e titolo propri e non eredita link condiviso e pull request", () => {
    const fork = forkConversation({ ...conv, title: "Prezzi (2)" }, "4", "Nuova", ["Prezzi", "Prezzi (2)"])!;
    expect(fork.title).toBe("Prezzi (3)");
    expect(fork).toMatchObject({ agentSlugs: ["a"], projectId: "p" });
    expect([fork.shareToken, fork.github, fork.pinned]).toEqual([undefined, undefined, undefined]);
    expect(fork.messages.some((m) => conv.messages.some((o) => o.id === m.id))).toBe(false);
  });
});
