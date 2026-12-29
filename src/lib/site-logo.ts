import { publicFetch } from "@/lib/integrations/public-fetch";

/** Logo di un sito, come lo trova il browser: le icone dichiarate nella pagina, poi /favicon.ico. Server-only. */

const MAX_BYTES = 1_000_000;
const MAX_REDIRECTS = 4;
const MAX_ICONS = 4;
const TIMEOUT_MS = 10_000;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36";

function attribute(tag: string, name: string): string {
  const m = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i").exec(tag);
  return (m?.[1] ?? m?.[2] ?? m?.[3] ?? "").trim().replace(/&amp;/gi, "&");
}

/** Indirizzi delle icone da provare, dalla più nitida; per ultima /favicon.ico. */
export function siteIconUrls(html: string, pageUrl: string): string[] {
  const icons: { url: string; size: number }[] = [];
  for (const [tag] of html.replace(/<!--[\s\S]*?-->/g, "").matchAll(/<link\s[^>]*>/gi)) {
    const rel = attribute(tag, "rel").toLowerCase().split(/\s+/);
    const apple = rel.some((r) => r.startsWith("apple-touch-icon"));
    const href = attribute(tag, "href");
    if (!href || (!apple && !rel.includes("icon"))) continue;
    let url: URL;
    try {
      url = new URL(href, pageUrl);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(url.protocol)) continue;
    const sizes = attribute(tag, "sizes");
    const vector = sizes === "any" || url.pathname.endsWith(".svg");
    icons.push({ url: url.href, size: vector ? 1000 : parseInt(sizes, 10) || (apple ? 180 : 16) });
  }
  const best = icons.sort((a, b) => b.size - a.size).slice(0, MAX_ICONS).map((i) => i.url);
  return [...new Set([...best, new URL("/favicon.ico", pageUrl).href])];
}

/** Segue i redirect anche verso altri domini (sito.it → www.sito.it): nessuna credenziale in viaggio. */
async function get(address: string, signal: AbortSignal): Promise<{ res: Response; url: string }> {
  let url = address;
  for (let hop = 0; ; hop++) {
    const res = await publicFetch(url, { redirect: "manual", signal, headers: { "User-Agent": USER_AGENT } });
    const location = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
    if (!location || hop === MAX_REDIRECTS) return { res, url };
    await res.body?.cancel();
    url = new URL(location, url).href;
  }
}

async function read(res: Response): Promise<{ bytes: Buffer<ArrayBuffer>; truncated: boolean }> {
  const chunks: Uint8Array[] = [];
  let size = 0;
  const reader = res.body?.getReader();
  while (reader) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BYTES) {
      await reader.cancel().catch(() => {});
      return { bytes: Buffer.concat(chunks), truncated: true };
    }
    chunks.push(value);
  }
  return { bytes: Buffer.concat(chunks), truncated: false };
}

export async function fetchSiteLogo(website: string): Promise<{ bytes: Buffer<ArrayBuffer>; type: string } | null> {
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  let html = "";
  let pageUrl = website;
  try {
    const page = await get(website, signal);
    pageUrl = page.url;
    if (page.res.ok) html = (await read(page.res)).bytes.toString("utf8");
    else await page.res.body?.cancel();
  } catch {
    // Pagina illeggibile: resta da provare /favicon.ico.
  }
  for (const icon of siteIconUrls(html, pageUrl)) {
    try {
      const { res, url } = await get(icon, signal);
      let type = (res.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
      // Molti server non conoscono .ico e lo mandano come file generico.
      if ((!type || type === "application/octet-stream") && new URL(url).pathname.endsWith(".ico")) type = "image/x-icon";
      if (!res.ok || !type.startsWith("image/")) {
        await res.body?.cancel();
        continue;
      }
      const { bytes, truncated } = await read(res);
      if (bytes.byteLength && !truncated) return { bytes, type };
    } catch {
      // Icona irraggiungibile: si prova la successiva.
    }
  }
  return null;
}
