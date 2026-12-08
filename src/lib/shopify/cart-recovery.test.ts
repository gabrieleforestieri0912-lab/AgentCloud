import { describe, expect, it } from "vitest";
import {
  buildRawEmail,
  encodeMimeHeader,
  generateRecoveryCode,
  isContactable,
  parseAbandonedCheckouts,
  recoveryLink,
  renderTemplate,
} from "./cart-recovery";
import { summarizeToolInput } from "@/lib/agent-activity";
import { toolRequiresConfirmation } from "@/lib/agents/tool-confirmation";
import { SIDE_EFFECT_TOOLS } from "@/lib/agents/autonomy";

const sample = {
  checkouts: [
    {
      id: 101,
      email: "Mario@Example.com",
      created_at: "2026-12-01T10:00:00Z",
      completed_at: null,
      abandoned_checkout_url: "https://shop.example.com/12345/checkouts/abc/recover?key=xyz",
      total_price: "59.90",
      currency: "EUR",
      buyer_accepts_marketing: true,
      customer: { first_name: "Mario" },
      line_items: [{ title: "Felpa", quantity: 2 }],
    },
    {
      id: 102,
      email: "anna@example.com",
      created_at: "2026-12-01T11:00:00Z",
      abandoned_checkout_url: "https://shop.example.com/x",
      total_price: "20.00",
      buyer_accepts_marketing: false,
      line_items: [],
    },
    { id: 103, email: "done@example.com", completed_at: "2026-12-01T12:00:00Z" },
  ],
};

describe("parseAbandonedCheckouts", () => {
  it("normalizza e scarta i checkout completati", () => {
    const list = parseAbandonedCheckouts(sample);
    expect(list.map((c) => c.id)).toEqual(["101", "102"]);
    expect(list[0]).toMatchObject({
      email: "mario@example.com",
      firstName: "Mario",
      acceptsMarketing: true,
      total: "59.90",
      items: [{ title: "Felpa", quantity: 2 }],
    });
  });

  it("tollera risposte vuote o malformate", () => {
    expect(parseAbandonedCheckouts(null)).toEqual([]);
    expect(parseAbandonedCheckouts({ checkouts: "x" })).toEqual([]);
  });
});

describe("isContactable", () => {
  it("richiede consenso marketing, email e link", () => {
    const [mario, anna] = parseAbandonedCheckouts(sample);
    expect(isContactable(mario)).toBe(true);
    expect(isContactable(anna)).toBe(false);
    expect(isContactable({ ...mario, email: null })).toBe(false);
  });
});

describe("recoveryLink", () => {
  it("passa da /discount/<codice> e reindirizza al checkout recuperato", () => {
    const link = recoveryLink(
      "shop.myshopify.com",
      "https://shop.example.com/12345/checkouts/abc/recover?key=xyz",
      "BACK-ABC234",
    );
    expect(link).toBe(
      "https://shop.myshopify.com/discount/BACK-ABC234?redirect=%2F12345%2Fcheckouts%2Fabc%2Frecover%3Fkey%3Dxyz",
    );
  });

  it("senza codice restituisce il link originale", () => {
    expect(recoveryLink("shop.myshopify.com", "https://a.b/c", null)).toBe("https://a.b/c");
  });
});

describe("generateRecoveryCode", () => {
  it("produce codici leggibili e diversi", () => {
    const codes = new Set(Array.from({ length: 50 }, () => generateRecoveryCode()));
    expect(codes.size).toBe(50);
    for (const c of codes) expect(c).toMatch(/^BACK-[A-HJ-NP-Z2-9]{6}$/);
  });
});

describe("template ed email", () => {
  it("sostituisce i segnaposto noti e lascia visibili gli altri", () => {
    expect(renderTemplate("Ciao {first_name}, {code} {unknown}", { first_name: "Mario", code: "X" })).toBe(
      "Ciao Mario, X {unknown}",
    );
  });

  it("codifica l'oggetto non ASCII e il corpo in UTF-8", () => {
    expect(encodeMimeHeader("Hello")).toBe("Hello");
    expect(encodeMimeHeader("Il tuo carrello è qui")).toMatch(/^=\?UTF-8\?B\?.+\?=$/);
    const raw = buildRawEmail("a@b.it", "Città", "Perché sì");
    const decoded = Buffer.from(raw.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8");
    expect(decoded).toContain("To: a@b.it");
    expect(decoded).toContain("Content-Transfer-Encoding: base64");
    expect(decoded).toContain(Buffer.from("Perché sì", "utf8").toString("base64"));
  });
});

describe("approvazione dell'invio a gruppo", () => {
  it("cart_recovery_send e le email esterne chiedono sempre conferma, in chat e in background", () => {
    for (const tool of ["cart_recovery_send", "gmail_send", "quote_send_email", "finance_send_reminder"]) {
      expect(toolRequiresConfirmation(tool), tool).toBe(true);
    }
    expect(SIDE_EFFECT_TOOLS.has("cart_recovery_send")).toBe(true);
  });

  it("il riepilogo mostra destinatari, sconto e oggetto", () => {
    expect(
      summarizeToolInput({
        checkout_ids: ["1", "2", "3"],
        discount_percent: 10,
        expires_days: 7,
        subject: "Hai dimenticato qualcosa",
      }),
    ).toBe("×3 · −10% · 7d · “Hai dimenticato qualcosa”");
  });
});
