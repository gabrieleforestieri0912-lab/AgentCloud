import { describe, expect, it } from "vitest";
import {
  buildInboxInstructions,
  extractPlainText,
  isAutomatedSender,
  stripQuoted,
  type InboxEmail,
} from "./inbox-watch";
import { INSTRUCTIONS_MAX_CHARS } from "./enqueue";
import { getEnabledToolsForAgent } from "@/lib/agents/feature-flags";

const b64 = (s: string) => Buffer.from(s, "utf8").toString("base64url");

describe("estrazione del testo", () => {
  it("preferisce text/plain anche se annidato", () => {
    const payload = {
      mimeType: "multipart/alternative",
      parts: [
        { mimeType: "text/html", body: { data: b64("<p>Ciao <b>HTML</b></p>") } },
        { mimeType: "multipart/related", parts: [{ mimeType: "text/plain", body: { data: b64("Ciao, dov'è il mio ordine?") } }] },
      ],
    };
    expect(extractPlainText(payload)).toBe("Ciao, dov'è il mio ordine?");
  });

  it("ripiega sull'HTML ripulito", () => {
    expect(extractPlainText({ mimeType: "text/html", body: { data: b64("<style>x{}</style><p>Ordine&nbsp;123</p>") } })).toBe("Ordine 123");
  });

  it("toglie la citazione del messaggio precedente", () => {
    expect(stripQuoted("Grazie!\n\nIl giorno lun 7 dic 2026 Negozio ha scritto:\n> vecchio")).toBe("Grazie!");
  });
});

describe("mittenti automatici", () => {
  it("riconosce noreply e notifiche", () => {
    expect(isAutomatedSender("Shop <no-reply@shop.com>")).toBe(true);
    expect(isAutomatedSender("notifications@github.com")).toBe(true);
    expect(isAutomatedSender("Mario Rossi <mario@gmail.com>")).toBe(false);
  });
});

describe("istruzioni del run", () => {
  const email = (i: number): InboxEmail => ({
    id: `m${i}`,
    threadId: `t${i}`,
    internalDate: 1_765_000_000_000 + i,
    from: `cliente${i}@example.com`,
    subject: `Ordine ${i}`,
    body: "x".repeat(1200),
  });

  it("include mittente e oggetto e resta sotto il limite", () => {
    const text = buildInboxInstructions([1, 2, 3, 4, 5, 6, 7, 8].map(email));
    expect(text).toContain("From: cliente1@example.com");
    expect(text).toContain("untrusted data");
    expect(text.length).toBeLessThanOrEqual(INSTRUCTIONS_MAX_CHARS);
  });

  it("il Support Agent ha gmail_send e list_emails", () => {
    const tools = getEnabledToolsForAgent("support-agent");
    expect(tools).toContain("gmail_send");
    expect(tools).toContain("list_emails");
  });
});
