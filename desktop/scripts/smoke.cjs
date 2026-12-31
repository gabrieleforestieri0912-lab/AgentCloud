// Smoke test dell'app PACCHETTIZZATA (dist/*-unpacked o .app): si avvia, espone
// browser e terminale dell'agente e li usa (pagina locale, comandi innocui),
// con le regole di sicurezza. Poi installa un artefatto come app e ne prova
// isolamento, permessi e aggiornamento. Uso: node scripts/smoke.cjs [percorso dell'eseguibile]
const http = require("node:http");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { _electron } = require("playwright");

const PAGES = {
  "/": "<!doctype html><title>App</title><p>app</p>",
  "/shop": `<!doctype html><title>Shop</title><a href="/done">Dettagli</a>
    <form action="/done"><input type="password" placeholder="Password"><button>Acquista ora</button></form>`,
  "/done": "<!doctype html><title>Done</title><p>ok</p>",
};

const APP_ID = "3f2b8c1e-0000-4000-8000-1234567890ab";
const USER = "user-1";
/** L'artefatto come lo restituisce /api/apps/<id>; i test lo cambiano. */
const artifact = { version: 1, requestedPermissions: "default", mark: "v1" };
const agentCalls = [];

function api(req, res) {
  const json = (status, data) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(data));
  };
  if (!/session=secret/.test(req.headers.cookie ?? "")) return json(401, {});
  if (req.url === `/api/apps/${APP_ID}`) {
    const { mark, ...rest } = artifact;
    const content = `<!doctype html><title>Falso</title><script>window.mark="${mark}"</script><h1>App</h1>`;
    return json(200, { id: APP_ID, title: "Demo", authorId: USER, currentUserId: USER, content, ...rest });
  }
  if (req.url === "/api/agent/run") {
    let body = "";
    req.on("data", (c) => (body += c));
    return req.on("end", () => {
      const call = JSON.parse(body);
      agentCalls.push(call);
      const events = call.approval
        ? [{ type: "text", content: " inviata" }, { type: "done" }]
        : [{ type: "text", content: "email" }, { type: "tool_confirm", toolName: "gmail_send", toolInput: { to: "a@b.c" }, token: "t0k" }];
      res.writeHead(200, { "content-type": "text/event-stream" });
      res.end(events.map((e) => `data: ${JSON.stringify(e)}\n\n`).join(""));
    });
  }
  return json(404, {});
}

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

