import http from "node:http";
import type { AddressInfo } from "node:net";
import { gzipSync } from "node:zlib";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const { dns, blocked } = vi.hoisted(() => ({ dns: { address: "127.0.0.1" }, blocked: { real: true } }));
vi.mock("node:dns", async (original) => {
  const actual = await original<typeof import("node:dns")>();
  const lookup = (_host: string, _options: unknown, cb: (e: null, a: { address: string; family: number }[]) => void) =>
    cb(null, [{ address: dns.address, family: 4 }]);
  return { ...actual, lookup, default: { ...actual, lookup } };
});
// Il server di prova sta su 127.0.0.1: dove serve raggiungerlo il blocco si spegne.
vi.mock("./safe-url", async (original) => {
  const actual = await original<typeof import("./safe-url")>();
  return { ...actual, isBlockedIp: (ip: string) => blocked.real && actual.isBlockedIp(ip) };
});

import { safeMcpFetch } from "@/lib/mcp/security";
import { fetchPage } from "@/lib/tools/web-fetch";
import { publicFetch } from "./public-fetch";

type Seen = { url?: string; method?: string; headers: http.IncomingHttpHeaders; body: string };
let seen: Seen[] = [];
let port = 0;
const server = http.createServer(async (req, res) => {
  let body = "";
  for await (const chunk of req) body += chunk;
  seen.push({ url: req.url, method: req.method, headers: req.headers, body });
  if (req.url === "/altrove") res.writeHead(302, { location: "http://altro.example/x" }).end();
  else if (req.url === "/spostata") res.writeHead(302, { location: "/pagina" }).end();
  else if (req.url === "/vuota") res.writeHead(204).end();
  else res.writeHead(200, { "content-type": "text/html", "content-encoding": "gzip" }).end(gzipSync("<title>T</title><p>Ciao</p>"));
});

beforeAll(async () => {
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  port = (server.address() as AddressInfo).port;
});
afterAll(() => {
  server.close();
});
beforeEach(() => {
  seen = [];
  blocked.real = true;
});

describe("publicFetch", () => {
  it("non si collega se il nome porta a un indirizzo interno", async () => {
    for (const address of ["127.0.0.1", "169.254.169.254", "10.0.0.1"]) {
      dns.address = address;
      await expect(publicFetch(`http://sito.example:${port}/pagina`)).rejects.toThrow(/not reachable/);
    }
    dns.address = "127.0.0.1";
    await expect(publicFetch(`http://127.0.0.1:${port}/pagina`)).rejects.toThrow(/not reachable/);
    await expect(publicFetch(`http://[::ffff:127.0.0.1]:${port}/pagina`)).rejects.toThrow(/not reachable/);
    expect(await fetchPage(`http://sito.example:${port}/pagina`)).toMatchObject({ ok: false });
    expect(seen).toEqual([]);
  });

  it("si comporta come fetch: corpo, header, compressione, risposta vuota", async () => {
    blocked.real = false;
    const res = await publicFetch(`http://sito.example:${port}/pagina`, {
      method: "POST",
      headers: new Headers({ authorization: "Bearer a" }),
      body: new URLSearchParams({ a: "è" }),
    });
    expect(await res.text()).toContain("Ciao");
    expect(seen[0]).toMatchObject({ method: "POST", body: "a=%C3%A8", headers: { authorization: "Bearer a", host: `sito.example:${port}` } });
    expect(seen[0].headers["content-type"]).toContain("x-www-form-urlencoded");
    expect((await publicFetch(`http://sito.example:${port}/vuota`)).status).toBe(204);
    expect(await fetchPage(`http://sito.example:${port}/spostata`)).toMatchObject({ ok: true, page: { title: "T" } });
  });

  it("segue i redirect solo sullo stesso sito", async () => {
    blocked.real = false;
    expect((await publicFetch(`http://sito.example:${port}/spostata`)).status).toBe(200);
    expect((await publicFetch(`http://sito.example:${port}/altrove`)).status).toBe(302);
    expect(seen.map((s) => s.url)).toEqual(["/spostata", "/pagina", "/altrove"]);
  });
});

describe("safeMcpFetch", () => {
  it("invia le credenziali date come Headers, ma non a un altro sito", async () => {
    vi.stubEnv("MCP_ALLOW_HTTP_LOCALHOST", "true");
    const calls: [string, Headers][] = [];
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      calls.push([url, new Headers(init.headers)]);
      return calls.length === 1
        ? new Response(null, { status: 307, headers: { location: "http://localhost:2/mcp" } })
        : new Response("ok");
    });
    await safeMcpFetch("http://localhost:1/mcp", {
      method: "POST",
      headers: new Headers({ authorization: "Bearer a", "x-api-key": "k", "content-type": "application/json" }),
    });
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    expect(calls[0][1].get("authorization")).toBe("Bearer a");
    expect(Object.fromEntries(calls[1][1])).toEqual({ accept: "application/json, text/event-stream", "content-type": "application/json" });
  });
});
