import { describe, expect, it } from "vitest";
import { SHOPIFY_LAUNCH_CONFIG } from "@/lib/agents/feature-flags";
import { DEFAULT_BASIC_AGENTS } from "@/lib/billing/basic-agents";
import { parseCheckoutMetadata, resolveCheckoutAgents } from "./webhook-helpers";

// Metadata come li scrive /api/billing/payment-link per i piani della pagina prezzi.
const planCheckout = (tier: string) => ({
  plan_id: `shopify-${tier}`,
  vertical: "shopify",
  tokens: "5000000",
  page_vertical: "store",
  source: "agentcloud",
  user_id: "user-1",
});

describe("checkout dei piani dalla pagina prezzi", () => {
  it.each(["growth", "scale"])("il piano %s attiva tutti gli agenti", (tier) => {
    const info = parseCheckoutMetadata(planCheckout(tier));
    const resolved = resolveCheckoutAgents(info);
    expect(resolved.agentIds).toEqual(SHOPIFY_LAUNCH_CONFIG.enabledAgents);
    expect(resolved.planId).toBe(`shopify-${tier}`);
    expect(resolved.vertical).toBe("shopify");
    expect(info.tokens).toBe(5_000_000);
  });

  it("il Basic attiva solo i 3 agenti scelti, senza perdere il piano", () => {
    const resolved = resolveCheckoutAgents(
      parseCheckoutMetadata({
        ...planCheckout("starter"),
        agent_ids: "copywriter,seo-agent,support-agent",
      }),
    );
    expect(resolved.agentIds).toEqual(["copywriter", "seo-agent", "support-agent"]);
    expect(resolved.planId).toBe("shopify-starter");
    expect(resolved.vertical).toBe("shopify");
  });

  it("il Basic senza una scelta valida attiva i tre agenti di default", () => {
    for (const agent_ids of [undefined, "copywriter", "copywriter,seo-agent,not-an-agent"]) {
      const resolved = resolveCheckoutAgents(
        parseCheckoutMetadata({ ...planCheckout("starter"), ...(agent_ids ? { agent_ids } : {}) }),
      );
      expect(resolved.agentIds).toEqual(DEFAULT_BASIC_AGENTS);
      expect(resolved.planId).toBe("shopify-starter");
    }
  });

  it("non attiva nulla per un tier sconosciuto", () => {
    const resolved = resolveCheckoutAgents(parseCheckoutMetadata(planCheckout("platinum")));
    expect(resolved.agentIds).toEqual([]);
  });

  it("non attiva nulla con il verticale della pagina al posto di quello di lancio", () => {
    // Era il bug: la route scriveva vertical=store e il webhook lo scartava.
    const resolved = resolveCheckoutAgents(
      parseCheckoutMetadata({ plan_id: "growth", vertical: "store", source: "agentcloud" }),
    );
    expect(resolved.agentIds).toEqual([]);
  });
});
