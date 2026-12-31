/// <reference lib="dom" />
/**
 * "Seleziona e annota": l'utente indica un elemento della pagina, misura le
 * distanze con Alt, ci disegna sopra e manda tutto alla chat.
 *
 * Come in `browser-page.ts` ogni funzione è autonoma (va serializzata). Questa
 * gira in un mondo JavaScript isolato: la pagina non vede né tocca lo
 * strumento. Al documento si aggiunge un solo nodo, tolto alla fine.
 */

export type InspectLabels = {
  select: string;
  pencil: string;
  rect: string;
  text: string;
  clear: string;
  cancel: string;
  send: string;
};

export type PagePick = {
  url: string;
  title: string;
  viewport: { width: number; height: number };
  /** `null`: solo disegni, nessun elemento selezionato. */
  element: {
    label: string;
    selector: string;
    html: string;
    text: string;
    box: { x: number; y: number; width: number; height: number };
    styles: Record<string, string>;
  } | null;
};

/** Mondo isolato dello strumento (Electron usa 0 e 999). */
export const INSPECT_WORLD = 1001;

export function inspectScript(labels: InspectLabels): Promise<PagePick | null> {
  type Box = { left: number; top: number; right: number; bottom: number; width: number; height: number };
  type Tool = "select" | "pencil" | "rect" | "text";
  const world = globalThis as { __acInspectCancel?: () => void };
  world.__acInspectCancel?.();
  // I numeri dell'agente finirebbero nell'immagine.
  document.getElementById("__ac_marks")?.remove();

  const NS = "http://www.w3.org/2000/svg";
  const BLUE = "#2e9bf7";
  const PINK = "#e5388a";
  const INK = "#ef4444";
  const FONT = "600 11px/16px system-ui,sans-serif";

  const svg = (tag: string, attrs: Record<string, string | number>, parent: Element) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    parent.appendChild(el);
    return el;
  };

  const host = document.createElement("div");
  // Gli stili passano da CSSOM: la CSP della pagina non li blocca.
  host.style.cssText =
    "all:initial;position:fixed;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:transparent;overflow:hidden;z-index:2147483647;cursor:crosshair;touch-action:none;user-select:none";
  const shadow = host.attachShadow({ mode: "closed" });
  // Riceve il mouse al posto della pagina; barra e campo di testo le stanno sopra.
  const surface = document.createElement("div");
  surface.style.cssText = "position:absolute;inset:0";
  shadow.appendChild(surface);
  const layer = svg("svg", { width: "100%", height: "100%" }, shadow as unknown as Element) as SVGSVGElement;
  layer.style.cssText = "position:absolute;inset:0;pointer-events:none";
  const guides = svg("g", {}, layer);
  const drawings = svg("g", {}, layer);

  // Sopra anche alle finestre modali, che stanno nel "top layer" e rendono inerte il resto.
  const modals = document.querySelectorAll("dialog:modal");
  (modals[modals.length - 1] ?? document.documentElement).appendChild(host);
  host.popover = "manual";
  host.showPopover();

  let tool: Tool = "select";
  let alt = false;
  let selected: Element | null = null;
  let hovered: Element | null = null;
  let pointer: { x: number; y: number } | null = null;
  let stroke: { el: Element; x: number; y: number; path: string } | null = null;
  let writing: HTMLInputElement | null = null;

  const nameOf = (el: Element) => {
    const classes = Array.from(el.classList).slice(0, 3).map((c) => `.${c}`).join("");
    return `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${classes}`.slice(0, 80);
  };
  const under = (x: number, y: number) => document.elementsFromPoint(x, y).find((el) => el !== host) ?? null;

  function label(text: string, x: number, y: number, color: string) {
    const g = svg("g", {}, guides);
    const t = svg("text", { fill: "#fff" }, g) as SVGTextElement;
    t.style.font = FONT;
    t.textContent = text;
    const w = t.getComputedTextLength() + 10;
    const left = Math.max(2, Math.min(x, innerWidth - w - 2));
    const top = Math.max(2, Math.min(y, innerHeight - 20));
    t.setAttribute("x", String(left + 5));
    t.setAttribute("y", String(top + 13));
    g.insertBefore(svg("rect", { x: left, y: top, width: w, height: 18, rx: 4, fill: color }, g), t);
  }

  function outline(el: Element, solid: boolean) {
    const r = el.getBoundingClientRect();
    svg("rect", { x: r.left, y: r.top, width: r.width, height: r.height, fill: BLUE, "fill-opacity": solid ? 0.08 : 0.15, stroke: BLUE, "stroke-width": solid ? 2 : 1 }, guides);
    const size = `${nameOf(el)}  ${Math.round(r.width)}×${Math.round(r.height)}`;
    label(size, r.left, r.top >= 22 ? r.top - 20 : r.bottom + 2, BLUE);
  }

  function gap(x1: number, y1: number, x2: number, y2: number) {
    const px = Math.round(Math.abs(x2 - x1) + Math.abs(y2 - y1));
    if (!px) return;
    svg("line", { x1, y1, x2, y2, stroke: PINK, "stroke-width": 1 }, guides);
    label(`${px}px`, (x1 + x2) / 2 + 4, (y1 + y2) / 2 + 4, PINK);
  }

  /** Distanze tra due riquadri: i lati se uno contiene l'altro (o si toccano), se no lo spazio in mezzo. */
  function measure(a: Box, b: Box) {
    const mid = (from: number, to: number) => (from + to) / 2;
    // Dove le due proiezioni si sovrappongono la linea cade su entrambi.
    const x = mid(Math.max(a.left, b.left), Math.min(a.right, b.right));
    const y = mid(Math.max(a.top, b.top), Math.min(a.bottom, b.bottom));
    const right = b.left >= a.right;
    const left = b.right <= a.left;
    const below = b.top >= a.bottom;
    const above = b.bottom <= a.top;
    if (right) gap(a.right, y, b.left, y);
    if (left) gap(b.right, y, a.left, y);
    if (below) gap(x, a.bottom, x, b.top);
    if (above) gap(x, b.bottom, x, a.top);
    if (right || left || below || above) return;
    gap(a.left, y, b.left, y);
    gap(a.right, y, b.right, y);
    gap(x, a.top, x, b.top);
    gap(x, a.bottom, x, b.bottom);
  }

  /** Margini (arancione) e padding (verde) di un elemento. */
  function spacing(el: Element) {
    const r = el.getBoundingClientRect();
    const s = getComputedStyle(el);
    const n = (v: string) => parseFloat(v) || 0;
    const sides = (kind: "margin" | "padding") =>
      (["Top", "Right", "Bottom", "Left"] as const).map((side) => n(s[`${kind}${side}`]));
    // `dx`, `dy`: i margini scrivono il numero fuori dalla fascia, i padding dentro. Così non si coprono.
    const strip = (x: number, y: number, w: number, h: number, value: number, fill: string, dx = 0, dy = 0) => {
      if (value <= 0 || w <= 0 || h <= 0) return;
      svg("rect", { x, y, width: w, height: h, fill, "fill-opacity": 0.35 }, guides);
      label(String(Math.round(value)), x + w / 2 - 10 + dx * (w / 2 + 14), y + h / 2 - 9 + dy * (h / 2 + 11), fill);
    };
    const [mt, mr, mb, ml] = sides("margin");
    strip(r.left, r.top - mt, r.width, mt, mt, "#d97706", 0, -1);
    strip(r.right, r.top, mr, r.height, mr, "#d97706", 1);
    strip(r.left, r.bottom, r.width, mb, mb, "#d97706", 0, 1);
    strip(r.left - ml, r.top, ml, r.height, ml, "#d97706", -1);
    const [pt, pr, pb, pl] = sides("padding");
    strip(r.left, r.top, r.width, pt, pt, "#059669");
    strip(r.right - pr, r.top, pr, r.height, pr, "#059669");
    strip(r.left, r.bottom - pb, r.width, pb, pb, "#059669");
    strip(r.left, r.top, pl, r.height, pl, "#059669");
  }

  function render() {
    guides.replaceChildren();
    drawings.setAttribute("transform", `translate(${-scrollX} ${-scrollY})`);
    if (selected && !selected.isConnected) selected = null;
    hovered = tool === "select" && pointer ? under(pointer.x, pointer.y) : null;
    if (selected) outline(selected, true);
    if (hovered && hovered !== selected) outline(hovered, false);
    if (alt && hovered) {
      if (selected && hovered !== selected) measure(selected.getBoundingClientRect(), hovered.getBoundingClientRect());
      else spacing(hovered);
    }
    send.disabled = !selected && !drawings.childElementCount;
    send.style.opacity = send.disabled ? "0.45" : "1";
  }

  // --- Barra degli strumenti ---
  const bar = document.createElement("div");
  bar.setAttribute("role", "toolbar");
  bar.style.cssText =
    "position:absolute;left:50%;bottom:12px;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:4px;box-sizing:border-box;width:max-content;max-width:calc(100% - 16px);padding:6px;border-radius:12px;background:#16181d;box-shadow:0 6px 24px rgba(0,0,0,.35);cursor:default";
  const button = (text: string, onClick: () => void, icon?: string) => {
    const b = document.createElement("button");
    b.type = "button";
    b.title = text;
    b.setAttribute("aria-label", text);
    b.style.cssText = `all:unset;box-sizing:border-box;display:flex;align-items:center;justify-content:center;height:32px;min-width:32px;border-radius:8px;color:#fff;cursor:pointer;font:600 12px/16px system-ui,sans-serif`;
    b.addEventListener("focus", () => (b.style.outline = b.matches(":focus-visible") ? "2px solid #fff" : ""));
    b.addEventListener("blur", () => (b.style.outline = ""));
    if (icon) {
      const s = svg("svg", { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": 1.8, "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" }, b);
      svg("path", { d: icon }, s);
    } else b.textContent = text;
    b.addEventListener("click", onClick);
    bar.appendChild(b);
    return b;
  };
  const tools = {} as Record<Tool, HTMLButtonElement>;
  const setTool = (next: Tool) => {
    writing?.blur();
    tool = next;
    for (const [name, b] of Object.entries(tools)) {
      b.setAttribute("aria-pressed", String(name === next));
      b.style.background = name === next ? BLUE : "transparent";
    }
    render();
  };
  tools.select = button(labels.select, () => setTool("select"), "M5.6 4.2 19 9.6a1 1 0 0 1-.1 1.9l-5.2 1.7-2.3 5.8a1 1 0 0 1-1.9.1L4.2 5.6a1.1 1.1 0 0 1 1.4-1.4Z");
  tools.pencil = button(labels.pencil, () => setTool("pencil"), "M4 20l1-4.5L16.5 4a1.8 1.8 0 0 1 2.6 0l.9.9a1.8 1.8 0 0 1 0 2.6L8.5 19 4 20ZM14 6.5l3.5 3.5");
  tools.rect = button(labels.rect, () => setTool("rect"), "M4 6h16v12H4Z");
  tools.text = button(labels.text, () => setTool("text"), "M5 7V5h14v2M12 5v14M9 19h6");
  button(labels.clear, () => {
    writing?.remove();
    writing = null;
    drawings.replaceChildren();
    selected = null;
    render();
  }, "M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13M10 11v5M14 11v5");
  button(labels.cancel, () => finish(null), "M6 6l12 12M18 6 6 18");
  const send = button(labels.send, () => submit());
  send.style.background = BLUE;
  send.style.padding = "0 12px";
  shadow.appendChild(bar);

  // --- Dati dell'elemento ---
  function selectorOf(el: Element): string {
    const unique = (s: string) => document.querySelectorAll(s).length === 1;
    let path = "";
    for (let node: Element | null = el; node; node = node.parentElement) {
      if (node.id && unique(`#${CSS.escape(node.id)}`)) return `#${CSS.escape(node.id)}${path ? ` > ${path}` : ""}`;
      const tag = CSS.escape(node.localName);
      const twins = Array.from(node.parentElement?.children ?? []).filter((c) => c.localName === node!.localName);
      const step = twins.length > 1 ? `${tag}:nth-of-type(${twins.indexOf(node) + 1})` : tag;
      path = path ? `${step} > ${path}` : step;
      if (unique(path)) return path;
    }
    return path;
  }

  /** HTML senza codice e senza ciò che è scritto nei campi (password, carte, token). */
  function cleanHtml(el: Element): string {
    // Copia in un documento inerte: niente immagini scaricate né componenti avviati.
    const copy = document.implementation.createHTMLDocument("").importNode(el, true);
    copy.querySelectorAll("script,style,noscript,template").forEach((n) => n.remove());
    for (const n of [copy, ...Array.from(copy.querySelectorAll("*"))]) {
      if (n.localName === "svg" || n.localName === "textarea") n.replaceChildren();
      for (const { name, value } of Array.from(n.attributes)) {
        const typed = name === "value" && n.localName === "input" && !/^(button|submit|reset|checkbox|radio)$/i.test(n.getAttribute("type") ?? "");
        if (typed || name.startsWith("on") || name === "nonce" || name === "srcset" || name === "data-ac-id") n.removeAttribute(name);
        else if (value.length > 200) n.setAttribute(name, `${value.slice(0, 80)}…`);
      }
    }
    const html = copy.outerHTML.replace(/<!--[\s\S]*?-->/g, "").replace(/\s+/g, " ");
    return html.length > 4000 ? `${html.slice(0, 4000)}…` : html;
  }

  const STYLES = [
    "display", "position", "width", "height", "margin", "padding", "gap", "flex-direction", "align-items", "justify-content",
    "grid-template-columns", "color", "background-color", "background-image", "border", "border-radius", "box-shadow", "opacity",
    "font-family", "font-size", "font-weight", "line-height", "letter-spacing", "text-align", "overflow", "z-index",
  ];
  function describe(el: Element): PagePick["element"] {
    const r = el.getBoundingClientRect();
    const computed = getComputedStyle(el);
    const styles: Record<string, string> = {};
    for (const name of STYLES) {
      const value = computed.getPropertyValue(name);
      if (value && !/^(none|normal|auto|static|visible|0px|rgba\(0, 0, 0, 0\))$/.test(value)) styles[name] = value.slice(0, 200);
    }
    return {
      label: nameOf(el),
      selector: selectorOf(el),
      html: cleanHtml(el),
      text: ((el as HTMLElement).innerText ?? "").replace(/\s+/g, " ").trim().slice(0, 500),
      box: { x: Math.round(r.left), y: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) },
      styles,
    };
  }

  // --- Eventi ---
  const stop = new AbortController();
  const on = (target: EventTarget, type: string, fn: (e: never) => void) =>
    target.addEventListener(type, fn as EventListener, { signal: stop.signal, capture: true });

  function write(x: number, y: number) {
    writing?.blur();
    const input = document.createElement("input");
    input.setAttribute("aria-label", labels.text);
    input.style.cssText = `all:unset;position:absolute;left:${x}px;top:${y - 12}px;width:${Math.max(120, innerWidth - x - 12)}px;height:24px;font:600 18px/24px system-ui,sans-serif;color:${INK};caret-color:${INK};cursor:text;user-select:text`;
    const place = { x: x + scrollX, y: y + scrollY + 6 };
    const commit = (keep: boolean) => {
      if (writing !== input) return;
      writing = null;
      const text = input.value.trim();
      input.remove();
      if (keep && text) {
        const t = svg("text", { ...place, fill: INK, stroke: "#fff", "stroke-width": 3, "paint-order": "stroke" }, drawings) as SVGTextElement;
        t.style.font = "600 18px/24px system-ui,sans-serif";
        t.textContent = text;
      }
      render();
    };
    input.addEventListener("blur", () => commit(true));
    input.addEventListener("keydown", (e) => {
      if (e.isComposing) return;
      if (e.key === "Enter") commit(true);
      if (e.key === "Escape") commit(false);
    });
    writing = input;
    shadow.appendChild(input);
    input.focus();
  }

  on(surface, "pointerdown", (e: PointerEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const { clientX: x, clientY: y } = e;
    if (tool === "select") selected = under(x, y);
    else if (tool === "text") return write(x, y);
    else {
      surface.setPointerCapture(e.pointerId);
      const pen = { fill: "none", stroke: INK, "stroke-width": 3, "stroke-linecap": "round", "stroke-linejoin": "round" };
      const start = { x: x + scrollX, y: y + scrollY };
      stroke = { ...start, path: `M${start.x} ${start.y}`, el: svg(tool === "pencil" ? "path" : "rect", pen, drawings) };
    }
    render();
  });
  on(surface, "pointermove", (e: PointerEvent) => {
    alt = e.altKey;
    pointer = { x: e.clientX, y: e.clientY };
    if (stroke) {
      const x = e.clientX + scrollX;
      const y = e.clientY + scrollY;
      if (stroke.el.localName === "path") {
        // I movimenti veloci arrivano raggruppati: servono tutti i punti.
        for (const p of e.getCoalescedEvents?.() ?? [e]) stroke.path += `L${p.clientX + scrollX} ${p.clientY + scrollY}`;
        stroke.el.setAttribute("d", stroke.path);
      } else {
        const box = { x: Math.min(x, stroke.x), y: Math.min(y, stroke.y), width: Math.abs(x - stroke.x), height: Math.abs(y - stroke.y), rx: 3 };
        for (const [k, v] of Object.entries(box)) stroke.el.setAttribute(k, String(v));
      }
    }
    render();
  });
  const release = () => {
    // Un clic senza trascinare non lascia un segno invisibile.
    if (stroke && !stroke.el.hasAttribute("d") && !stroke.el.hasAttribute("width")) stroke.el.remove();
    stroke = null;
    render();
  };
  on(surface, "pointerup", release);
  on(surface, "pointercancel", release);
  on(surface, "pointerleave", () => {
    pointer = null;
    render();
  });
  const key = (e: KeyboardEvent) => {
    if (e.key === "Alt") {
      e.preventDefault(); // Su Windows Alt aprirebbe il menu della finestra.
      alt = e.type === "keydown";
      render();
    } else if (e.key === "Escape" && e.type === "keydown" && !writing) {
      e.preventDefault();
      e.stopPropagation();
      finish(null);
    }
  };
  on(window, "keydown", key);
  on(window, "keyup", key);
  on(window, "blur", () => {
    alt = false;
    render();
  });
  on(window, "scroll", render);
  on(window, "resize", render);

  let finish: (pick: PagePick | null) => void = () => {};
  const done = new Promise<PagePick | null>((resolve) => {
    finish = (pick) => {
      stop.abort();
      if (!pick) host.remove();
      resolve(pick);
    };
  });
  // Dopo l'invio il riquadro e i disegni restano finché il main non ha fotografato la pagina.
  world.__acInspectCancel = () => {
    finish(null);
    delete world.__acInspectCancel;
  };

  function submit() {
    writing?.blur();
    pointer = null;
    alt = false;
    render();
    if (send.disabled) return;
    const pick: PagePick = {
      // Senza parametri: possono contenere codici di accesso.
      url: location.origin + location.pathname,
      title: document.title.slice(0, 200),
      viewport: { width: innerWidth, height: innerHeight },
      element: selected && describe(selected),
    };
    bar.remove();
    requestAnimationFrame(() => requestAnimationFrame(() => finish(pick)));
  }

  setTool("select");
  return done;
}

