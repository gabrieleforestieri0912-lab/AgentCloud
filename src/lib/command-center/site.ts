/**
 * Web & Store Architect, versione dimostrativa: il sito è una `SiteSpec`
 * (stile + sezioni da una libreria curata) e la chat la modifica con regole
 * sulle parole chiave. `siteHtml` produce l'HTML autonomo per l'esportazione.
 * shortcut: parole chiave al posto dell'AI; in Fase 4 la spec la scrive il modello con lo stesso formato.
 */
import type { SiteContent, SiteSection, SiteSpec } from "./mock";

export type SiteReply = "minimal" | "bold" | "reviews" | "faq" | "hero" | "generic";

const ORDER: SiteSection[] = ["hero", "benefits", "reviews", "products", "faq", "lead", "footer"];

function withSection(sections: SiteSection[], s: SiteSection): SiteSection[] {
  if (sections.includes(s)) return sections;
  return ORDER.filter((x) => x === s || sections.includes(x));
}

/** Applica una richiesta in linguaggio naturale; `reply` dice cosa è cambiato (la prima regola che scatta). */
export function applySiteRequest(spec: SiteSpec, text: string): { spec: SiteSpec; reply: SiteReply } {
  let next = { ...spec, sections: [...spec.sections] };
  const replies: SiteReply[] = [];
  if (/minimal|pulit|sobri|semplic|clean|simple|minimalist|épuré|schlicht/i.test(text)) {
    next = { ...next, style: "minimal" };
    replies.push("minimal");
  } else if (/bold|incisiv|forte|contrast|colori|vivid|audaz|kräftig|percutant/i.test(text) && !/hero/i.test(text)) {
    next = { ...next, style: "bold" };
    replies.push("bold");
  }
  if (/recension|review|testimon|reseñ|avis|bewert/i.test(text)) {
    next.sections = withSection(next.sections, "reviews");
    replies.push("reviews");
  }
  if (/faq|domande|question|pregunt|fragen/i.test(text)) {
    next.sections = withSection(next.sections, "faq");
    replies.push("faq");
  }
  if (/hero|titolo|headline|title|promessa|promise|titular|titre/i.test(text)) {
    next = { ...next, heroVariant: next.heroVariant === 0 ? 1 : 0 };
    replies.push("hero");
  }
  return { spec: next, reply: replies[0] ?? "generic" };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** HTML autonomo del sito (nessuna risorsa esterna), per "Esporta HTML". */
export function siteHtml(spec: SiteSpec, c: SiteContent, accent: string, lang: string): string {
  const [title, sub] = c.hero[spec.heroVariant];
  const minimal = spec.style === "minimal";
  const block: Record<SiteSection, string> = {
    hero: `<header class="hero"><h1>${esc(title)}</h1><p>${esc(sub)}</p><a class="btn" href="#products">${esc(c.cta)}</a></header>`,
    benefits: `<section class="grid">${c.benefits.map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join("")}</section>`,
    products: `<section id="products" class="grid">${c.products.map(([n, p]) => `<div class="card"><h3>${esc(n)}</h3><p>${esc(p)}</p></div>`).join("")}</section>`,
    reviews: `<section class="grid">${c.reviews.map(([n, q]) => `<blockquote>“${esc(q)}”<cite>${esc(n)}</cite></blockquote>`).join("")}</section>`,
    faq: `<section class="faq">${c.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>`,
    lead: `<section class="lead"><h2>${esc(c.lead[0])}</h2><p>${esc(c.lead[1])}</p><form><input type="email" placeholder="email" required><button class="btn">OK</button></form></section>`,
    footer: `<footer>© ${new Date().getFullYear()} ${esc(c.brand)}</footer>`,
  };
  const css = `*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,sans-serif;color:#111;background:#fff;line-height:1.5}
.hero{padding:${minimal ? "96px 24px" : "88px 24px"};text-align:center;background:${minimal ? "#fff" : accent};color:${minimal ? "#111" : "#fff"}}
.hero h1{font-size:clamp(32px,5vw,56px);margin:0 auto 16px;max-width:18ch;line-height:1.05}.hero p{max-width:52ch;margin:0 auto 28px;opacity:.85}
.btn{display:inline-block;padding:12px 22px;border-radius:999px;border:0;background:${minimal ? "#111" : "#fff"};color:${minimal ? "#fff" : accent};font-weight:600;text-decoration:none;cursor:pointer}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:24px;max-width:1040px;margin:0 auto;padding:56px 24px}
.card{border:1px solid #e5e7eb;border-radius:14px;padding:20px}blockquote{margin:0;font-size:18px}cite{display:block;margin-top:8px;font-size:14px;color:#555}
.faq{max-width:720px;margin:0 auto;padding:40px 24px}details{border-bottom:1px solid #e5e7eb;padding:14px 0}summary{font-weight:600;cursor:pointer}
.lead{text-align:center;padding:64px 24px;background:#f6f7f9}.lead form{display:flex;gap:8px;justify-content:center;margin-top:16px}
.lead input{padding:12px 14px;border:1px solid #d1d5db;border-radius:999px;min-width:240px}.lead .btn{background:${accent};color:#fff}
footer{text-align:center;padding:32px;color:#666;font-size:14px}`;
  return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(c.brand)}</title><style>${css}</style></head><body>${spec.sections.map((s) => block[s]).join("")}</body></html>`;
}