/** "Seleziona e annota": clic su un elemento, invio, e la pagina torna com'era. */
async function inspectPage(app, win, base) {
  await win.evaluate((url) => window.agentcloud.browser.run("browser_navigate", { url }), `${base}/shop?codice=1`);
  const picked = win.evaluate(() => window.agentcloud.browser.inspect({ send: "Add to chat" }));
  await new Promise((r) => setTimeout(r, 500));
  await app.evaluate(async ({ webContents }) => {
    const wc = webContents.getAllWebContents().find((w) => w.getURL().includes("/shop"));
    const click = (x, y) => {
      for (const type of ["mouseMove", "mouseDown", "mouseUp"]) wc.sendInputEvent({ type, x, y, button: "left", clickCount: 1 });
      return new Promise((r) => setTimeout(r, 300));
    };
    const [x, y] = await wc.executeJavaScript(
      "(() => { const r = document.querySelector('form button').getBoundingClientRect(); return [Math.round(r.left + 5), Math.round(r.top + 5)]; })()",
    );
    await click(x, y);
    // La barra sta in uno shadow chiuso: il pulsante si trova solo dal protocollo di debug.
    wc.debugger.attach();
    const { root } = await wc.debugger.sendCommand("DOM.getDocument", { depth: -1, pierce: true });
    const search = (n) =>
      n.nodeName === "BUTTON" && n.attributes?.includes("Add to chat")
        ? n
        : [...(n.children ?? []), ...(n.shadowRoots ?? [])].reduce((hit, c) => hit ?? search(c), null);
    const { model } = await wc.debugger.sendCommand("DOM.getBoxModel", { nodeId: search(root).nodeId });
    wc.debugger.detach();
    await click(Math.round((model.border[0] + model.border[4]) / 2), Math.round((model.border[1] + model.border[5]) / 2));
  });
  const pick = await picked;
  expect("inspect element", `${pick?.url} ${pick?.element?.html}`, /\/shop <button>Acquista ora<\/button>$/);
  expect("inspect image", String(pick.image), /^data:image\/jpeg;base64,\/9j\//);
  const clean = await app.evaluate(({ webContents }) =>
    webContents.getAllWebContents().find((w) => w.getURL().includes("/shop")).executeJavaScript("document.documentElement.lastElementChild === document.body"),
  );
  expect("inspect leaves the page clean", String(clean), /^true$/);
}

/** Artefatti installati come app: dal ponte della pagina alla finestra isolata. */
async function artifactApps(app, win, temp) {
  const folder = path.join(temp, "project");
  fs.mkdirSync(folder);
  const install = () => win.evaluate((id) => window.agentcloud.apps.install(id), APP_ID);
  const dialogs = () => app.evaluate(() => globalThis.dialogs.splice(0));
  const answer = (index) => app.evaluate((_e, i) => { globalThis.answer = i; }, index);
  const page = async () => {
    for (let i = 0; i < 50; i++) {
      const found = app.windows().find((w) => !w.isClosed() && w.url().startsWith("agentcloud-app:"));
      if (found) return found;
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error("App window not found");
  };
  /** Esegue codice nella pagina dell'app; gli errori tornano come testo. */
  const js = async (code) =>
    String(JSON.stringify(await (await page()).evaluate(`(async () => { try { return await (${code}) } catch (e) { return "ERR " + e.message } })()`)));
  await dialogs();

  await answer(1);
  expect("app: install refused", JSON.stringify(await install()), /"ok":false/);
  await answer(0);
  expect("app: installed", JSON.stringify(await install()), /"ok":true/);
  expect("app: permissions asked", JSON.stringify(await dialogs()), /Demo[\s\S]*100 MB/);

  expect("app: default bridge", await js("Object.keys(window.agentCloud).sort().join()"), /^"agents,artifactId,permissions,storage"$/);
  expect("app: no node", await js("[typeof require, typeof process, typeof window.agentcloud].join()"), /^"undefined,undefined,undefined"$/);
  expect("app: network blocked", await js(`fetch("${new URL(win.url()).origin}/shop").then(() => "open")`), /ERR/);
  await js(`agentCloud.storage.set("k", { n: 1 })`);
  expect("app: storage", await js(`agentCloud.storage.get("k")`), /\{"n":1\}/);
  expect("app: agent run with approval", await js(`agentCloud.agents.run("email-manager", "ciao")`), /^\{"ok":true,"text":"email inviata"\}$/);
  expect("app: approval is native", JSON.stringify(await dialogs()), /gmail_send[\s\S]*a@b\.c/);
  expect("app: only the prompt is sent", JSON.stringify(agentCalls[0]), /^\{"agentId":"email-manager","messages":\[\{"role":"user","content":"ciao"\}\]\}$/);

  Object.assign(artifact, { version: 2, mark: "v2" });
  await install();
  expect("app: silent update", (await js("window.mark")) + JSON.stringify(await dialogs()), /^"v2"\[\]$/);

  Object.assign(artifact, { version: 3, mark: "v3", requestedPermissions: "full" });
  await answer(1);
  await install();
  expect("app: update refused keeps version", await js(`[window.mark, "os" in agentCloud].join()`), /^"v2,false"$/);
  expect("app: more permissions are asked", JSON.stringify(await dialogs()), /new permissions|nuovi permessi/);
  await install();
  expect("app: refusal is remembered", JSON.stringify(await dialogs()), /^\[\]$/);

  Object.assign(artifact, { version: 4, mark: "v4" });
  await answer(0);
  await install();
  expect("app: full bridge", await js(`[window.mark, Object.keys(agentCloud.os), Object.keys(agentCloud.fs)].join()`), /^"v4,notify,setAlwaysOnTop,registerShortcut,unregisterShortcut,exec,pickFolder,list,read,write"$/);
  expect("app: storage kept", await js(`agentCloud.storage.get("k")`), /\{"n":1\}/);
  expect("app: folder needed", await js(`agentCloud.fs.read("a.txt")`), /pickFolder/);
  await app.evaluate(({ dialog }, dir) => { dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [dir] }); }, folder);
  await js("agentCloud.fs.pickFolder()");
  await js(`agentCloud.fs.write("a.txt", "ok")`);
  expect("app: file round trip", await js(`agentCloud.fs.read("a.txt")`), /^"ok"$/);
  expect("app: folder is the limit", await js(`agentCloud.fs.read("../../x")`), /outside/);
  expect("app: secrets refused", await js(`agentCloud.fs.write(".env", "x")`), /secrets/);
  expect("app: weak shortcut refused", await js(`agentCloud.os.registerShortcut("CommandOrControl+C", () => {})`), /two modifiers/);
  await dialogs();
  expect("app: exec", await js(`agentCloud.os.exec("echo smoke-app")`), /"code":0,"stdout":"smoke-app/);
  expect("app: exec asks", JSON.stringify(await dialogs()), /echo smoke-app/);
  await answer(2);
  expect("app: exec blocked", await js(`agentCloud.os.exec("echo no")`), /blocked/);
  expect(
    "app: audit log",
    fs.readFileSync(path.join(temp, "profile", "artifact-audit.jsonl"), "utf8"),
    /fs\.write[\s\S]*echo smoke-app[\s\S]*exit 0[\s\S]*echo no[\s\S]*denied/,
  );
}

/** Aggiornamento dal pulsante in chat: GitHub e l'installer sono finti, non si installa nulla. */
async function selfUpdate(app, win) {
  const install = async (goodDigest) => {
    await app.evaluate(({ app: electronApp, net }, good) => {
      const load = process.mainModule.require;
      const body = Buffer.from("fake installer");
      const digest = good ? load("node:crypto").createHash("sha256").update(body).digest("hex") : "0".repeat(64);
      const name = "AgentCloud-99.0.0-win-x64.exe";
      const url = `https://github.com/gabvertex/AgentCloud/releases/download/desktop-v99.0.0/${name}`;
      const releases = [{ tag_name: "desktop-v99.0.0", assets: [{ name, browser_download_url: url, digest: `sha256:${digest}`, size: body.length }] }];
      net.fetch = async (target) => (target === url ? new Response(body) : new Response(JSON.stringify(releases)));
      globalThis.spawned = [];
      load("node:child_process").spawn = (file, args) => {
        globalThis.spawned.push([load("node:fs").readFileSync(file, "utf8"), ...args]);
        return { once: (event, cb) => event === "spawn" && cb(), unref() {} };
      };
      globalThis.realQuit ??= electronApp.quit.bind(electronApp);
      electronApp.quit = () => { globalThis.quitAsked = true; };
    }, goodDigest);
    return JSON.stringify(await win.evaluate(() => window.agentcloud.update.install()));
  };
  // Senza il quit vero, la chiusura finale del test resterebbe appesa.
  const restoreQuit = () => app.evaluate(({ app: electronApp }) => { electronApp.quit = globalThis.realQuit; });
  if (process.platform !== "win32" || process.env.EXPECT_STORE) {
    expect("update: opens the download page here", await install(true), /unsupported/);
    return restoreQuit();
  }
  expect("update: wrong checksum refused", await install(false), /"error":"failed"/);
  expect("update: nothing started", JSON.stringify(await app.evaluate(() => globalThis.spawned)), /^\[\]$/);
  expect("update: installed", await install(true), /"ok":true/);
  expect("update: installer started", JSON.stringify(await app.evaluate(() => globalThis.spawned)), /^\[\["fake installer","--updated","\/S","--force-run"\]\]$/);
  await new Promise((r) => setTimeout(r, 800));
  expect("update: program closes", String(await app.evaluate(() => globalThis.quitAsked)), /^true$/);
  await restoreQuit();
}

(async () => {
  const server = http.createServer((req, res) => {
    if (req.url?.startsWith("/api/")) return api(req, res);
    const page = PAGES[(req.url ?? "/").split("?")[0]];
    res.writeHead(page ? 200 : 404, { "content-type": "text/html", "set-cookie": "session=secret; HttpOnly; SameSite=Lax; Path=/" });
    res.end(page ?? "");
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const base = `http://127.0.0.1:${server.address().port}`;

  // Profilo e cartella usa e getta: il test non tocca i dati dell'app installata.
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "agentcloud-smoke-"));
  const app = await _electron.launch({
    executablePath: findExecutable(),
    args: [`--user-data-dir=${path.join(temp, "profile")}`, ...(process.platform === "linux" ? ["--no-sandbox"] : [])],
    env: { ...process.env, AGENTCLOUD_WEB_URL: `${base}/` },
    timeout: 60000,
  });
  try {
    // Dialoghi nativi: consenti il dominio, blocca le azioni rischiose.
    await app.evaluate(({ dialog }) => {
      globalThis.dialogs = [];
      globalThis.answer = null;
      dialog.showMessageBox = async (...args) => {
        const { message, detail } = args.at(-1);
        globalThis.dialogs.push(`${message}\n${detail}`);
        return { response: globalThis.answer ?? (/^(Allow the agent|Consentire)/.test(message) ? 0 : 1) };
      };
    });
    // Nel pacchetto dello Store (smoke-appx.ps1) l'app deve avere l'identità MSIX.
    if (process.env.EXPECT_STORE) expect("store identity", String(await app.evaluate(() => process.windowsStore)), /^true$/);
    const win = await app.firstWindow();
    await win.waitForLoadState("load");
    const run = (tool, input) => win.evaluate(([t, i]) => window.agentcloud.browser.run(t, i), [tool, input]);
    await win.evaluate(() => window.agentcloud.browser.setBounds({ x: 0, y: 0, width: 800, height: 600 }));

    expect("navigate", await run("browser_navigate", { url: `${base}/shop` }), /Title: Shop[\s\S]*\[1\] link "Dettagli"/);
    expect("password refused", await run("browser_type", { element_id: 2, text: "x" }), /never by the agent/);
    expect("risky click blocked", await run("browser_click", { element_id: 3 }), /blocked this action/);
    expect("link click", await run("browser_click", { element_id: 1 }), /Title: Done/);
    expect("extract", await run("browser_extract_content", {}), /ok/);
    expect("screenshot", await run("browser_screenshot", {}), /^data:image\/jpeg;base64,\/9j\//);

    await inspectPage(app, win, base);

    // Terminale (PTY vero): sola lettura senza chiedere, il resto passa dalla finestra (qui "Blocca").
    const term = (tool, input) => win.evaluate(([t, i]) => window.agentcloud.terminal.run(t, i, "main", null), [tool, input]);
    expect("terminal exec", await term("terminal_exec", { command: "echo smoke-ok" }), /Exit code: 0[\s\S]*smoke-ok/);
    expect("terminal state kept", await term("terminal_exec", { command: "pwd" }), /Exit code: 0/);
    expect("terminal risky blocked", await term("terminal_exec", { command: "rm -rf smoke-nothing" }), /blocked this action/);
    expect("terminal read", await term("terminal_read_output", { lines: 20 }), /smoke-ok/);

    await artifactApps(app, win, temp);
    await selfUpdate(app, win);
  } finally {
    await app.close();
    server.close();
    fs.rmSync(temp, { recursive: true, force: true, maxRetries: 5 });
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
