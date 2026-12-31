/* global api, injectCursor, waitForTabReady, acExec, pageHost, pageUrl, isCriticalPageHost, needsPageApproval */
/* eslint-disable @typescript-eslint/no-unused-vars -- runPageTool è usata dal service worker */
// Le azioni dell'agente sulla pagina accanto al pannello (tool `browser_*`).
// Il server mette in pausa la run, il pannello chiama runPageTool per ogni
// azione e la run riprende con il risultato. Stesse regole del browser
// dell'app desktop (desktop/src/main/browser.ts): qui il mouse è il cursore
// disegnato sulla pagina (content/agent-cursor.js).

const PAGE_MAX_ELEMENTS = 120;
const PAGE_MAX_TEXT = 3000;
const PAGE_MAX_EXTRACT = 20000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ——— Funzioni eseguite dentro la pagina: serializzate, non vedono nulla da fuori ———

function acSnapshot(maxElements, maxText) {
  const active = document.activeElement;
  const base = { url: location.href, title: document.title };
  // L'utente sta scrivendo una password: niente lettura.
  if (active && active.tagName === "INPUT" && active.type === "password" && active.value) {
    return { ...base, passwordFocused: true, elements: [], text: "" };
  }
  const selector =
    'a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=checkbox],[role=tab],[role=menuitem],[contenteditable="true"],summary';
  const elements = [];
  document.querySelectorAll("[data-ac-id]").forEach((el) => el.removeAttribute("data-ac-id"));
  for (const el of document.querySelectorAll(selector)) {
    if (elements.length >= maxElements) break;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    const style = getComputedStyle(el);
    if (style.visibility === "hidden" || style.display === "none" || Number(style.opacity) === 0) continue;
    const tag = el.tagName.toLowerCase();
    const role =
      el.getAttribute("role") ||
      (tag === "a" ? "link" : tag === "input" ? `input:${el.type || "text"}` : tag === "textarea" ? "textbox" : tag);
    const name = (el.getAttribute("aria-label") || el.getAttribute("title") || el.labels?.[0]?.innerText || (tag === "select" ? "" : el.innerText) || el.placeholder || el.getAttribute("alt") || "")
      .replace(/\s+/g, " ").trim().slice(0, 80);
    const item = { id: elements.length + 1, role, name };
    el.setAttribute("data-ac-id", String(item.id));
    if (tag === "select") {
      item.value = el.selectedOptions[0]?.text || "";
      item.options = Array.from(el.options).slice(0, 20).map((o) => o.text.trim());
    } else if ((tag === "input" || tag === "textarea") && el.type !== "password" && el.value) item.value = el.value.slice(0, 80);
    if (el.type === "checkbox" || el.type === "radio") item.value = el.checked ? "checked" : "not checked";
    elements.push(item);
  }
  const text = (document.body?.innerText || "").replace(/\n{3,}/g, "\n\n").slice(0, maxText);
  return { ...base, passwordFocused: false, elements, text };
}

function acTarget(id) {
  const el = document.querySelector(`[data-ac-id="${id}"]`);
  if (!el) return null;
  const tag = el.tagName.toLowerCase();
  const type = (el.type || "").toLowerCase();
  const form = el.form || el.closest("form");
  const isButton = tag === "button" || type === "submit" || type === "button" || type === "image";
  const text = (el.getAttribute("aria-label") || el.getAttribute("title") || el.labels?.[0]?.innerText || (tag === "select" ? "" : el.innerText) || el.placeholder || (isButton ? el.value : "") || "")
    .replace(/\s+/g, " ").trim();
  return {
    tag,
    text,
    // Tutti i nomi insieme: un'etichetta innocua non deve nascondere un pulsante "Elimina".
    allText: [el.getAttribute("aria-label"), el.getAttribute("title"), tag === "select" ? "" : el.innerText, isButton ? el.value : ""].filter(Boolean).join(" ").replace(/\s+/g, " ").trim(),
    inForm: !!form,
    submitButton: !!form && isButton && type !== "button" && type !== "reset",
    multiline: tag === "textarea" || el.isContentEditable,
    isPassword: type === "password",
    sensitiveForm: !!form?.querySelector(
      'input[type=password],input[autocomplete*="cc-"],input[name*="card" i],input[name*="iban" i],input[name*="cvv" i],input[name*="cvc" i]',
    ),
  };
}

// ——— Esecuzione ———

function formatPage(s) {
  if (s.passwordFocused) {
    return "Paused: the user is typing in a password field. Page content is hidden until they leave it; wait or ask them.";
  }
  const lines = s.elements.map(
    (e) => `[${e.id}] ${e.role} "${e.name}"${e.value ? ` value="${e.value}"` : ""}${e.options ? ` options=${JSON.stringify(e.options)}` : ""}`,
  );
  return [
    `URL: ${s.url}`,
    `Title: ${s.title}`,
    "Interactive elements in view (use the number as element_id):",
    lines.join("\n") || "(none visible: scroll or navigate)",
    "Page text:",
    s.text,
  ].join("\n");
}

/** Il cursore vive nella pagina: le sue funzioni si aspettano fino alla fine del movimento. */
function cursor(tabId, method, ...args) {
  return acExec(tabId, (m, a) => window.__acCursor?.[m]?.(...a), [method, args]).catch(() => {
    // Il clic ha cambiato pagina mentre il cursore era in viaggio: è un esito normale.
  });
}

async function readPage(tabId, maxText = PAGE_MAX_TEXT) {
  return formatPage(await acExec(tabId, acSnapshot, [PAGE_MAX_ELEMENTS, maxText]));
}

