import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { isPublicPath } from "@/lib/public-paths";
import { isLocalizablePath, localizePath, splitLocalePath } from "./locale-paths";

describe("indirizzi per lingua", () => {
  it("traduce i link pubblici e lascia stare gli altri", () => {
    expect(localizePath("/", "it")).toBe("/it");
    expect(localizePath("/#pricing", "it")).toBe("/it#pricing");
    expect(localizePath("/agents?q=a/b", "fr")).toBe("/fr/agents?q=a/b");
    expect(localizePath("/it/plans", "de")).toBe("/de/plans");
    expect(localizePath("/it", "en")).toBe("/");
    expect(localizePath("/it/plans", "ja")).toBe("/plans");
    expect(localizePath("/skills/copy-ads", "it")).toBe("/it/skills/copy-ads");
    // Le guide esistono solo in inglese e italiano.
    expect(localizePath("/guides", "it")).toBe("/it/guides");
    expect(localizePath("/it/guides", "de")).toBe("/guides");
    for (const href of ["/dashboard", "/docs/chat", "/agents/x/settings", "/cli/auth", "https://example.com/plans", "mailto:a@b.c", "#faq"])
      expect(localizePath(href, "it")).toBe(href);
  });

  it("non riconosce prefissi su pagine private o lingue senza indirizzo", () => {
    expect(splitLocalePath("/it/agents/support-agent")).toEqual({ locale: "it", path: "/agents/support-agent" });
    for (const path of ["/it/dashboard", "/it/agents/x/deploy", "/ja/plans", "/en/plans", "/de/guides", "/it/it/plans", "/it/api/user/owned"])
      expect(splitLocalePath(path)).toBeNull();
  });

  it("ogni versione nella sitemap rimanda a tutte le altre, e sono tutte pubbliche", () => {
    const entries = sitemap();
    const urls = new Set(entries.map((e) => e.url));
    expect(urls.size).toBe(entries.length);
    const translated = entries.filter((e) => e.alternates);
    expect(translated.length).toBeGreaterThan(0);
    for (const { url, alternates } of translated) {
      const languages = Object.values(alternates!.languages!);
      expect(languages).toContain(url);
      for (const other of languages) expect(urls).toContain(other);
    }
    for (const { url } of entries) {
      const path = new URL(url).pathname;
      if (isLocalizablePath(path)) expect(isPublicPath(path)).toBe(true);
    }
  });
});
