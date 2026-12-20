// Smoke test dell'app PACCHETTIZZATA (dist/*-unpacked o .app): si avvia, espone
// browser e terminale dell'agente e li usa (pagina locale, comandi innocui),
// con le regole di sicurezza. Uso: node scripts/smoke.cjs [percorso dell'eseguibile]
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

/** Ordine delle cartelle macOS: prima quella nativa per questo processore. */
function macPreference(dir) {
  const native = process.arch === "arm64" ? "mac-arm64" : "mac";
  if (dir === native) return 0;
  if (dir === "mac-universal") return 1;
  return 2;
}

function findExecutable() {
  if (process.argv[2]) return process.argv[2];
  const dist = path.join(__dirname, "..", "dist");
  const candidates = [
    "linux-unpacked/agentcloud-desktop",
    "win-unpacked/AgentCloud.exe",
    // Con più architetture electron-builder crea dist/mac (Intel) e
    // dist/mac-arm64: si prova quella del processore del runner, perché
    // l'altra non parte senza Rosetta.
    ...fs
      .readdirSync(dist)
      .filter((d) => d.startsWith("mac"))
      .sort((a, b) => macPreference(a) - macPreference(b))
      .map((d) => `${d}/AgentCloud.app/Contents/MacOS/AgentCloud`),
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

    // Terminale (PTY vero): sola lettura senza chiedere, il resto passa dalla finestra (qui "Blocca").
    const term = (tool, input) => win.evaluate(([t, i]) => window.agentcloud.terminal.run(t, i, "main", null), [tool, input]);
    expect("terminal exec", await term("terminal_exec", { command: "echo smoke-ok" }), /Exit code: 0[\s\S]*smoke-ok/);
    expect("terminal state kept", await term("terminal_exec", { command: "pwd" }), /Exit code: 0/);
    expect("terminal risky blocked", await term("terminal_exec", { command: "rm -rf smoke-nothing" }), /blocked this action/);
    expect("terminal read", await term("terminal_read_output", { lines: 20 }), /smoke-ok/);
  } finally {
    await app.close();
    server.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
