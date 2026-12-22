/**
 * Artefatti della chat installabili come app nel client desktop (Electron).
 * Puro (niente DB né rete): testato in artifact-apps.test.ts.
 * Il client applica i permessi in desktop/src/main/artifact-*.ts.
 */
import { parseCsv, sanitizeSvg, type ChatFileType } from "@/lib/chat-files";
import { parseMarkdown, type InlineSegment, type MarkdownBlock } from "@/lib/markdown";

/** default: sandbox · app: integrazione col sistema · full: cartella e comandi. */
export type PermissionsTier = "default" | "app" | "full";

/** Tipi con un'anteprima: codice e testo semplice non hanno senso come app. */
export const APP_TYPES = ["html", "markdown", "csv", "svg", "mermaid"] as const satisfies readonly ChatFileType[];
export type AppType = (typeof APP_TYPES)[number];

/** shortcut: limite unico per tutti; quando servirà, leggerlo dal piano. */
export const MAX_APPS = 50;
export const MAX_APP_TITLE = 80;

export function isAppType(value: unknown): value is AppType {
  return (APP_TYPES as readonly unknown[]).includes(value);
}

export function isAppId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(value);
}

export function installLink(id: string): string {
  return `agentcloud://install?artifactId=${id}`;
}

/**
 * Livello richiesto dall'artefatto: `<meta name="agentcloud-permissions" content="app">`.
 * È solo una richiesta: la concede l'utente nella finestra del client.
 */
export function requestedTier(html: string): PermissionsTier {
  for (const [tag] of html.matchAll(/<meta\s[^>]*>/gi)) {
    if (!/\bname\s*=\s*["']?agentcloud-permissions\b/i.test(tag)) continue;
    const value = tag.match(/\bcontent\s*=\s*["']?\s*(default|app|full)\b/i)?.[1].toLowerCase();
    if (value) return value as PermissionsTier;
  }
  return "default";
}

/* ── Documento HTML dell'app ──────────────────────────────────────────── */

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function inlineHtml(segments: InlineSegment[]): string {
  return segments
    .map((s) => {
      if (s.type === "link") {
        const label = escapeHtml(s.label);
        return /^https?:\/\//i.test(s.url) ? `<a href="${escapeHtml(s.url)}">${label}</a>` : label;
      }
      const value = escapeHtml(s.value);
      if (s.type === "bold") return `<strong>${value}</strong>`;
      if (s.type === "italic") return `<em>${value}</em>`;
      if (s.type === "code") return `<code>${value}</code>`;
      return value;
    })
    .join("");
}

function tableHtml(headers: string[], rows: string[][], aligns: string[] = []): string {
  const row = (cells: string[], tag: "th" | "td") =>
    `<tr>${cells.map((c, i) => `<${tag} style="text-align:${aligns[i] ?? "left"}">${c}</${tag}>`).join("")}</tr>`;
  return `<div class="scroll"><table><thead>${row(headers, "th")}</thead><tbody>${rows.map((r) => row(r, "td")).join("")}</tbody></table></div>`;
}

function blockHtml(block: MarkdownBlock): string {
  switch (block.type) {
    case "heading":
      return `<h${block.level}>${inlineHtml(block.segments)}</h${block.level}>`;
    case "list":
      return `<ul>${block.items.map((i) => `<li><span>${escapeHtml(i.marker)}</span><div>${inlineHtml(i.segments)}</div></li>`).join("")}</ul>`;
    case "table":
      return tableHtml(block.table.headers.map(inlineHtml), block.table.rows.map((r) => r.map(inlineHtml)), block.table.aligns);
    case "code":
      return `<pre><code>${escapeHtml(block.value)}</code></pre>`;
    default:
      return `<p>${inlineHtml(block.segments)}</p>`;
  }
}

const STYLE = `:root{color-scheme:light dark}body{max-width:46rem;margin:0 auto;padding:2rem 1.5rem;font:16px/1.6 system-ui,sans-serif}
h1,h2,h3{line-height:1.25}ul{list-style:none;padding:0}li{display:flex;gap:.5rem;margin:.25rem 0}.scroll,pre{overflow:auto}
table{border-collapse:collapse;width:100%;font-size:.9em}th,td{border-bottom:1px solid color-mix(in srgb,currentColor 20%,transparent);padding:.4rem .6rem}
pre{border:1px solid color-mix(in srgb,currentColor 20%,transparent);border-radius:.5rem;padding:1rem}.diagram{background:#fff;border-radius:.5rem;padding:1rem}
.diagram svg{display:block;max-width:100%;height:auto;margin:auto}`;

/**
 * Documento autonomo da installare. L'HTML passa com'è (la CSP la mette il
 * client come header); gli altri tipi diventano una pagina statica. Per i
 * diagrammi Mermaid `content` è l'SVG già disegnato.
 */
export function appDocument(type: AppType, title: string, content: string): string {
  if (type === "html") return content;
  let body: string;
  if (type === "markdown") body = parseMarkdown(content).map(blockHtml).join("\n");
  else if (type === "csv") {
    const { headers, rows } = parseCsv(content);
    body = tableHtml(headers.map(escapeHtml), rows.map((r) => r.map(escapeHtml)));
  } else body = `<div class="diagram">${sanitizeSvg(content)}</div>`;
  return `<!doctype html><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${STYLE}</style><body>${body}</body>`;
}
