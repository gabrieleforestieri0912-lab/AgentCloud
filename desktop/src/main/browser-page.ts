/// <reference lib="dom" />
/**
 * Script eseguiti DENTRO la pagina del browser dell'agente
 * (`webContents.executeJavaScript`). Ogni funzione è autonoma: viene
 * serializzata con `toString()`, quindi non può usare nulla da fuori.
 *
 * Percezione (Set-of-Mark): ogni elemento interattivo visibile riceve un
 * numero (`data-ac-id`) e un bollino disegnato sopra, così l'utente vede su
 * cosa sta agendo l'agente. Al modello va solo l'elenco testuale, non l'HTML.
 */

export type PageElement = { id: number; role: string; name: string; value?: string };

export type PageSnapshot = {
  url: string;
  title: string;
  /** L'utente sta scrivendo in un campo password: niente lettura. */
  passwordFocused: boolean;
  elements: PageElement[];
  text: string;
};

export function snapshotScript(maxElements: number, maxText: number): PageSnapshot {
  const active = document.activeElement as HTMLInputElement | null;
  const passwordFocused = !!active && active.tagName === "INPUT" && active.type === "password";
  const base = { url: location.href, title: document.title, passwordFocused };
  const old = document.getElementById("__ac_marks");
  if (old) old.remove();
  if (passwordFocused) return { ...base, elements: [], text: "" };

  const selector =
    'a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=checkbox],[role=tab],[role=menuitem],[contenteditable="true"],summary';
  const host = document.createElement("div");
  host.id = "__ac_marks";
  host.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:2147483647";
  const shadow = host.attachShadow({ mode: "closed" });
  const elements: PageElement[] = [];
  let next = 1;
  document.querySelectorAll("[data-ac-id]").forEach((el) => el.removeAttribute("data-ac-id"));
  for (const el of Array.from(document.querySelectorAll<HTMLElement>(selector))) {
    if (elements.length >= maxElements) break;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) continue;
    const style = getComputedStyle(el);
    if (style.visibility === "hidden" || style.display === "none" || Number(style.opacity) === 0) continue;
    const input = el as HTMLInputElement;
    const tag = el.tagName.toLowerCase();
    const role =
      el.getAttribute("role") ||
      (tag === "a" ? "link" : tag === "input" ? `input:${input.type || "text"}` : tag === "select" ? "select" : tag === "textarea" ? "textbox" : tag);
    const labelled = el.getAttribute("aria-label") || el.getAttribute("title") || (input.labels && input.labels[0]?.innerText) || "";
    const name = (labelled || el.innerText || input.placeholder || el.getAttribute("alt") || "").replace(/\s+/g, " ").trim().slice(0, 80);
    const id = next++;
    el.setAttribute("data-ac-id", String(id));
    const item: PageElement = { id, role, name };
    // Mai il valore di una password: solo dei campi di testo normali.
    if ((tag === "input" || tag === "textarea") && input.type !== "password" && input.value) item.value = input.value.slice(0, 80);
    elements.push(item);
    const mark = document.createElement("span");
    mark.textContent = String(id);
    mark.style.cssText = `position:fixed;left:${Math.max(0, r.left)}px;top:${Math.max(0, r.top)}px;font:600 10px/14px system-ui;padding:0 3px;border-radius:3px;background:#2e9bf7;color:#fff`;
    shadow.appendChild(mark);
  }
  document.documentElement.appendChild(host);
  const text = (document.body?.innerText || "").replace(/\n{3,}/g, "\n\n").slice(0, maxText);
  return { ...base, elements, text };
}

export type TargetDetails = {
  found: boolean;
  tag: string;
  type: string;
  text: string;
  /** È un bottone che invia il modulo. */
  submitButton: boolean;
  /** Sta dentro un modulo (Invio in un campo lo invia). */
  inForm: boolean;
  sensitiveForm: boolean;
  isPassword: boolean;
  /** Centro dell'elemento in coordinate della vista, dopo lo scroll. */
  x: number;
  y: number;
};

export function targetScript(id: number): TargetDetails {
  const el = document.querySelector<HTMLElement>(`[data-ac-id="${id}"]`);
  if (!el) return { found: false, tag: "", type: "", text: "", submitButton: false, inForm: false, sensitiveForm: false, isPassword: false, x: 0, y: 0 };
  el.scrollIntoView({ block: "center", inline: "center" });
  const r = el.getBoundingClientRect();
  const input = el as HTMLInputElement;
  const tag = el.tagName.toLowerCase();
  const type = (input.type || "").toLowerCase();
  const form = (input.form || el.closest("form")) as HTMLFormElement | null;
  const submitButton = !!form && (type === "submit" || type === "image" || (tag === "button" && (type === "" || type === "submit")));
  const sensitiveForm =
    !!form &&
    !!form.querySelector(
      'input[type=password],input[autocomplete*="cc-"],input[name*="card" i],input[name*="iban" i],input[name*="cvv" i],input[name*="cvc" i]',
    );
  const text = (el.getAttribute("aria-label") || el.innerText || input.value || "").replace(/\s+/g, " ").trim();
  return { found: true, tag, type, text, submitButton, inForm: !!form, sensitiveForm, isPassword: type === "password", x: r.left + r.width / 2, y: r.top + r.height / 2 };
}

/** Mette il cursore nel campo e ne seleziona il contenuto: il testo lo sostituisce. */
export function focusScript(id: number): boolean {
  const el = document.querySelector<HTMLElement>(`[data-ac-id="${id}"]`);
  if (!el) return false;
  el.focus();
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) el.select();
  return true;
}

export function scrollScript(dx: number, dy: number): void {
  window.scrollBy({ left: dx * innerWidth * 0.8, top: dy * innerHeight * 0.8 });
}

/** Esegue una funzione autonoma nella pagina con i suoi argomenti. */
export function call<A extends unknown[]>(fn: (...args: A) => unknown, ...args: A): string {
  return `(${fn.toString()})(${args.map((a) => JSON.stringify(a)).join(",")})`;
}
