import {
  BrowserWindow,
  WebContentsView,
  ipcMain,
  session,
  type IpcMainInvokeEvent,
  type WebContents,
} from "electron";
import { cancelApprovals, decide, deniedMessage, italian as it } from "./approvals";
import { criticalActionReason, hostOf, isCriticalHost, normalizeUrl } from "./browser-policy";
import {
  INSPECT_WORLD,
  cancelInspectScript,
  componentNames,
  componentsScript,
  inspectScript,
  type InspectLabels,
  type PagePick,
} from "./browser-inspect";
import { call, focusScript, scrollScript, snapshotScript, targetScript, type PageSnapshot, type TargetDetails } from "./browser-page";

/**
 * Browser dell'agente: le schede sono `WebContentsView` nella partizione
 * `persist:agentcloud-browser`, quindi cookie, storage e cache sono separati
 * dalla sessione dell'app. Le pagine aperte qui non hanno preload: non
 * possono raggiungere il ponte `window.agentcloud`.
 *
 * L'interfaccia (schede, barra URL, Stop) la disegna la pagina web della chat;
 * il main posiziona la vista nativa nel rettangolo che la pagina gli indica.
 * L'utente clicca e scrive nella vista come in un browser qualsiasi;
 * l'agente agisce sulla stessa pagina con i tool `browser_*`.
 *
 * Ogni nuovo dominio, ogni dominio bancario e ogni azione critica
 * (pagamenti, eliminazioni, moduli con password o carta) chiedono il permesso
 * con una finestra di sistema, che la pagina non può aggirare.
 */

export const BROWSER_TOOL_NAMES = new Set([
  "browser_navigate",
  "browser_click",
  "browser_type",
  "browser_scroll",
  "browser_extract_content",
  "browser_screenshot",
]);

type Tab = { id: number; view: WebContentsView };
export type TabState = {
  id: number;
  title: string;
  url: string;
  favicon: string | null;
  loading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
};
export type BrowserState = { tabs: TabState[]; activeId: number | null; busy: boolean };
type Bounds = { x: number; y: number; width: number; height: number };

const PARTITION = "persist:agentcloud-browser";
const HOME = "https://duckduckgo.com";
const MAX_ELEMENTS = 120;
const MAX_TEXT = 3000;
const MAX_EXTRACT = 20000;
/** Basta per leggere la pagina e tiene la richiesta sotto i 4,5 MB del server. */
const SCREENSHOT_WIDTH = 1280;
/** Le annotazioni sono dettagli piccoli: come il lato massimo delle immagini in chat. */
const INSPECT_WIDTH = 1600;

let win: BrowserWindow | null = null;
const tabs: Tab[] = [];
const favicons = new Map<number, string>();
let activeId: number | null = null;
let bounds: Bounds | null = null;
let busy = false;
let stopped = false;
// Chi sta usando il browser ora (le azioni passano una alla volta).
let agent = "main";
let queue: Promise<unknown> = Promise.resolve();
// Domini già approvati in questa sessione dell'app.
const allowedHosts = new Set<string>();

const active = (): Tab | undefined => tabs.find((t) => t.id === activeId);

function state(): BrowserState {
  return {
    activeId,
    busy,
    tabs: tabs.map(({ id, view }) => {
      const wc = view.webContents;
      return {
        id,
        title: wc.getTitle(),
        url: wc.getURL(),
        favicon: favicons.get(id) ?? null,
        loading: wc.isLoading(),
        canGoBack: wc.navigationHistory.canGoBack(),
        canGoForward: wc.navigationHistory.canGoForward(),
      };
    }),
  };
}

function emit(): void {
  if (win && !win.isDestroyed()) win.webContents.send("agentcloud:browser:state", state());
}

function layout(): void {
  for (const t of tabs) {
    const show = t.id === activeId && !!bounds;
    t.view.setVisible(show);
    if (show && bounds) t.view.setBounds(bounds);
  }
}

function openTab(url: string): number {
  if (!win) throw new Error("No window");
  const view = new WebContentsView({
    webPreferences: { partition: PARTITION, sandbox: true, contextIsolation: true, nodeIntegration: false },
  });
  const id = view.webContents.id;
  const wc = view.webContents;
  // I popup (target=_blank, window.open) diventano schede, mai finestre.
  wc.setWindowOpenHandler(({ url: next }) => {
    const safe = normalizeUrl(next);
    if (safe) openTab(safe);
    return { action: "deny" };
  });
  wc.on("page-favicon-updated", (_e, urls) => {
    if (urls[0]) favicons.set(id, urls[0]);
    emit();
  });
  for (const ev of ["did-start-loading", "did-stop-loading", "page-title-updated", "did-navigate", "did-navigate-in-page"] as const) {
    wc.on(ev as "did-stop-loading", emit);
  }
  win.contentView.addChildView(view);
  cancelInspect();
  tabs.push({ id, view });
  activeId = id;
  layout();
  void wc.loadURL(url);
  emit();
  return id;
}

