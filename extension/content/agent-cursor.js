// AgentCloud — cursore dell'agente sulla pagina.
// Iniettato dal background quando l'agente inizia a operare. Disegna un
// puntatore a freccia nel blu AgentCloud con l'etichetta dell'azione in corso,
// che si muove lungo curve morbide, clicca, evidenzia, digita e scorre.
// Cursore, barra e badge vivono in uno shadow DOM: il CSS della pagina non li
// può rompere. Solo l'evidenziazione degli elementi usa una classe nella pagina.
(function () {
  if (window.__acCursorInjected) return;
  window.__acCursorInjected = true;

  const BLUE = "#2e9bf7";
  const HIGHLIGHT_CLASS = "ac-cursor-highlight";
  const reduceMq = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const reducedMotion = () => !!(reduceMq && reduceMq.matches);

  // ——— Stile dell'evidenziazione (sugli elementi della pagina) ———
  if (!document.getElementById("ac-cursor-style")) {
    const style = document.createElement("style");
    style.id = "ac-cursor-style";
    style.textContent = `.${HIGHLIGHT_CLASS}{outline:2px solid ${BLUE}!important;outline-offset:3px!important;border-radius:4px;box-shadow:0 0 0 6px rgba(46,155,247,.16)!important;}`;
    (document.head || document.documentElement).appendChild(style);
  }

  // ——— Shadow DOM con cursore, barra di analisi e badge ———
  const host = document.createElement("ac-agent-cursor");
  host.style.cssText = "all:initial;position:fixed;inset:0;pointer-events:none;z-index:2147483647;";
  const root = host.attachShadow({ mode: "closed" });
  root.innerHTML = `
    <style>
      :host { all: initial; }
      * { box-sizing: border-box; }
      .cursor { position: fixed; left: 0; top: 0; opacity: 0; transition: opacity .25s ease; will-change: transform; }
      .cursor.on { opacity: 1; }
      .arrow { display: block; filter: drop-shadow(0 2px 4px rgba(6,7,11,.35)); transform-origin: 3px 2px; transition: transform .12s ease; }
      .cursor.press .arrow { transform: scale(.86); }
      .label {
        position: absolute; left: 20px; top: 24px; max-width: 260px;
        padding: 5px 10px 6px; border-radius: 4px 10px 10px 10px;
        background: ${BLUE}; color: #fff;
        font: 600 12px/1.2 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        box-shadow: 0 4px 14px rgba(6,7,11,.28);
      }
      .cursor.flip .label { left: auto; right: 22px; top: 14px; border-radius: 10px 4px 10px 10px; }
      .ripple {
        position: absolute; left: -14px; top: -14px; width: 32px; height: 32px; border-radius: 50%;
        border: 2px solid ${BLUE}; animation: ripple .5s ease-out forwards;
      }
      @keyframes ripple { from { transform: scale(.4); opacity: 1; } to { transform: scale(1.6); opacity: 0; } }
      .bar { position: fixed; left: 0; top: 0; right: 0; height: 3px; display: none; background: rgba(46,155,247,.15); }
      .bar.on { display: block; }
      .fill { height: 100%; width: 0; background: linear-gradient(90deg, #4f8cff, #22d3ee); transition: width .25s ease; }
      .badge {
        position: fixed; top: 12px; right: 12px; display: none; align-items: center; gap: 7px;
        padding: 6px 11px; border-radius: 999px; background: rgba(11,13,20,.94); color: #f4f6fb;
        border: 1px solid rgba(255,255,255,.1); box-shadow: 0 6px 18px rgba(6,7,11,.35);
        font: 600 12px/1 Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }
      .badge.on { display: inline-flex; }
      .badge i { width: 7px; height: 7px; border-radius: 50%; background: ${BLUE}; }
      .badge small { color: #98a1b3; font: inherit; font-weight: 500; }
      @media (prefers-reduced-motion: reduce) {
        .cursor, .fill, .arrow { transition: none; }
        .ripple { animation-duration: .01s; }
      }
    </style>
    <div class="bar"><div class="fill"></div></div>
    <div class="badge"><i></i><span class="pct">Analisi 0%</span><small>Esc per fermare</small></div>
    <div class="cursor">
      <svg class="arrow" width="25" height="27" viewBox="0 0 22 24" aria-hidden="true">
        <path d="M3 2 L3 19.5 L7.6 15.4 L10.6 22.2 L13.9 20.7 L10.9 14 L17.2 13.6 Z"
              fill="${BLUE}" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>
      </svg>
      <div class="label">AgentCloud</div>
    </div>`;
  document.documentElement.appendChild(host);

  const cursor = root.querySelector(".cursor");
  const labelEl = root.querySelector(".label");
  const bar = root.querySelector(".bar");
  const fill = root.querySelector(".fill");
  const badge = root.querySelector(".badge");
  const pct = root.querySelector(".pct");

  // ——— Posizione e movimento ———
  // La punta della freccia è il punto attivo: (x, y) è dove l'agente "clicca".
  let pos = { x: window.innerWidth * 0.5, y: window.innerHeight * 0.4 };
  let visible = false;
  let frame = 0;
  let arrival = Promise.resolve();
  let highlightEl = null;
  let scanActive = false;

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  function paint(x, y) {
    pos = { x, y };
    cursor.style.transform = `translate(${x - 3}px, ${y - 2}px)`;
    // Vicino al bordo destro l'etichetta passa a sinistra della freccia.
    cursor.classList.toggle("flip", x > window.innerWidth - 280);
  }

  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  /** Sposta il cursore lungo una curva leggera; la promessa si risolve all'arrivo. */
  function glide(x, y) {
    const to = { x: clamp(x, 4, window.innerWidth - 8), y: clamp(y, 4, window.innerHeight - 8) };
    cancelAnimationFrame(frame);
    const from = { ...pos };
    const dist = Math.hypot(to.x - from.x, to.y - from.y);
    if (reducedMotion() || dist < 2) {
      paint(to.x, to.y);
      arrival = Promise.resolve();
      return arrival;
    }
    // Punto di controllo spostato di lato: la traiettoria è un arco, non una retta.
    const bend = Math.min(80, dist * 0.18);
    const ctrl = {
      x: (from.x + to.x) / 2 - ((to.y - from.y) / dist) * bend,
      y: (from.y + to.y) / 2 + ((to.x - from.x) / dist) * bend,
    };
    const duration = clamp(260 + dist * 0.55, 320, 900);
    const start = performance.now();
    arrival = new Promise((resolve) => {
      const step = (now) => {
        const t = easeInOut(Math.min(1, (now - start) / duration));
        const u = 1 - t;
        paint(
          u * u * from.x + 2 * u * t * ctrl.x + t * t * to.x,
          u * u * from.y + 2 * u * t * ctrl.y + t * t * to.y,
        );
        if (t < 1) frame = requestAnimationFrame(step);
        else resolve();
      };
      frame = requestAnimationFrame(step);
    });
    return arrival;
  }

  function setLabel(text) {
    if (text) labelEl.textContent = text;
  }

  function show(label) {
    // Senza etichetta nuova si tiene quella attuale (nome dell'agente o azione).
    if (label) setLabel(label);
    else if (!visible) setLabel("AgentCloud");
    if (!visible) {
      visible = true;
      // Entra dal centro della pagina, già fermo: il primo movimento è quello vero.
      paint(window.innerWidth * 0.5, window.innerHeight * 0.4);
      cursor.classList.add("on");
    }
  }

  function hide() {
    visible = false;
    cursor.classList.remove("on");
    clearHighlight();
    bar.classList.remove("on");
    badge.classList.remove("on");
  }

  function moveTo(x, y, label) {
    show(label);
    return glide(typeof x === "number" ? x : pos.x, typeof y === "number" ? y : pos.y);
  }

  function clickEffect() {
    cursor.classList.add("press");
    const ripple = document.createElement("div");
    ripple.className = "ripple";
    cursor.appendChild(ripple);
    setTimeout(() => ripple.remove(), 520);
    setTimeout(() => cursor.classList.remove("press"), 160);
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  function findElement(selectorOrText) {
    if (selectorOrText instanceof Element) return selectorOrText;
    if (typeof selectorOrText !== "string" || !selectorOrText) return null;
    try {
      const el = document.querySelector(selectorOrText);
      if (el) return el;
    } catch { /* non è un selettore: si cerca per testo */ }
    const needle = selectorOrText.toLowerCase().slice(0, 40);
    for (const n of document.querySelectorAll("button, a, input, textarea, select, label, [role='button'], [data-testid]")) {
      const text = (n.textContent || n.getAttribute("aria-label") || n.getAttribute("placeholder") || "").toLowerCase();
      if (text.includes(needle)) return n;
    }
    return null;
  }

  /** Porta l'elemento in vista, aspetta che lo scorrimento finisca, poi ci va sopra. */
  async function reach(el, label) {
    const r0 = el.getBoundingClientRect();
    const inView = r0.top >= 0 && r0.bottom <= window.innerHeight;
    if (!inView) {
      el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" });
      await wait(reducedMotion() ? 0 : 420);
    }
    const r = el.getBoundingClientRect();
    await moveTo(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2, label);
    return r;
  }

  async function highlight(selectorOrEl, label) {
    clearHighlight();
    const el = findElement(selectorOrEl);
    if (!el) return null;
    el.classList.add(HIGHLIGHT_CLASS);
    highlightEl = el;
    await reach(el, label);
    return el;
  }

  function clearHighlight() {
    if (highlightEl) highlightEl.classList.remove(HIGHLIGHT_CLASS);
    highlightEl = null;
  }

  async function click(selector, x, y, label) {
    const el = selector ? findElement(selector) : null;
    if (el) await reach(el, label);
    else await moveTo(x, y, label);
    await arrival;
    clickEffect();
    await wait(140);
    if (el) {
      try { el.focus({ preventScroll: true }); } catch { /* elemento non focalizzabile */ }
      try { el.click(); } catch { /* la pagina può rifiutare il click */ }
    }
  }

  // Scrive come farebbe una persona; il setter nativo fa sì che anche i form
  // React/Vue vedano il nuovo valore (assegnare .value non basta).
  async function typeInto(selector, text) {
    const el = findElement(selector) || document.querySelector("input:not([type='hidden']):not([disabled]), textarea, [contenteditable='true']");
    if (!el) return;
    await highlight(el);
    try { el.focus({ preventScroll: true }); } catch { /* ignora */ }
    if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
      const proto = el.tagName === "INPUT" ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype;
      const setValue = Object.getOwnPropertyDescriptor(proto, "value").set;
      const r = el.getBoundingClientRect();
      const perChar = Math.min(8, (r.width - 24) / Math.max(1, text.length));
      setValue.call(el, "");
      for (let i = 0; i < text.length; i++) {
        setValue.call(el, text.slice(0, i + 1));
        el.dispatchEvent(new Event("input", { bubbles: true }));
        paint(r.left + 12 + (i + 1) * perChar, r.top + r.height / 2);
        if (!reducedMotion()) await wait(32);
      }
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else {
      el.textContent = text;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  function scrollTo(y) {
    window.scrollTo({ top: y, behavior: reducedMotion() ? "auto" : "smooth" });
  }

  // ——— Analisi della pagina: barra in alto, badge e cursore che segue la lettura ———
  function setScanPercent(value) {
    const p = clamp(Math.round(value || 0), 0, 100);
    fill.style.width = `${p}%`;
    pct.textContent = `Analisi ${p}%`;
    return p;
  }

  function scanStart() {
    scanActive = true;
    bar.classList.add("on");
    badge.classList.add("on");
    setScanPercent(0);
    show("Leggo la pagina");
  }

  function scanProgress(payload) {
    const p = setScanPercent(payload.percent);
    moveTo(payload.x, payload.y, payload.label || `Leggo la pagina  ${p}%`);
  }

  function scanEnd(payload = {}) {
    scanActive = false;
    bar.classList.remove("on");
    badge.classList.remove("on");
    setScanPercent(0);
    setLabel(payload.label || "Analisi completata");
    setTimeout(() => { if (!scanActive) hide(); }, 1200);
  }

  // ——— Messaggi dal background ———
  const api = typeof chrome !== "undefined" ? chrome : typeof browser !== "undefined" ? browser : null;
  if (api && api.runtime && api.runtime.onMessage) {
    api.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
      if (!msg || !msg.action || !msg.action.startsWith("AC_CURSOR_")) return;
      try {
        switch (msg.action) {
          case "AC_CURSOR_SHOW": show(msg.label || "AgentCloud sta operando"); break;
          case "AC_CURSOR_HIDE": hide(); break;
          case "AC_CURSOR_MOVE": moveTo(msg.x, msg.y, msg.label); break;
          case "AC_CURSOR_CLICK": click(msg.selector, msg.x, msg.y, msg.label); break;
          case "AC_CURSOR_HIGHLIGHT": highlight(msg.selector || msg.text, msg.label); break;
          case "AC_CURSOR_TYPE": typeInto(msg.selector, msg.text || ""); break;
          case "AC_CURSOR_SCROLL": scrollTo(msg.y ?? 0); break;
          case "AC_CURSOR_LABEL": show(msg.label); break;
          case "AC_CURSOR_CLEAR": clearHighlight(); break;
          case "AC_CURSOR_SCAN_START": scanStart(); break;
          case "AC_CURSOR_SCAN_STEP": scanProgress(msg); break;
          case "AC_CURSOR_SCAN_END": scanEnd(msg); break;
        }
      } catch { /* pagine non standard: il cursore è un extra, mai un blocco */ }
      if (sendResponse) sendResponse({ success: true });
      return true;
    });
  }

  // Esc durante l'analisi: chiede al background di fermarsi.
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && scanActive) {
      try { api?.runtime?.sendMessage?.({ action: "AC_SCAN_ABORT" }); } catch { /* ignora */ }
    }
  }, true);

  // API globale: la usa il fallback executeScript del background (e il debug).
  window.__acCursor = { show, hide, moveTo, clickEffect, click, highlight, clearHighlight, typeInto, scrollTo, setPosition: paint, scanStart, scanProgress, scanEnd };

  try { api?.runtime?.sendMessage?.({ action: "AC_CURSOR_READY" }); } catch { /* ignora */ }
})();
