import { describe, expect, it } from "vitest";
import {
  ASSISTANT_CONFIRM_KEY,
  ASSISTANT_DEFAULTS,
  ASSISTANT_REPLY_LANGUAGE_KEY,
  ASSISTANT_TONE_KEY,
  assistantPreferencesFrom,
  resolveReplyLocale,
  toneDirective,
} from "./assistant-preferences";
import { ruleRequiresConfirmation } from "./agents/assistant-confirmation";
import { isPreferenceKey } from "./preference-keys";

describe("assistantPreferencesFrom", () => {
  it("usa i default quando non c'è nulla di salvato", () => {
    expect(assistantPreferencesFrom({})).toEqual(ASSISTANT_DEFAULTS);
  });

  it("legge i valori validi e scarta quelli sconosciuti", () => {
    expect(
      assistantPreferencesFrom({
        [ASSISTANT_TONE_KEY]: "concise",
        [ASSISTANT_REPLY_LANGUAGE_KEY]: "de",
        [ASSISTANT_CONFIRM_KEY]: "nonsense",
      }),
    ).toEqual({ tone: "concise", replyLanguage: "de", confirm: "default" });
  });

  it("le chiavi sono ammesse dall'API delle preferenze", () => {
    for (const key of [ASSISTANT_TONE_KEY, ASSISTANT_REPLY_LANGUAGE_KEY, ASSISTANT_CONFIRM_KEY]) {
      expect(isPreferenceKey(key)).toBe(true);
    }
  });
});

describe("lingua e tono", () => {
  it("auto segue il rilevamento, una lingua scelta vince", () => {
    expect(resolveReplyLocale("auto", "en")).toBe("en");
    expect(resolveReplyLocale("fr", "en")).toBe("fr");
  });

  it("il tono automatico non aggiunge direttive", () => {
    expect(toneDirective("auto")).toBe("");
    expect(toneDirective("formal")).toMatch(/formal/i);
  });
});

describe("ruleRequiresConfirmation", () => {
  it("default non aggiunge conferme", () => {
    expect(ruleRequiresConfirmation("gmail_send", "default")).toBe(false);
  });

  it("external ferma le azioni verso l'esterno ma non la creazione di file", () => {
    expect(ruleRequiresConfirmation("gmail_send", "external")).toBe(true);
    expect(ruleRequiresConfirmation("shopify_create_product", "external")).toBe(true);
    expect(ruleRequiresConfirmation("create_artifact", "external")).toBe(false);
  });

  it("always ferma ogni azione con effetti, mai le letture", () => {
    expect(ruleRequiresConfirmation("create_artifact", "always")).toBe(true);
    expect(ruleRequiresConfirmation("web_search", "always")).toBe(false);
  });
});
