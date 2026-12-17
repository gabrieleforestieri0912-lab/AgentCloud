/**
 * Hosting gratuito dei siti creati in /create: un sottodominio per sito su un
 * dominio SEPARATO da quello dell'app (`SITES_DOMAIN`, es. "agentcloud.site").
 * Separato apposta: un sito degli utenti non deve poter leggere i cookie di
 * AgentCloud né far finire il dominio principale nelle liste anti-phishing.
 * Puro (niente DB né rete): testato in sites.test.ts.
 */

/** Stesso limite dei file importati nella pagina Crea. */
export const MAX_SITE_BYTES = 2 * 1024 * 1024;
/** shortcut: limite unico per tutti; quando ci saranno piani di hosting, leggerlo dal piano. */
export const FREE_SITE_LIMIT = 3;

const RESERVED = new Set([
  "www", "app", "api", "admin", "mail", "smtp", "static", "assets", "cdn", "dashboard",
  "login", "signup", "account", "support", "help", "status", "docs", "blog", "agentcloud",
]);

/** Dominio dei siti, senza schema né slash. `null` = hosting non configurato. */
export function sitesDomain(): string | null {
  const raw = process.env.SITES_DOMAIN?.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/+$/, "");
  return raw || null;
}

/** 3-32 caratteri: lettere minuscole, cifre e trattini singoli non ai bordi. */
export function isValidSlug(slug: unknown): slug is string {
  return (
    typeof slug === "string" &&
    /^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])$/.test(slug) &&
    !slug.includes("--") &&
    !RESERVED.has(slug)
  );
}

/** Proposta di nome dal titolo del file ("Landing Pizzeria Da Mario" → "landing-pizzeria-da-mario"). */
export function slugify(title: string): string {
  const base = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\.html?$/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32)
    .replace(/-+$/, "");
  return isValidSlug(base) ? base : `sito-${base || "nuovo"}`.slice(0, 32).replace(/-+$/, "");
}

/**
 * Sottodominio richiesto se `host` appartiene al dominio dei siti, altrimenti
 * `null`. Il dominio nudo o un sottodominio annidato danno "" (→ 404).
 * Host e dominio si confrontano porta compresa (in locale "sites.localhost:3000").
 */
export function siteLabelFromHost(host: string | null, domain: string | null): string | null {
  if (!host || !domain) return null;
  const h = host.toLowerCase();
  if (h === domain) return "";
  if (!h.endsWith(`.${domain}`)) return null;
  const label = h.slice(0, -(domain.length + 1));
  return label.includes(".") ? "" : label;
}

export function siteUrl(slug: string, domain: string): string {
  const scheme = /(^|\.)localhost(:\d+)?$/.test(domain) ? "http" : "https";
  return `${scheme}://${slug}.${domain}`;
}

export function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

/** shortcut: blocca solo i campi password (phishing più comune); se arrivano abusi, aggiungere una scansione vera. */
export function hasPasswordField(html: string): boolean {
  return /<input\b[^>]*\btype\s*=\s*["']?password\b/i.test(html);
}

/**
 * Etichetta fissa in basso a destra con il link per segnalare il sito
 * (obbligo di "notice and action" del DSA per chi ospita contenuti di terzi).
 * `all: initial` la protegge dal CSS del sito.
 */
export function withBadge(html: string, host: string, reportEmail: string): string {
  const subject = encodeURIComponent(`Report: ${host}`);
  const link = "all:initial;font:500 12px/1 system-ui,sans-serif;color:#0B0F1A;cursor:pointer;text-decoration:none";
  const badge =
    `<div style="all:initial;position:fixed;right:12px;bottom:12px;z-index:2147483647;display:flex;gap:8px;align-items:center;` +
    `padding:7px 11px;border-radius:999px;background:#FFFFFF;box-shadow:0 4px 16px rgba(0,0,0,.18);font:500 12px/1 system-ui,sans-serif;color:#5B6475">` +
    `<a href="https://www.agentcloud.agency" target="_blank" rel="noopener" style="${link}">Made with AgentCloud</a>` +
    `<span aria-hidden="true">·</span>` +
    `<a href="mailto:${reportEmail}?subject=${subject}" style="${link};color:#5B6475">Report</a></div>`;
  const end = html.toLowerCase().lastIndexOf("</body>");
  return end === -1 ? html + badge : html.slice(0, end) + badge + html.slice(end);
}