function closeTab(id: number): void {
  const index = tabs.findIndex((t) => t.id === id);
  if (index < 0) return;
  const [tab] = tabs.splice(index, 1);
  win?.contentView.removeChildView(tab.view);
  tab.view.webContents.close();
  favicons.delete(id);
  if (activeId === id) activeId = tabs[Math.min(index, tabs.length - 1)]?.id ?? null;
  layout();
  emit();
}

/**
 * Uso di un dominio da parte dell'agente: deciso dal motore dei permessi.
 * In "chiedi sempre" e "approva modifiche" il primo uso di un sito chiede;
 * i siti bancari chiedono a ogni apertura in ogni modalità.
 */
async function allowHost(host: string, navigating: boolean): Promise<string | null> {
  const critical = isCriticalHost(host) && navigating;
  const result = await decide(
    { kind: "domain", folderId: null, host, critical, known: allowedHosts.has(host) },
    agent,
    {
      title: it() ? `Consentire all'agente di usare ${host}?` : `Allow the agent to use ${host}?`,
      detail: critical
        ? it()
          ? "È un sito bancario o di pagamento: l'agente chiede ogni volta."
          : "This is a banking or payment site: the agent asks every time."
        : it()
          ? "L'agente potrà aprire pagine, leggere e cliccare su questo dominio."
          : "The agent can open pages, read and click on this domain.",
      preview: { kind: "url", text: host },
    },
  );
  if (!result.allowed) return deniedMessage(`use ${host}`, result.feedback);
  allowedHosts.add(host);
  return null;
}

/** Clic o digitazione: chiede in "chiedi sempre" e per le azioni critiche (pagare, inviare, eliminare). */
async function allowAction(host: string, title: string, what: string, risk: string | null): Promise<string | null> {
  const result = await decide({ kind: "browser", folderId: null, host, risk }, agent, {
    title,
    detail: risk ?? what,
    preview: { kind: "text", text: what },
  });
  return result.allowed ? null : deniedMessage(risk ?? what, result.feedback);
}

function waitForLoad(wc: WebContents, timeoutMs = 8000): Promise<void> {
  return new Promise((resolve) => {
    if (!wc.isLoading()) return setTimeout(resolve, 400);
    const done = () => {
      clearTimeout(timer);
      wc.off("did-stop-loading", done);
      setTimeout(resolve, 300);
    };
    const timer = setTimeout(done, timeoutMs);
    wc.on("did-stop-loading", done);
  });
}

function formatSnapshot(s: PageSnapshot): string {
  if (s.passwordFocused) {
    return "Paused: the user is typing in a password field. Page content is hidden until they leave it; wait or ask them.";
  }
  const lines = s.elements.map((e) => `[${e.id}] ${e.role} "${e.name}"${e.value ? ` value="${e.value}"` : ""}`);
  return [
    `URL: ${s.url}`,
    `Title: ${s.title}`,
    "Interactive elements in view (use the number as element_id):",
    lines.join("\n") || "(none visible: scroll or navigate)",
    "Visible text (excerpt):",
    s.text,
  ].join("\n");
}

async function snapshot(wc: WebContents): Promise<string> {
  const s = (await wc.executeJavaScript(call(snapshotScript, MAX_ELEMENTS, MAX_TEXT))) as PageSnapshot;
  return formatSnapshot(s);
}

const STOPPED = "Stopped by the user: do not continue the browser task unless they ask again.";

