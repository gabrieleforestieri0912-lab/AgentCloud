// Fake Supabase (auth + PostgREST) for recording product demos locally.
// Every request is logged so the fixtures can be grown table by table.
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = 54321;
const fixtures = require("./fixtures.cjs");
const LOG = path.join(__dirname, "mock.log");

const USER = fixtures.USER;

function send(res, status, body, extra = {}) {
  res.writeHead(status, {
    "content-type": "application/json",
    "access-control-allow-origin": "*",
    "access-control-allow-headers": "*",
    "access-control-allow-methods": "*",
    "access-control-expose-headers": "content-range",
    ...extra,
  });
  res.end(body === undefined ? "" : JSON.stringify(body));
}

// Minimal PostgREST filter support: eq / in / is on top-level columns.
function applyFilters(rows, params) {
  let out = rows;
  for (const [key, raw] of params) {
    if (["select", "order", "limit", "offset", "or", "and", "on_conflict", "columns"].includes(key)) continue;
    const m = /^(not\.)?(eq|neq|in|is|gte|lte|gt|lt|like|ilike)\.(.*)$/s.exec(raw);
    if (!m) continue;
    const [, neg, op, val] = m;
    const test = (row) => {
      const v = row[key];
      if (v === undefined) return true; // unknown column: don't filter out
      switch (op) {
        case "eq": return String(v) === val;
        case "neq": return String(v) !== val;
        case "in": return val.replace(/^\(|\)$/g, "").split(",").map((s) => s.replace(/^"|"$/g, "")).includes(String(v));
        case "is": return val === "null" ? v === null : String(v) === val;
        default: return true;
      }
    };
    out = out.filter((r) => (neg ? !test(r) : test(r)));
  }
  const limit = params.get("limit");
  if (limit) out = out.slice(0, Number(limit));
  return out;
}

http
  .createServer((req, res) => {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      fs.appendFileSync(LOG, `${req.method} ${url.pathname}${url.search} ${req.headers.accept ?? ""}\n`);
      if (req.method === "OPTIONS") return send(res, 204);
      if (url.pathname.startsWith("/__sse/")) {
        // Scripted agent reply, streamed with real delays (SSE like /api/agent/run).
        const script = require("./chat-script.cjs")[url.pathname.slice(7)] ?? [];
        res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" });
        (async () => {
          for (const step of script) {
            if (step.wait) await new Promise((r) => setTimeout(r, step.wait));
            if (step.event) res.write(`data: ${JSON.stringify(step.event)}\n\n`);
            if (step.text) {
              for (const chunk of step.text.match(/\S+\s*|\s+/g)) {
                res.write(`data: ${JSON.stringify({ type: "text", content: chunk })}\n\n`);
                await new Promise((r) => setTimeout(r, 38));
              }
            }
          }
          res.write(`data: ${JSON.stringify({ type: "done" })}\n\n`);
          res.end();
        })();
        return;
      }
      if (url.pathname === "/__state") {
        const patch = JSON.parse(body || "{}");
        if (patch.locale) fixtures.STATE.locale = patch.locale;
        delete patch.locale;
        Object.assign(fixtures.STATE.connected, patch);
        return send(res, 200, fixtures.STATE);
      }

      if (url.pathname === "/auth/v1/user") return send(res, 200, USER);
      if (url.pathname.startsWith("/auth/v1/token")) return send(res, 200, fixtures.SESSION);
      if (url.pathname.startsWith("/auth/v1/")) return send(res, 200, {});
      if (url.pathname.startsWith("/storage/v1/")) return send(res, 200, []);
      if (url.pathname.startsWith("/realtime/")) return send(res, 200, {});

      if (url.pathname.startsWith("/rest/v1/rpc/")) {
        const fn = url.pathname.slice("/rest/v1/rpc/".length);
        const v = fixtures.RPC[fn];
        return send(res, 200, typeof v === "function" ? v(body) : v ?? null);
      }

      if (url.pathname.startsWith("/rest/v1/")) {
        const table = url.pathname.slice("/rest/v1/".length);
        const all = fixtures.TABLES[table] ?? [];
        const single = (req.headers.accept ?? "").includes("vnd.pgrst.object");
        if (req.method !== "GET" && req.method !== "HEAD") {
          // Writes: echo back what was sent so callers see success.
          let parsed = null;
          try { parsed = JSON.parse(body || "null"); } catch {}
          const rows = Array.isArray(parsed) ? parsed : parsed ? [parsed] : [];
          return single ? send(res, 200, rows[0] ?? {}) : send(res, 201, rows);
        }
        const rows = applyFilters(all, url.searchParams);
        const range = { "content-range": `0-${Math.max(0, rows.length - 1)}/${rows.length}` };
        if (req.method === "HEAD") return send(res, 200, undefined, range);
        if (single) {
          if (!rows.length) return send(res, 406, { code: "PGRST116", message: "no rows", details: "", hint: null });
          return send(res, 200, rows[0], range);
        }
        return send(res, 200, rows, range);
      }
      send(res, 404, { message: "not mocked" });
    });
  })
  .listen(PORT, () => console.log("mock supabase on", PORT));
