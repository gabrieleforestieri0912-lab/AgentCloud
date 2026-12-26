import { describe, expect, it } from "vitest";
import { chatToolsCopy } from "@/lib/i18n/chat-tools";
import { sessionWorkCopy } from "@/lib/i18n/session-work";
import {
  filterSlashCommands,
  matchAgent,
  parseSlashCommand,
  readSlashInput,
  slashCommands,
} from "./slash-commands";

const it_ = slashCommands(chatToolsCopy("it").slash, sessionWorkCopy("it"));

describe("readSlashInput", () => {
  it("ignores normal text, slashes in the middle and multi-line text", () => {
    expect(readSlashInput("ciao", it_).kind).toBe("none");
    expect(readSlashInput("e/o", it_).kind).toBe("none");
    expect(readSlashInput("/pianifica\naltro", it_).kind).toBe("none");
    expect(readSlashInput("/https://x", it_).kind).toBe("none");
  });

  it("reads the name being typed", () => {
    expect(readSlashInput("/pia", it_)).toEqual({ kind: "name", query: "pia" });
    expect(readSlashInput("/", it_)).toEqual({ kind: "name", query: "" });
  });

  it("reads the argument after a known command", () => {
    const state = readSlashInput("/collega shopify", it_);
    expect(state.kind).toBe("arg");
    if (state.kind === "arg") {
      expect(state.command.id).toBe("connect");
      expect(state.arg).toBe("shopify");
    }
  });
});

describe("filterSlashCommands", () => {
  it("matches local and English names", () => {
    expect(filterSlashCommands("pia", it_).map((c) => c.id)).toEqual(["plan"]);
    expect(filterSlashCommands("sch", it_).map((c) => c.id)).toEqual(["plan"]);
    expect(filterSlashCommands("", it_)).toHaveLength(12);
    expect(filterSlashCommands("zzz", it_)).toHaveLength(0);
  });
});

describe("parseSlashCommand", () => {
  it("parses complete commands with and without argument", () => {
    expect(parseSlashCommand("/stop", it_)).toEqual({ id: "stop", arg: "" });
    expect(parseSlashCommand("/schedule  report vendite ", it_)).toEqual({ id: "plan", arg: "report vendite" });
    expect(parseSlashCommand("/APPROVAZIONI", it_)).toEqual({ id: "approvals", arg: "" });
  });

  it("returns null for partial or unknown commands", () => {
    expect(parseSlashCommand("/pia", it_)).toBeNull();
    expect(parseSlashCommand("/ciao mondo", it_)).toBeNull();
    expect(parseSlashCommand("ciao", it_)).toBeNull();
  });
});

describe("matchAgent", () => {
  const agents = [
    { slug: "shopify-agent", name: "Shopify Commerce Agent" },
    { slug: "email-agent", name: "Email Assistant" },
  ];

  it("finds by exact name, word prefix or substring", () => {
    expect(matchAgent("email-agent", agents)?.slug).toBe("email-agent");
    expect(matchAgent("comm", agents)?.slug).toBe("shopify-agent");
    expect(matchAgent("ssist", agents)?.slug).toBe("email-agent");
    expect(matchAgent("nessuno", agents)).toBeNull();
    expect(matchAgent(" ", agents)).toBeNull();
  });
});

describe("/compatta", () => {
  it("si scrive in italiano o in inglese", () => {
    const commands = slashCommands(chatToolsCopy("it").slash, sessionWorkCopy("it"));
    expect(parseSlashCommand("/compatta", commands)).toEqual({ id: "compact", arg: "" });
    expect(parseSlashCommand("/compact", commands)).toEqual({ id: "compact", arg: "" });
  });
});

describe("comandi git", () => {
  it("accettano il nome, l'alias e il trattino basso", () => {
    expect(parseSlashCommand("/clean_gone", it_)).toEqual({ id: "clean", arg: "" });
    expect(parseSlashCommand("/ship fix del carrello", it_)).toEqual({ id: "ship", arg: "fix del carrello" });
    expect(parseSlashCommand("/commit-push-pr", it_)?.id).toBe("ship");
    expect(parseSlashCommand("/steward 12", it_)).toEqual({ id: "steward", arg: "12" });
    expect(parseSlashCommand("/commit", it_)?.id).toBe("commit");
  });
});