export function cancelInspectScript(): void {
  (globalThis as { __acInspectCancel?: () => void }).__acInspectCancel?.();
}

/**
 * Componenti React o Vue che disegnano l'elemento, dal più vicino. Gira nel
 * mondo della pagina, l'unico che vede questi dati: il risultato va controllato.
 */
export function componentsScript(selector: string): unknown {
  type Fiber = { type?: { name?: string; displayName?: string; render?: { name?: string } } | string | null; return?: Fiber | null };
  type VueNode = { type?: { name?: string; __name?: string }; parent?: VueNode | null };
  const el = document.querySelector(selector) as (Element & { __vueParentComponent?: VueNode }) | null;
  if (!el) return [];
  const names: string[] = [];
  const key = Object.keys(el).find((k) => k.startsWith("__reactFiber$"));
  let fiber = key ? (el as unknown as Record<string, Fiber>)[key] : null;
  for (let i = 0; fiber && i < 100; i++, fiber = fiber.return ?? null) {
    const type = fiber.type;
    if (type && typeof type !== "string") names.push(type.displayName || type.name || type.render?.name || "");
  }
  let vue = el.__vueParentComponent ?? null;
  for (let i = 0; vue && i < 100; i++, vue = vue.parent ?? null) names.push(vue.type?.name || vue.type?.__name || "");
  return names;
}

/** Nomi veri di componenti: scarta quelli accorciati dalla build e ciò che non è un nome. */
export function componentNames(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const names = raw.filter((n): n is string => typeof n === "string" && /^[A-Z][\w.$]{2,60}$/.test(n));
  return [...new Set(names)].slice(0, 5);
}
