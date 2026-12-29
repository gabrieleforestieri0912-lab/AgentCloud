import { beforeEach, describe, expect, it, vi } from "vitest";
import { publicFetch } from "@/lib/integrations/public-fetch";
import { fetchSiteLogo, siteIconUrls } from "./site-logo";

vi.mock("@/lib/integrations/public-fetch", () => ({ publicFetch: vi.fn() }));

const serve = (pages: Record<string, () => Response>) =>
  vi.mocked(publicFetch).mockImplementation(async (url) => pages[String(url)]?.() ?? new Response("", { status: 404 }));
const image = (type: string) => () => new Response("img", { headers: { "content-type": type } });

describe("logo del sito", () => {
  beforeEach(() => {
    vi.mocked(publicFetch).mockReset();
  });

  it("ordina le icone dalla più nitida e chiude con /favicon.ico", () => {
    const html = `<link rel="stylesheet" href="/a.css"><link rel="mask-icon" href="/mask.svg">
      <!-- <link rel="icon" href="/vecchia.png"> --><link rel="shortcut icon" href="small.png?a=1&amp;b=2">
      <link href='/apple.png' rel='apple-touch-icon'><link rel=icon sizes=512x512 href=//cdn.it/big.png>
      <link rel="icon" href="data:image/png;base64,AA">`;
    expect(siteIconUrls(html, "https://negozio.it/it/")).toEqual([
      "https://cdn.it/big.png",
      "https://negozio.it/apple.png",
      "https://negozio.it/it/small.png?a=1&b=2",
      "https://negozio.it/favicon.ico",
    ]);
  });

  it("segue il redirect su www e salta le icone che non sono immagini", async () => {
    serve({
      "https://negozio.it/": () => new Response(null, { status: 301, headers: { location: "https://www.negozio.it/" } }),
      "https://www.negozio.it/": () => new Response(`<link rel="icon" href="/x.png">`),
      "https://www.negozio.it/x.png": () => new Response("<html>", { headers: { "content-type": "text/html" } }),
      "https://www.negozio.it/favicon.ico": image("application/octet-stream"),
    });
    expect((await fetchSiteLogo("https://negozio.it/"))?.type).toBe("image/x-icon");
  });

  it("null se il sito non ha un logo o non risponde", async () => {
    serve({ "https://negozio.it/": () => new Response("<html></html>") });
    expect(await fetchSiteLogo("https://negozio.it/")).toBeNull();
    vi.mocked(publicFetch).mockRejectedValue(new Error("rete"));
    expect(await fetchSiteLogo("https://negozio.it/")).toBeNull();
  });
});
