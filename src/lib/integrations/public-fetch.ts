import { lookup as dnsLookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import type { LookupFunction } from "node:net";
import { Readable, pipeline } from "node:stream";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";
import { isBlockedIp } from "./safe-url";

const MAX_REDIRECTS = 3;

/**
 * Il DNS usato DALLA connessione: l'indirizzo controllato è lo stesso a cui ci
 * si collega. Risolvere prima e poi chiamare `fetch` lascia il tempo al nome
 * di cambiare indirizzo fra le due (DNS rebinding).
 */
export const publicLookup: LookupFunction = (hostname, options, callback) => {
  dnsLookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error, "");
    if (!addresses.length || addresses.some((a) => isBlockedIp(a.address))) {
      return callback(new Error("That address is not reachable."), "");
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
};

function decoded(res: http.IncomingMessage): Readable {
  const encoding = res.headers["content-encoding"]?.toLowerCase();
  const decoder =
    encoding === "gzip" ? createGunzip() : encoding === "br" ? createBrotliDecompress() : encoding === "deflate" ? createInflate() : null;
  // Gli errori arrivano a chi legge il corpo: la callback serve solo a pipeline.
  return decoder ? pipeline(res, decoder, () => {}) : res;
}

async function requestOnce(url: URL, init: RequestInit): Promise<Response> {
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Only http and https are allowed.");
  // Un host che è già un IP non passa dal DNS.
  if (isBlockedIp(url.hostname.replace(/^\[|\]$/g, ""))) throw new Error("That address is not reachable.");

  // `Request` normalizza metodo, header e corpo come farebbe `fetch`.
  const request = new Request(url, init);
  const body = request.body ? Buffer.from(await request.arrayBuffer()) : undefined;
  const headers = {
    accept: "*/*",
    "user-agent": "node",
    "accept-encoding": "gzip, deflate, br",
    ...Object.fromEntries(request.headers),
    ...(body ? { "content-length": String(body.byteLength) } : {}),
  };

  return new Promise((resolve, reject) => {
    const req = (url.protocol === "https:" ? https : http).request(
      url,
      // Senza agent: nessuna connessione riusata che non sia passata da publicLookup.
      { method: request.method, headers, lookup: publicLookup, agent: false, signal: init.signal ?? undefined },
      (res) => {
        try {
          const responseHeaders = new Headers();
          for (let i = 0; i < res.rawHeaders.length; i += 2) {
            responseHeaders.append(res.rawHeaders[i], res.rawHeaders[i + 1]);
          }
          const status = res.statusCode ?? 502;
          const empty = request.method === "HEAD" || [204, 205, 304].includes(status);
          if (empty) res.resume();
          resolve(
            new Response(empty ? null : (Readable.toWeb(decoded(res)) as ReadableStream), {
              status,
              statusText: res.statusMessage,
              headers: responseHeaders,
            }),
          );
        } catch (error) {
          res.destroy();
          reject(error);
        }
      },
    );
    req.on("error", reject);
    req.end(body);
  });
}

/**
 * `fetch` per gli indirizzi scelti da un utente o da un server esterno: si
 * collega solo a IP pubblici. Segue i redirect solo per le GET e solo sullo
 * stesso sito, così le credenziali non finiscono altrove; con
 * `redirect: "manual"` li lascia a chi chiama.
 */
export async function publicFetch(input: string | URL, init: RequestInit = {}): Promise<Response> {
  let url = new URL(input);
  for (let hop = 0; ; hop++) {
    const res = await requestOnce(url, init);
    const location = res.status >= 300 && res.status < 400 ? res.headers.get("location") : null;
    if (!location || init.redirect === "manual" || (init.method ?? "GET") !== "GET" || hop === MAX_REDIRECTS) return res;
    const next = new URL(location, url);
    if (next.origin !== url.origin) return res;
    await res.body?.cancel();
    url = next;
  }
}
