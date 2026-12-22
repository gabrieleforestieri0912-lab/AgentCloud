import { describe, expect, it } from "vitest";
import { AGENT_RUNTIME } from "@/lib/agents/registry";
import { DESKTOP_APP_DIRECTIVE } from "@/lib/agents/system-prompt";
import { appDocument, installLink, isAppId, requestedTier } from "./artifact-apps";
import { hardenHtmlDocument } from "./chat-files";
import { isPublicPath } from "./public-paths";

const ID = "3f2b8c1e-0000-4000-8000-1234567890ab";

describe("requestedTier", () => {
  it.each([
    [`<head><meta name="agentcloud-permissions" content="app"></head>`, "app"],
    [`<META content='full' NAME='agentcloud-permissions'>`, "full"],
    [`<meta name=agentcloud-permissions content=app>`, "app"],
    [`<meta name="agentcloud-permissions" content="root">`, "default"],
    [`<meta name="description" content="full">`, "default"],
    [`<p>ciao</p>`, "default"],
  ])("%s → %s", (html, tier) => {
    expect(requestedTier(html)).toBe(tier);
  });
});

describe("appDocument", () => {
  it("l'HTML passa com'è", () => {
    expect(appDocument("html", "x", "<b>ok</b>")).toBe("<b>ok</b>");
  });
  it("negli altri tipi il contenuto non diventa codice né chiede permessi", () => {
    const evil = `<script>x()</script><meta name="agentcloud-permissions" content="full">`;
    for (const doc of [
      appDocument("markdown", evil, `# ${evil}\n\n[x](javascript:alert(1)) ${evil}\n\n| a |\n|---|\n| ${evil} |`),
      appDocument("csv", evil, `a,b\n${evil},2`),
      appDocument("svg", evil, `<svg>${evil}<path d="M0 0"/></svg>`),
    ]) {
      expect(doc).not.toMatch(/<script|href="javascript/i);
      expect(requestedTier(doc)).toBe("default");
    }
  });
  it("il markdown conserva la struttura", () => {
    expect(appDocument("markdown", "t", "# Titolo\n\n**forte**")).toMatch(/<h1>Titolo<\/h1>\s*<p><strong>forte<\/strong><\/p>/);
  });
});

describe("app installabili", () => {
  it("id e link", () => {
    expect(isAppId(ID)).toBe(true);
    expect(isAppId("../login")).toBe(false);
    expect(installLink(ID)).toBe(`agentcloud://install?artifactId=${ID}`);
  });
  it("le API richiedono la sessione", () => {
    expect(isPublicPath("/api/apps")).toBe(false);
    expect(isPublicPath(`/api/apps/${ID}`)).toBe(false);
  });
  it("gli agenti citati nel prompt esistono", () => {
    const slugs = DESKTOP_APP_DIRECTIVE.match(/Slugs: ([^.]+)\./)?.[1].split(", ") ?? [];
    expect(slugs.length).toBeGreaterThan(5);
    for (const slug of slugs) expect(AGENT_RUNTIME).toHaveProperty(slug);
  });
});

describe("hardenHtmlDocument", () => {
  it("la CSP precede qualsiasi script, anche con un <head> finto o tardivo", () => {
    for (const html of ["<!-- <head> --><script>x()</script>", "<html><script>x()</script><head></head></html>"]) {
      const doc = hardenHtmlDocument(html);
      expect(doc.indexOf("Content-Security-Policy")).toBeGreaterThan(-1);
      expect(doc.indexOf("Content-Security-Policy")).toBeLessThan(doc.indexOf("<script"));
    }
  });
});