async function runTool(name: string, input: Record<string, unknown>): Promise<string> {
  if (!BROWSER_TOOL_NAMES.has(name)) return `Unknown browser tool: ${name}.`;
  if (stopped) return STOPPED;
  if (name === "browser_navigate") {
    const url = normalizeUrl(String(input.url ?? ""));
    if (!url) return "Error: only http and https addresses can be opened.";
    const blocked = await allowHost(hostOf(url)!, true);
    if (blocked) return blocked;
    if (stopped) return STOPPED;
    const tab = active();
    if (!tab) openTab(url);
    else void tab.view.webContents.loadURL(url);
    const wc = active()!.view.webContents;
    await waitForLoad(wc);
    return snapshot(wc);
  }

  const tab = active();
  if (!tab) return "Error: no page is open. Use browser_navigate first.";
  const wc = tab.view.webContents;
  const host = hostOf(wc.getURL());
  if (host) {
    const blocked = await allowHost(host, false);
    if (blocked) return blocked;
  }
  if (stopped) return STOPPED;

  if (name === "browser_scroll") {
    const amount = Math.min(10, Math.max(1, Number(input.amount) || 1));
    const dir = String(input.direction ?? "down");
    const [dx, dy] = dir === "up" ? [0, -amount] : dir === "left" ? [-amount, 0] : dir === "right" ? [amount, 0] : [0, amount];
    await wc.executeJavaScript(call(scrollScript, dx, dy));
    await new Promise((r) => setTimeout(r, 300));
    return snapshot(wc);
  }

  if (name === "browser_extract_content") {
    const s = (await wc.executeJavaScript(call(snapshotScript, 0, MAX_EXTRACT))) as PageSnapshot;
    if (s.passwordFocused) return formatSnapshot(s);
    return `URL: ${s.url}\nTitle: ${s.title}\n\n${s.text}`;
  }

  if (name === "browser_screenshot") {
    if (!bounds) return "Error: the browser panel is closed. Ask the user to open it.";
    const s = (await wc.executeJavaScript(call(snapshotScript, 0, 0))) as PageSnapshot;
    if (s.passwordFocused) return formatSnapshot(s);
    const shot = await wc.capturePage();
    if (shot.isEmpty()) return "Error: the page could not be captured. Try again.";
    const image = shot.getSize().width > SCREENSHOT_WIDTH ? shot.resize({ width: SCREENSHOT_WIDTH }) : shot;
    return `data:image/jpeg;base64,${image.toJPEG(75).toString("base64")}`;
  }

  const id = Number(input.element_id);
  if (!Number.isInteger(id) || id < 1) return "Error: element_id must be a number from the last page snapshot.";
  const target = (await wc.executeJavaScript(call(targetScript, id))) as TargetDetails;
  if (!target.found) return "Error: that element is no longer on the page. Here is the current page:\n" + (await snapshot(wc));

  if (name === "browser_type") {
    if (target.isPassword) return "Password fields are filled in by the user, never by the agent. Ask the user to type it.";
    const text = String(input.text ?? "");
    const enter = input.press_enter === true || input.press_enter === "true";
    const reason = enter ? criticalActionReason({ ...target, submits: target.inForm }) : null;
    const what = `${it() ? "Scrivere" : "Type"} "${text.slice(0, 80)}" ${it() ? "in" : "into"} ${target.tag} "${target.text.slice(0, 80)}"${enter ? " + Enter" : ""}`;
    const blocked = await allowAction(host ?? "", enter ? (it() ? "Approvare l'invio?" : "Approve this submission?") : it() ? "Approvare la digitazione?" : "Approve typing?", what, reason);
    if (blocked) return blocked;
    if (stopped) return STOPPED;
    await wc.executeJavaScript(call(focusScript, id));
    wc.insertText(text);
    if (enter) {
      wc.sendInputEvent({ type: "keyDown", keyCode: "Enter" });
      wc.sendInputEvent({ type: "char", keyCode: "\r" });
      wc.sendInputEvent({ type: "keyUp", keyCode: "Enter" });
    }
    await waitForLoad(wc);
    return snapshot(wc);
  }

  // browser_click: un clic vero del mouse al centro dell'elemento.
  const reason = criticalActionReason({ ...target, submits: target.submitButton });
  const blocked = await allowAction(host ?? "", it() ? "Approvare questo clic?" : "Approve this click?", `${it() ? "Clic su" : "Click"} ${target.tag} "${target.text.slice(0, 80)}"`, reason);
  if (blocked) return blocked;
  if (stopped) return STOPPED;
  const x = Math.round(target.x);
  const y = Math.round(target.y);
  wc.sendInputEvent({ type: "mouseDown", x, y, button: "left", clickCount: 1 });
  wc.sendInputEvent({ type: "mouseUp", x, y, button: "left", clickCount: 1 });
  await waitForLoad(wc);
  return snapshot(wc);
}

const inWorld = (wc: WebContents, code: string) => wc.executeJavaScriptInIsolatedWorld(INSPECT_WORLD, [{ code }]);
let inspecting: WebContents | null = null;

/** Toglie "Seleziona e annota" dalla pagina: chi aspetta la scelta riceve `null`. */
function cancelInspect(): void {
  const wc = inspecting;
  inspecting = null;
  if (wc && !wc.isDestroyed()) void inWorld(wc, call(cancelInspectScript)).catch(() => undefined);
}

