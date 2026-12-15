import { describe, expect, it } from "vitest";
import { CONNECTABLE_INTEGRATIONS } from "./integrations";
import it_ from "./i18n/locales/it";

// Il numero di integrazioni scritto nei testi pubblici deve restare quello reale.
describe("integration count in public copy", () => {
  it("matches the connectable integrations", () => {
    const n = CONNECTABLE_INTEGRATIONS.filter((i) => i.available).length;
    const faq = JSON.stringify(it_.faq);
    expect(faq).toContain(`(${n} in tutto)`);
  });
});
