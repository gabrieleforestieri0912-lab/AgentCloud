// Smoke test dell'app PACCHETTIZZATA (dist/*-unpacked o .app): si avvia, espone
// il browser dell'agente e lo usa su una pagina locale, con le regole di
// sicurezza. Uso: node scripts/smoke.cjs [percorso dell'eseguibile]
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { _electron } = require("playwright");

const PAGES = {
  "/": "<!doctype html><title>App</title><p>app</p>",
  "/shop": `<!doctype html><title>Shop</title><a href="/done">Dettagli</a>
    <form action="/done"><input type="password" placeholder="Password"><button>Acquista ora</button></form>`,
  "/done": "<!doctype html><title>Done</title><p>ok</p>",
};

function findExecutable() {
  if (process.argv[2]) return process.argv[2];
  const dist = path.join(__dirname, "..", "dist");
  const candidates = [
    "linux-unpacked/agentcloud-desktop",
    "win-unpacked/AgentCloud.exe",
    ...fs.readdirSync(dist).filter((d) => d.startsWith("mac")).map((d) => `${d}/AgentCloud.app/Contents/MacOS/AgentCloud`),
  ].map((p) => path.join(dist, p));
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) throw new Error(`Packaged app not found in ${dist}`);
  return found;
}

function expect(label, text, pattern) {
  if (!pattern.test(text)) throw new Error(`${label}: unexpected result:\n${text}`);
  console.log(`ok  ${label}`);
}

(async () => {
  const server = http.createServer((req, res) => {
    const page = PAGES[(req.url ?? "/").split("?")[0]];
    res.writeHead(page ? 200 : 404, { "content-type": "text/html" });
    res.end(page ?? "");
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;

  const app = await _electron.launch({
    executablePath: findExecutable(),
    args: process.platform === "linux" ? ["--no-sandbox"] : [],
    env: { ...process.env, AGENTCLOUD_WEB_URL: `${base}/` },
    timeout: 60000,
  });
  try {
    // Dialoghi nativi: consenti il dominio, blocca le azioni rischiose.
    await app.evaluate(({ dialog }) => {
      dialog.showMessageBox = async (...args) => ({ response: /^(Allow the agent|Consentire)/.test(args.at(-1).message) ? 0 : 1 });
    });
    const win = await app.firstWindow();
    await win.waitForLoadState("load");
    const run = (tool, input) => win.evaluate(([t, i]) => window.agentcloud.browser.run(t, i), [tool, input]);
    await win.evaluate(() => window.agentcloud.browser.setBounds({ x: 0, y: 0, width: 800, height: 600 }));

    expect("navigate", await run("browser_navigate", { url: `${base}/shop` }), /Title: Shop[\s\S]*\[1\] link "Dettagli"/);
    expect("password refused", await run("browser_type", { element_id: 2, text: "x" }), /never by the agent/);
    expect("risky click blocked", await run("browser_click", { element_id: 3 }), /blocked this action/);
    expect("link click", await run("browser_click", { element_id: 1 }), /Title: Done/);
    expect("extract", await run("browser_extract_content", {}), /ok/);
  } finally {
    await app.close();
    server.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