/** "Seleziona e annota": cosa ha indicato l'utente e la foto della pagina con i suoi segni. */
async function inspect(labels: InspectLabels): Promise<(PagePick & { components: string[]; image: string | null }) | null> {
  const wc = active()?.view.webContents;
  if (!wc || !bounds) return null;
  cancelInspect();
  inspecting = wc;
  wc.focus();
  let left = () => {};
  // Se la pagina cambia o si chiude, lo script sparisce senza rispondere.
  const gone = new Promise<null>((resolve) => {
    left = () => resolve(null);
    wc.once("did-navigate", left);
    wc.once("render-process-gone", left);
    wc.once("destroyed", left);
  });
  try {
    const pick = (await Promise.race([inWorld(wc, call(inspectScript, labels)), gone])) as PagePick | null;
    if (!pick || inspecting !== wc) return null;
    const shot = await wc.capturePage();
    const image = shot.getSize().width > INSPECT_WIDTH ? shot.resize({ width: INSPECT_WIDTH }) : shot;
    // La tastiera torna alla chat: se no il messaggio si scriverebbe nella pagina.
    win?.webContents.focus();
    const raw = pick.element ? await wc.executeJavaScript(call(componentsScript, pick.element.selector)).catch(() => []) : [];
    return {
      ...pick,
      components: componentNames(raw),
      image: shot.isEmpty() ? null : `data:image/jpeg;base64,${image.toJPEG(85).toString("base64")}`,
    };
  } finally {
    if (!wc.isDestroyed()) {
      wc.off("did-navigate", left);
      wc.off("render-process-gone", left);
      wc.off("destroyed", left);
    }
    if (inspecting === wc) cancelInspect();
  }
}

/** La finestra che ospita le schede (ricreata su macOS con "activate"). */
export function attachBrowserWindow(window: BrowserWindow): void {
  win = window;
  window.on("closed", () => {
    win = null;
    tabs.length = 0;
    activeId = null;
  });
}

/** Registra gli handler IPC una volta; solo il web app di AgentCloud può usarli. */
export function registerBrowserIpc(isTrustedSender: (url: string) => boolean): void {
  const guard = (event: IpcMainInvokeEvent) => {
    if (!isTrustedSender(event.senderFrame?.url ?? "")) throw new Error("Untrusted page");
  };
  const handle = (channel: string, fn: (...args: unknown[]) => unknown) =>
    ipcMain.handle(`agentcloud:browser:${channel}`, (event, ...args) => {
      guard(event);
      return fn(...args);
    });

  handle("state", () => state());
  // `null` nasconde la vista (pannello chiuso o un menu della pagina sopra).
  handle("setBounds", (rect) => {
    const r = rect as Bounds | null;
    bounds = r && [r.x, r.y, r.width, r.height].every(Number.isFinite)
      ? { x: Math.round(r.x), y: Math.round(r.y), width: Math.max(0, Math.round(r.width)), height: Math.max(0, Math.round(r.height)) }
      : null;
    if (bounds && tabs.length === 0) openTab(HOME);
    layout();
  });
  handle("newTab", (url) => openTab(normalizeUrl(String(url ?? "")) ?? HOME));
  handle("closeTab", (id) => closeTab(Number(id)));
  handle("inspect", (raw) => {
    const labels = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
    const text = (key: keyof InspectLabels) => String(labels[key] ?? key).slice(0, 120);
    return inspect({
      select: text("select"),
      pencil: text("pencil"),
      rect: text("rect"),
      text: text("text"),
      clear: text("clear"),
      cancel: text("cancel"),
      send: text("send"),
    });
  });
  handle("cancelInspect", () => cancelInspect());
  handle("activate", (id) => {
    cancelInspect();
    if (tabs.some((t) => t.id === Number(id))) activeId = Number(id);
    layout();
    emit();
  });
  // Navigazione dell'utente dalla barra URL: nessuna domanda, è lui a guidare.
  handle("navigate", (raw) => {
    const url = normalizeUrl(String(raw ?? ""));
    if (!url) return false;
    const tab = active();
    if (tab) void tab.view.webContents.loadURL(url);
    else openTab(url);
    return true;
  });
  handle("back", () => active()?.view.webContents.navigationHistory.goBack());
  handle("forward", () => active()?.view.webContents.navigationHistory.goForward());
  handle("reload", () => active()?.view.webContents.reload());
  handle("stop", () => {
    stopped = true;
    cancelApprovals();
    active()?.view.webContents.stop();
  });
  handle("clearData", () => session.fromPartition(PARTITION).clearStorageData());
  // Più agenti (principale e sotto-agenti) usano la stessa pagina: le azioni
  // passano in coda, una alla volta.
  handle("run", (name, input, by) => {
    const run = async (): Promise<string> => {
      stopped = false;
      busy = true;
      // Lo strumento copre la pagina: prenderebbe lui i clic dell'agente.
      cancelInspect();
      agent = typeof by === "string" && by ? by.slice(0, 60) : "main";
      emit();
      try {
        return await runTool(String(name), (input && typeof input === "object" ? input : {}) as Record<string, unknown>);
      } catch {
        return "Error: the browser action failed. Look at the page again before retrying.";
      } finally {
        busy = false;
        agent = "main";
        emit();
      }
    };
    const next = queue.then(run, run);
    queue = next.catch(() => undefined);
    return next;
  });
}