/** Dopo un'azione la pagina può caricare, o un link può aprire una scheda nuova: l'agente la segue. */
async function settle(tab) {
  await sleep(400);
  const [active] = await api.tabs.query({ active: true, windowId: tab.windowId }).catch(() => []);
  const tabId = active && active.id !== tab.id && active.openerTabId === tab.id ? active.id : tab.id;
  await waitForTabReady(tabId);
  await injectCursor(tabId);
  await cursor(tabId, "work");
  return tabId;
}

/**
 * Esegue un tool. Se serve l'ok dell'utente non fa nulla e restituisce
 * `{ ask: { text, host } }`: il pannello chiede e richiama con `text` in
 * `approved`. La pagina viene riletta ogni volta, quindi se nel frattempo il
 * pulsante è cambiato la domanda è diversa e si richiede.
 * Altrimenti `{ content, did, tabId }`.
 */
async function runPageTool({ tabId, name, input = {}, approved = [], hosts = [] }) {
  const tab = await api.tabs.get(tabId).catch(() => null);
  if (!tab) return { content: "Error: the page was closed. Ask the user which page to use." };
  const pending = (text, host) => (approved.includes(text) ? null : { ask: { text, host } });

  if (name === "browser_navigate") {
    const url = pageUrl(input.url);
    if (!url) return { content: "Error: only http and https addresses can be opened." };
    const host = pageHost(url);
    const critical = isCriticalPageHost(host);
    if (critical || !hosts.includes(host)) {
      const wait = pending(`L'agente vuole aprire ${host}.${critical ? " È un sito bancario o di pagamento." : ""} Confermi?`, host);
      if (wait) return wait;
    }
    await api.tabs.update(tabId, { url });
    const next = await settle(tab);
    return { content: await readPage(next), did: `Apro ${host}`, tabId: next };
  }

  const host = pageHost(tab.url || "");
  if (!host) {
    return { content: "Error: the tab beside the panel is a browser page, which extensions cannot control. Use browser_navigate to open a website, or ask the user to open one." };
  }
  if (!hosts.includes(host)) {
    const wait = pending(`L'agente vuole leggere e usare ${host}. Confermi?`, host);
    if (wait) return wait;
  }
  if (!(await injectCursor(tabId))) return { content: "Error: the browser does not let extensions work on this page. Tell the user." };
  await cursor(tabId, "work");

  if (name === "browser_extract_content") {
    await cursor(tabId, "show", "Leggo la pagina");
    return { content: await readPage(tabId, PAGE_MAX_EXTRACT), did: "Leggo la pagina", tabId };
  }

  if (name === "browser_scroll") {
    const amount = Math.min(10, Math.max(1, Number(input.amount) || 1));
    const [dx, dy] = { up: [0, -amount], left: [-amount, 0], right: [amount, 0] }[input.direction] || [0, amount];
    await cursor(tabId, "scrollBy", dx, dy, "Scorro la pagina");
    return { content: await readPage(tabId), did: "Scorro la pagina", tabId };
  }

  if (name === "browser_screenshot") {
    const page = await acExec(tabId, acSnapshot, [0, 0]);
    if (page.passwordFocused) return { content: formatPage(page) };
    if (!tab.active) return { content: "Error: the user is looking at another tab, so the page cannot be photographed. Use browser_extract_content." };
    const image = await api.tabs.captureVisibleTab(tab.windowId, { format: "jpeg", quality: 60 }).catch(() => null);
    return { content: image || "Error: the browser did not allow a screenshot of this page. Use browser_extract_content.", did: "Guardo la pagina", tabId };
  }

  if (name !== "browser_click" && name !== "browser_type") return { content: `Unknown browser tool: ${name}.` };

  const id = Number(input.element_id);
  if (!Number.isInteger(id) || id < 1) return { content: "Error: element_id must be a number from the last page snapshot." };
  const target = await acExec(tabId, acTarget, [id]);
  if (!target) return { content: `Error: that element is no longer on the page. Here is the current page:\n${await readPage(tabId)}`, tabId };
  const selector = `[data-ac-id="${id}"]`;
  const what = (name === "browser_type" ? target.text : target.allText || target.text).slice(0, 80) || (name === "browser_type" ? "un campo" : "un pulsante senza nome");

  if (name === "browser_type") {
    if (target.isPassword) return { content: "Password fields are filled in by the user, never by the agent. Ask the user to type it." };
    const text = String(input.text ?? "");
    const enter = input.press_enter === true || input.press_enter === "true";
    if (enter && needsPageApproval({ ...target, submits: target.inForm, enter })) {
      const wait = pending(`Su ${host} l'agente vuole scrivere e inviare in «${what}»: "${text.slice(0, 300)}". Confermi?`, null);
      if (wait) return wait;
    }
    const typed = await cursor(tabId, "typeInto", selector, text, `Scrivo in ${what}`);
    if (typed === false) return { content: `Error: the text could not be written in that element.\n${await readPage(tabId)}`, tabId };
    if (enter) await cursor(tabId, "pressEnter", selector);
    const next = await settle(tab);
    return { content: await readPage(next), did: `Scrivo in «${what}»`, tabId: next };
  }

  if (needsPageApproval({ ...target, text: target.allText || target.text, submits: target.submitButton })) {
    const wait = pending(`Su ${host} l'agente vuole cliccare «${what}»: può pagare, inviare, pubblicare o eliminare qualcosa. Confermi?`, null);
    if (wait) return wait;
  }
  await cursor(tabId, "click", selector, `Clic su ${what}`);
  const next = await settle(tab);
  return { content: await readPage(next), did: `Clic su «${what}»`, tabId: next };
}
