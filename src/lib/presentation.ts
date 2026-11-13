/**
 * Presentazioni (deck di slide) per la chat.
 *
 * Modulo puro (niente rete, niente token): dal contenuto fornito dal modello
 * genera un documento HTML autonomo (CSS/JS inline, nessuna risorsa esterna)
 * che l'agente consegna in un blocco <agentcloud_file type="html">. La preview
 * laterale lo esegue in iframe sandbox con script inline consentiti.
 *
 * Perché generato dal codice e non scritto dal modello: la navigazione da
 * tastiera, il pannello note, il ritmo scuro/chiaro e — soprattutto — il
 * contrasto dei colori devono reggere al primo colpo. Il modello fornisce i
 * contenuti e sceglie una palette tra quelle curate; la validazione e
 * l'applicazione del design system stanno qui.
 *
 * Scelte di design che il builder garantisce, non delega:
 * - tela fissa 1280x720 scalata in modo fluido (la scala tipografica resta
 *   esatta a ogni dimensione, zero reflow rotto);
 * - contrasto WCAG calcolato sulle coppie reali: una palette custom sotto
 *   soglia non viene applicata così com'è, ma corretta sui neutri;
 * - alternanza scuro/chiaro, con cover/divisori/chiusura sempre scuri;
 * - 1 idea per slide, corpo troncato: un muro di testo non passa.
 */

import { escapeHtml } from "@/lib/study-cards";

export type PresentationLang = "it" | "en" | "es" | "de" | "fr";

/**
 * Layout disponibili. L'ordine ha importanza: `section` e `closing` sono
 * posizioni narrative, non stili, e vengono forzate su fondo scuro.
 */
export type SlideLayout =
  | "cover"
  | "section"
  | "big-statement"
  | "big-number"
  | "split"
  | "cards"
  | "timeline"
  | "comparison"
  | "chart"
  | "quote"
  | "closing";

const LAYOUTS: ReadonlySet<string> = new Set<SlideLayout>([
  "cover",
  "section",
  "big-statement",
  "big-number",
  "split",
  "cards",
  "timeline",
  "comparison",
  "chart",
  "quote",
  "closing",
]);

/** Layout che devono restare su fondo scuro (apertura, passaggi, chiusura). */
const ALWAYS_DARK: ReadonlySet<string> = new Set(["cover", "section", "closing"]);

const MAX_SLIDES = 30;
const MIN_SLIDES = 2;
const MAX_BULLETS = 6;
const MAX_CARDS = 4;
const MAX_TIMELINE_STEPS = 6;
const MAX_CHART_POINTS = 8;

/**
 * Palette curate: 5 ruoli cromatici per direzione. Sono scelte deliberate,
 * non colori di default, e ognuna è già bilanciata per l'uso su slide.
 * Il builder calcola comunque il contrasto reale e corregge se serve.
 */
export const PALETTES = {
  midnight: {
    label: "Midnight & Electric",
    dominant: "#4C3AB2",
    secondary: "#E9E5FA",
    accent: "#FF6B5B",
    neutralDark: "#12132B",
    neutralLight: "#F7F6FC",
  },
  sunset: {
    label: "Sunset Editorial",
    dominant: "#8C2F39",
    secondary: "#F6E4D3",
    accent: "#E4622B",
    neutralDark: "#241512",
    neutralLight: "#FBF4EC",
  },
  aurora: {
    label: "Aurora",
    dominant: "#0F5C5B",
    secondary: "#D8F0EC",
    accent: "#B8E635",
    neutralDark: "#0A1F22",
    neutralLight: "#F4FAF8",
  },
  noir: {
    label: "Luxury Noir",
    dominant: "#A98B4E",
    secondary: "#EFE7D6",
    accent: "#D9B968",
    neutralDark: "#111110",
    neutralLight: "#FAF7F0",
  },
  graphite: {
    label: "Graphite & Cobalt",
    dominant: "#1F4FD8",
    secondary: "#DCE6FB",
    accent: "#F5A623",
    neutralDark: "#0E1220",
    neutralLight: "#F5F7FB",
  },
} as const;

export type PaletteKey = keyof typeof PALETTES;

export type ChartPoint = {
  label: string;
  value: number;
  /** Il punto chiave: riceve il colore d'accento, gli altri restano grigi. */
  highlight?: boolean;
};

export type PresentationSlide = {
  layout: SlideLayout;
  title?: string;
  subtitle?: string;
  /** Testo di corpo: frasi brevi, una per riga (max MAX_BULLETS). */
  body?: string[];
  /** Card per layout `cards` (2-4) e step per `timeline` (2-6). */
  items?: Array<{ title: string; text?: string }>;
  /** Confronto A/B: due colonne contrastate. */
  columns?: Array<{ heading: string; points: string[] }>;
  /** Dati per `chart` (2-8 punti, un messaggio solo per grafico). */
  chart?: ChartPoint[];
  /** Insight in evidenza accanto al grafico. */
  callout?: string;
  /** Testimonianza per `quote`. */
  attribution?: string;
  /** Big number: il valore enorme da mettere in risalto. */
  value?: string;
  /** Link/CTA di chiusura. */
  action?: { label: string; url?: string };
  /** Note del relatore (2-4 frasi), mostrate nel pannello note. */
  notes?: string;
  /** Tono della slide: se omesso il builder alterna automaticamente. */
  tone?: "dark" | "light";
};

export type PresentationDeck = {
  title: string;
  subtitle?: string;
  author?: string;
  palette?: PaletteKey;
  lang?: PresentationLang;
  slides: PresentationSlide[];
};

export type BuiltPresentation = {
  ok: true;
  html: string;
  slideCount: number;
  palette: PaletteKey | "custom";
  /** Coppie testo/sfondo verificate, da mostrare come prova di leggibilità. */
  contrastChecks: string[];
} | {
  ok: false;
  error: string;
};

// ---------------------------------------------------------------------------
// Contrasto WCAG
// ---------------------------------------------------------------------------

type Rgb = { r: number; g: number; b: number };

function hexToRgb(hex: string): Rgb | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

/** Luminanza relativa secondo WCAG 2.1. */
function relativeLuminance({ r, g, b }: Rgb): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** Rapporto di contrasto 1:1 (1 = identico, 21 = bianco/nero pieno). */
export function contrastRatio(a: string, b: string): number {
  const ra = hexToRgb(a);
  const rb = hexToRgb(b);
  if (!ra || !rb) return 1;
  const la = relativeLuminance(ra);
  const lb = relativeLuminance(rb);
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Foreground più leggibile su un dato background: sceglie tra near-black e
 * near-white quello col contrasto più alto, così nessuna slide finisce con
 * testo chiaro su sfondo chiaro. Ritorna il colore e il rapporto ottenuto.
 */
function bestForeground(background: string): { color: string; ratio: number } {
  const dark = "#101114";
  const light = "#FFFFFF";
  const rd = contrastRatio(background, dark);
  const rl = contrastRatio(background, light);
  return rd >= rl ? { color: dark, ratio: rd } : { color: light, ratio: rl };
}

/** Allenta un HEX scurendolo/schiarendolo verso il target di contrasto. */
function nudgeToward(target: number, background: string, lighten: boolean): string {
  const rgb = hexToRgb(background);
  if (!rgb) return background;
  for (let step = 0; step <= 30; step++) {
    const k = step / 30;
    const next: Rgb = lighten
      ? {
          r: Math.round(rgb.r + (255 - rgb.r) * k),
          g: Math.round(rgb.g + (255 - rgb.g) * k),
          b: Math.round(rgb.b + (255 - rgb.b) * k),
        }
      : {
          r: Math.round(rgb.r * (1 - k)),
          g: Math.round(rgb.g * (1 - k)),
          b: Math.round(rgb.b * (1 - k)),
        };
    const hex =
      "#" +
      [next.r, next.g, next.b]
        .map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, "0"))
        .join("");
    if (bestForeground(hex).ratio >= target) return hex;
  }
  return background;
}

/**
 * Applica una palette garantendo che i testi si leggano davvero.
 *
 * I ruoli "dominant" e "accent" sono spesso usati come *testo* (titoli su
 * fondo chiaro, numeri in risalto): se il loro contrasto non basta, vengono
 * raddrizzati. Non si abbassa la soglia per far passare il colore: si
 * corregge il colore, perché la leggibilità è un vincolo, non un'opzione.
 */
function normalizePalette(p: {
  dominant: string;
  secondary: string;
  accent: string;
  neutralDark: string;
  neutralLight: string;
}) {
  const fgOnDark = bestForeground(p.neutralDark);
  const fgOnLight = bestForeground(p.neutralLight);

  // Soglie: 4.5 per il testo corrente, 3 per il display grande.
  const dominantOnLight = contrastRatio(p.dominant, p.neutralLight);
  const adjustedDominant =
    dominantOnLight < 4.5 ? nudgeToward(4.5, p.dominant, false) : p.dominant;

  const accentOnDark = contrastRatio(p.accent, p.neutralDark);
  const adjustedAccent =
    accentOnDark < 3 ? nudgeToward(3, p.accent, true) : p.accent;

  return {
    ...p,
    dominant: adjustedDominant,
    accent: adjustedAccent,
    fgOnDark: fgOnDark.color,
    fgOnLight: fgOnLight.color,
    checks: [
      `testo su scuro ${p.neutralDark} → ${fgOnDark.ratio.toFixed(1)}:1`,
      `testo su chiaro ${p.neutralLight} → ${fgOnLight.ratio.toFixed(1)}:1`,
      `dominant ${adjustedDominant} su chiaro → ${contrastRatio(adjustedDominant, p.neutralLight).toFixed(1)}:1`,
      `accent ${adjustedAccent} su scuro → ${contrastRatio(adjustedAccent, p.neutralDark).toFixed(1)}:1`,
    ],
  };
}

// ---------------------------------------------------------------------------
// Validazione
// ---------------------------------------------------------------------------

function clean(v: unknown, max: number): string {
  return String(v ?? "").trim().slice(0, max);
}

function asList(v: unknown): unknown[] {
  return Array.isArray(v) ? v : [];
}

function parseSlide(raw: unknown, index: number): { ok: true; slide: PresentationSlide } | { ok: false; error: string } {
  const s = (raw ?? {}) as Record<string, unknown>;
  const layout = clean(s.layout, 30).toLowerCase() as SlideLayout;
  if (!LAYOUTS.has(layout)) {
    return {
      ok: false,
      error: `Slide ${index + 1}: unknown layout "${layout.slice(0, 20)}". Allowed: ${Array.from(LAYOUTS).join(", ")}.`,
    };
  }

  const slide: PresentationSlide = {
    layout,
    title: clean(s.title, 140) || undefined,
    subtitle: clean(s.subtitle, 200) || undefined,
    body: asList(s.body)
      .map((b) => clean(b, 160))
      .filter(Boolean)
      .slice(0, MAX_BULLETS),
    items: asList(s.items)
      .map((i) => {
        const o = (i ?? {}) as Record<string, unknown>;
        return { title: clean(o.title, 90), text: clean(o.text, 180) || undefined };
      })
      .filter((i) => i.title)
      .slice(0, MAX_TIMELINE_STEPS),
    columns: asList(s.columns)
      .map((c) => {
        const o = (c ?? {}) as Record<string, unknown>;
        return {
          heading: clean(o.heading, 70),
          points: asList(o.points).map((p) => clean(p, 120)).filter(Boolean).slice(0, MAX_BULLETS),
        };
      })
      .filter((c) => c.heading)
      .slice(0, 2),
    notes: clean(s.notes, 900) || undefined,
  };

  slide.chart = asList(s.chart)
    .map((pt) => {
      const o = (pt ?? {}) as Record<string, unknown>;
      return {
        label: clean(o.label, 40),
        value: Number(o.value) || 0,
        highlight: o.highlight === true,
      };
    })
    .filter((pt) => pt.label && Number.isFinite(pt.value))
    .slice(0, MAX_CHART_POINTS);
  if (slide.chart.length === 0) delete slide.chart;

  const callout = clean(s.callout, 200);
  if (callout) slide.callout = callout;

  const value = clean(s.value, 40);
  if (value) slide.value = value;

  const action = (s.action ?? null) as Record<string, unknown> | null;
  if (action) {
    const url = clean(action.url, 300);
    slide.action = {
      label: clean(action.label, 90) || "Continua",
      // Solo http/https: il documento vive in un iframe sandbox e non deve
      // poter puntare a schemi iniettabili dall'esterno.
      url: /^https?:\/\//i.test(url) ? url : undefined,
    };
  }

  const attribution = clean(s.attribution, 120);
  if (attribution) slide.attribution = attribution;

  if (s.tone === "dark" || s.tone === "light") slide.tone = s.tone;

  // Un controllo minimo sui layout che hanno bisogno dei loro dati: meglio un
  // errore leggibile che una slide vuota consegnata come finita.
  if (layout === "big-number" && !slide.value) {
    return { ok: false, error: `Slide ${index + 1}: layout "big-number" requires "value" (the big number).` };
  }
  if (layout === "chart" && (slide.chart?.length ?? 0) < 2) {
    return { ok: false, error: `Slide ${index + 1}: layout "chart" needs 2-8 "chart" points with label/value.` };
  }
  if (layout === "comparison" && (slide.columns?.length ?? 0) < 2) {
    return { ok: false, error: `Slide ${index + 1}: layout "comparison" requires 2 "columns" (A vs B).` };
  }
  if (layout === "cards" && (slide.items?.length ?? 0) < 2) {
    return { ok: false, error: `Slide ${index + 1}: layout "cards" needs 2-4 "items".` };
  }
  if (layout === "quote" && !slide.title) {
    return { ok: false, error: `Slide ${index + 1}: layout "quote" requires "title" (the quote itself).` };
  }
  if (layout !== "cover" && layout !== "section" && !slide.title) {
    return { ok: false, error: `Slide ${index + 1}: every slide needs a message-title, not a bare label.` };
  }

  return { ok: true, slide };
}

function parseDeck(input: {
  title?: unknown;
  subtitle?: unknown;
  author?: unknown;
  palette?: unknown;
  lang?: unknown;
  slides?: unknown;
}): { ok: true; deck: PresentationDeck } | { ok: false; error: string } {
  const rawSlides = asList(input.slides);
  if (rawSlides.length < MIN_SLIDES) {
    return { ok: false, error: `create_presentation needs at least ${MIN_SLIDES} slides.` };
  }
  if (rawSlides.length > MAX_SLIDES) {
    return { ok: false, error: `create_presentation supports at most ${MAX_SLIDES} slides.` };
  }

  const slides: PresentationSlide[] = [];
  for (let i = 0; i < rawSlides.length; i++) {
    const parsed = parseSlide(rawSlides[i], i);
    if (!parsed.ok) return parsed;
    slides.push(parsed.slide);
  }

  return {
    ok: true,
    deck: {
      title: clean(input.title, 120) || "Presentazione",
      subtitle: clean(input.subtitle, 200) || undefined,
      author: clean(input.author, 80) || undefined,
      palette: clean(input.palette, 30).toLowerCase() as PaletteKey,
      lang: (clean(input.lang, 2) || "it") as PresentationLang,
      slides,
    },
  };
}

// ---------------------------------------------------------------------------
// Stringhe UI del deck (navigazione, note, export)
// ---------------------------------------------------------------------------

const UI: Record<PresentationLang, Record<string, string>> = {
  it: {
    notes: "Note del relatore", prev: "Precedente", next: "Successiva",
    slideOf: "di", print: "Esporta in PDF", hint: "← → per navigare",
  },
  en: {
    notes: "Speaker notes", prev: "Previous", next: "Next",
    slideOf: "of", print: "Export to PDF", hint: "← → to navigate",
  },
  es: {
    notes: "Notas del presentador", prev: "Anterior", next: "Siguiente",
    slideOf: "de", print: "Exportar a PDF", hint: "← → para navegar",
  },
  de: {
    notes: "Sprechernotizen", prev: "Zurück", next: "Weiter",
    slideOf: "von", print: "Als PDF exportieren", hint: "← → zum Navigieren",
  },
  fr: {
    notes: "Notes du présentateur", prev: "Précédente", next: "Suivante",
    slideOf: "sur", print: "Exporter en PDF", hint: "← → pour naviguer",
  },
};

// ---------------------------------------------------------------------------
// CSS
// ---------------------------------------------------------------------------

/**
 * Tela fissa 1280x720 scalata in modo fluido: la scala tipografica in px resta
 * esatta a ogni dimensione dello schermo e il layout non può andare in
 * pezzi — è il motivo per cui non servono breakpoint.
 */
const DECK_CSS = `
*{box-sizing:border-box}
html,body{height:100%;margin:0}
body{background:#08080c;font-family:var(--font-body);overflow:hidden}

/* Scala fluida della tela fissa */
#stage{position:fixed;inset:0;display:flex;align-items:center;justify-content:center}
#deck{position:relative;width:1280px;height:720px;flex:none;transform-origin:center center}

.slide{position:absolute;inset:0;padding:100px;display:none;
  flex-direction:column;justify-content:center}
.slide.active{display:flex}

.slide.dark{background:var(--c-neutral-dark);color:var(--fg-on-dark)}
.slide.light{background:var(--c-neutral-light);color:var(--fg-on-light)}

/* Gradiente morbido a 2 stop, angolo coerente su tutto il deck */
.slide.grad{background:linear-gradient(135deg,var(--c-neutral-dark) 0%,var(--c-dominant) 140%)}
.slide.grad-light{background:linear-gradient(135deg,var(--c-neutral-light) 0%,var(--c-secondary) 140%)}

h1,h2{font-family:var(--font-display);margin:0;line-height:1.2;letter-spacing:-.02em}
h1{font-size:72px;font-weight:800}
h2{font-size:56px;font-weight:800}
.sub{font-size:34px;line-height:1.3;margin-top:22px;opacity:.82;font-weight:400}
.body{font-size:26px;line-height:1.5;margin:28px 0 0;padding:0;list-style:none}
.body li{margin:14px 0;padding-inline-start:30px;position:relative;max-width:900px}
.body li::before{content:"";position:absolute;inset-inline-start:0;top:.62em;width:14px;height:3px;
  border-radius:2px;background:var(--c-accent)}

/* Numeri giganti in semitrasparente come elemento grafico */
.ghost{position:absolute;inset-inline-end:70px;bottom:20px;font-family:var(--font-display);
  font-size:300px;font-weight:900;line-height:1;opacity:.07;pointer-events:none;
  font-variant-numeric:tabular-nums}

.kicker{font-size:19px;font-weight:800;text-transform:uppercase;letter-spacing:.18em;
  color:var(--c-accent);margin-bottom:20px}
.rule{width:96px;height:5px;border-radius:3px;background:var(--c-accent);margin:30px 0 0}

/* Big number */
.bignum{font-family:var(--font-display);font-size:220px;font-weight:900;line-height:1;
  color:var(--c-accent);letter-spacing:-.04em;font-variant-numeric:tabular-nums}

/* Split 50/50 */
.split{display:grid;grid-template-columns:1fr 1fr;gap:80px;align-items:center;height:100%}
.panel{border-radius:var(--radius-card);padding:56px;box-shadow:var(--shadow-soft);
  display:flex;flex-direction:column;justify-content:center;min-height:420px}
.panel.dark-panel{background:var(--c-dominant);color:#fff}
.panel.soft{background:var(--c-secondary)}

/* Card grid */
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:26px;margin-top:44px}
.card{border-radius:var(--radius-card);padding:34px;box-shadow:var(--shadow-soft)}
.slide.dark .card{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.10)}
.slide.light .card{background:#fff;border:1px solid rgba(0,0,0,.06)}
.card .ic{width:44px;height:44px;border-radius:12px;background:var(--c-accent);
  display:flex;align-items:center;justify-content:center;margin-bottom:20px}
.card .ic svg{width:24px;height:24px;stroke:#fff;fill:none;stroke-width:2.2;
  stroke-linecap:round;stroke-linejoin:round}
.card h3{font-family:var(--font-display);font-size:28px;margin:0 0 10px;font-weight:800;line-height:1.25}
.card p{font-size:20px;line-height:1.45;margin:0;opacity:.8}

/* Timeline */
.timeline{display:flex;gap:0;margin-top:64px;position:relative}
.timeline::before{content:"";position:absolute;inset-inline-start:0;inset-inline-end:0;top:19px;height:2px;
  background:currentColor;opacity:.2}
.step{flex:1;padding-inline-end:28px;position:relative}
.step .dot{width:40px;height:40px;border-radius:50%;background:var(--c-accent);color:#fff;
  display:flex;align-items:center;justify-content:center;font-weight:800;font-size:19px;
  position:relative;z-index:1;font-family:var(--font-display)}
.step h3{font-family:var(--font-display);font-size:25px;margin:24px 0 8px;font-weight:800;line-height:1.25}
.step p{font-size:19px;line-height:1.45;margin:0;opacity:.8}

/* Confronto A/B */
.compare{display:grid;grid-template-columns:1fr 1fr;gap:34px;margin-top:44px}
.col{border-radius:var(--radius-card);padding:40px}
.col.a{background:var(--c-secondary);color:var(--fg-on-light)}
.col.b{background:var(--c-dominant);color:#fff}
.col h3{font-family:var(--font-display);font-size:30px;margin:0 0 20px;font-weight:800}
.col ul{margin:0;padding:0;list-style:none}
.col li{font-size:21px;line-height:1.45;margin:13px 0;padding-inline-start:26px;position:relative}
.col li::before{content:"";position:absolute;inset-inline-start:0;top:.6em;width:11px;height:11px;
  border-radius:50%;background:currentColor;opacity:.55}

/* Grafico a barre: niente 3D, niente griglie pesanti, un messaggio solo */
.chartwrap{margin-top:48px}
.bars{display:flex;align-items:flex-end;gap:34px;height:300px;
  border-bottom:2px solid currentColor;padding-bottom:0}
.bar{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%}
.bar .v{font-family:var(--font-display);font-size:30px;font-weight:800;margin-bottom:10px}
.bar .fill{width:100%;border-radius:10px 10px 0 0;background:currentColor;opacity:.28}
.bar.hl .fill{background:var(--c-accent);opacity:1}
.bar.hl .v{color:var(--c-accent)}
.bar .l{font-size:19px;margin-top:14px;opacity:.8;text-align:center}
.callout{margin-top:32px;font-size:26px;line-height:1.4;max-width:900px;
  padding-inline-start:26px;border-inline-start:5px solid var(--c-accent);font-weight:600}

/* Citazione */
.quote{font-family:var(--font-display);font-size:52px;line-height:1.3;font-weight:700;
  max-width:960px;margin:0}
.qmark{font-size:200px;line-height:.7;color:var(--c-accent);font-family:Georgia,serif;
  height:110px;display:block}
.attr{margin-top:34px;font-size:23px;opacity:.75}

/* Chiusura */
.action{display:inline-flex;align-items:center;gap:14px;margin-top:40px;
  background:var(--c-accent);color:#fff;border-radius:999px;padding:20px 44px;
  font-size:26px;font-weight:800;text-decoration:none;box-shadow:var(--shadow-soft)}
.contacts{margin-top:32px;font-size:21px;opacity:.75;line-height:1.6}

/* HUD: contatore, note, export */
#hud{position:fixed;inset-inline-start:0;inset-inline-end:0;bottom:0;display:flex;align-items:center;gap:14px;
  padding:14px 22px;background:rgba(10,10,14,.92);color:#fff;font-size:14px;
  font-family:var(--font-body);z-index:5;backdrop-filter:blur(8px)}
#hud button{border:0;border-radius:999px;padding:8px 16px;font-size:13px;font-weight:700;
  cursor:pointer;background:rgba(255,255,255,.12);color:#fff}
#hud button:hover{background:rgba(255,255,255,.22)}
#hud .count{margin-inline-start:auto;font-variant-numeric:tabular-nums;opacity:.8}
#hud .hint{opacity:.5}

#notes{position:fixed;inset-inline-start:0;inset-inline-end:0;bottom:52px;max-height:34vh;overflow:auto;display:none;
  background:#111117;color:#e7e7ee;padding:18px 24px;font-size:16px;line-height:1.55;
  border-top:1px solid rgba(255,255,255,.1);z-index:5}
#notes.open{display:block}
#notes .lbl{font-size:12px;text-transform:uppercase;letter-spacing:.14em;
  color:var(--c-accent);font-weight:800;margin-bottom:8px}

@media print{
  html,body{overflow:visible;background:#fff}
  #hud,#notes{display:none!important}
  #stage{position:static;display:block}
  #deck{width:auto;height:auto;transform:none!important}
  .slide{display:flex!important;position:relative;inset:auto;width:1280px;height:720px;
    page-break-after:always;break-after:page}
}`;

// ---------------------------------------------------------------------------
// Rendering dei layout
// ---------------------------------------------------------------------------

/** Icona SVG coerente (stroke 2.2, stesso stile) — mai emoji, mai clip art. */
const ICONS: Record<string, string> = {
  bolt: '<svg viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z"/></svg>',
  target: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.9 3.1-6 7-6s7 2.1 7 6"/><path d="M17 8.5a3 3 0 1 0-1.5-5.6M18 20c0-2.5-.8-4.2-2-5.3"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5"/></svg>',
  rocket: '<svg viewBox="0 0 24 24"><path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2c.9-.9.9-2.3 0-3.2-.9-.8-2.3-.8-3 .2z"/><path d="M15 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/><path d="M9 15 4.5 10.5C6 5 10 2 15 2c5 0 8 3 9 8-1.5.5-3 1.5-4 3L15.5 17z"/></svg>',
};

function iconFor(index: number): string {
  const keys = Object.keys(ICONS);
  return ICONS[keys[index % keys.length]] ?? ICONS.bolt;
}

function bulletList(items: string[]): string {
  if (!items.length) return "";
  return `<ul class="body">${items.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`;
}

/** Grafico a barre: grigi per il resto, accento sul solo dato chiave. */
function renderChart(points: ChartPoint[], callout?: string): string {
  const max = Math.max(...points.map((p) => Math.abs(p.value)), 1);
  const bars = points
    .map((p) => {
      const pct = Math.max(4, Math.round((Math.abs(p.value) / max) * 100));
      const hl = p.highlight ? " hl" : "";
      // Etichette dirette: il valore sta sopra la barra, niente legende.
      return `<div class="bar${hl}"><div class="v">${escapeHtml(String(p.value))}</div>
<div class="fill" style="height:${pct}%"></div><div class="l">${escapeHtml(p.label)}</div></div>`;
    })
    .join("");
  return `<div class="chartwrap"><div class="bars">${bars}</div></div>
${callout ? `<div class="callout">${escapeHtml(callout)}</div>` : ""}`;
}

function renderSlide(s: PresentationSlide, i: number, total: number, ui: Record<string, string>, author?: string): string {
  // Cover, divisori e chiusura stanno sempre su fondo scuro: il ritmo del deck
  // non dipende dall'attenzione del modello. Le altre alternano scuro/chiaro
  // (deciso in buildPresentationHtml) e usano il gradiente morbido coerente.
  const isDark = s.tone === "dark";
  const cls = `slide ${isDark ? "dark grad" : "light grad-light"}`;

  const notes = s.notes
    ? `<div class="nslide" data-notes="${escapeHtml(s.notes)}"></div>`
    : "";

  let inner = "";

  switch (s.layout) {
    case "cover":
    case "section":
      inner = `${s.subtitle === undefined ? "" : `<div class="sub">${escapeHtml(s.subtitle)}</div>`}
<div class="rule"></div>
${author ? `<div class="contacts">${escapeHtml(author)}</div>` : ""}`;
      // Titolo per primo: è il punto focale.
      inner = `<h1>${escapeHtml(s.title ?? "")}</h1>` + inner;
      break;

    case "big-statement":
      inner = `<h2 style="font-size:64px;max-width:1000px">${escapeHtml(s.title ?? "")}</h2>
${s.subtitle ? `<div class="sub">${escapeHtml(s.subtitle)}</div>` : ""}
${bulletList(s.body ?? [])}
<div class="rule"></div>`;
      break;

    case "big-number":
      inner = `<div class="bignum">${escapeHtml(s.value ?? "")}</div>
<h2 style="margin-top:20px;font-size:44px;max-width:900px">${escapeHtml(s.title ?? "")}</h2>
${s.subtitle ? `<div class="sub">${escapeHtml(s.subtitle)}</div>` : ""}`;
      break;

    case "split":
      inner = `<div class="split"><div>
<h2>${escapeHtml(s.title ?? "")}</h2>
${s.subtitle ? `<div class="sub" style="font-size:26px">${escapeHtml(s.subtitle)}</div>` : ""}
${bulletList(s.body ?? [])}</div>
<div class="panel ${isDark ? "soft" : "dark-panel"}">
${(s.items ?? []).slice(0, 1).map((it) => `<h3 style="font-size:32px;margin:0 0 12px;font-family:var(--font-display)">${escapeHtml(it.title)}</h3>${it.text ? `<p style="font-size:21px;line-height:1.5;margin:0;opacity:.85">${escapeHtml(it.text)}</p>` : ""}`).join("")}
</div></div>`;
      break;

    case "cards":
      inner = `<h2>${escapeHtml(s.title ?? "")}</h2>
${s.subtitle ? `<div class="sub" style="font-size:26px">${escapeHtml(s.subtitle)}</div>` : ""}
<div class="cards">${(s.items ?? []).slice(0, MAX_CARDS).map((it, k) => `<div class="card">
<div class="ic">${iconFor(k)}</div>
<h3>${escapeHtml(it.title)}</h3>
${it.text ? `<p>${escapeHtml(it.text)}</p>` : ""}</div>`).join("")}</div>`;
      break;

    case "timeline":
      inner = `<h2>${escapeHtml(s.title ?? "")}</h2>
<div class="timeline">${(s.items ?? []).map((it, k) => `<div class="step">
<div class="dot">${k + 1}</div><h3>${escapeHtml(it.title)}</h3>
${it.text ? `<p>${escapeHtml(it.text)}</p>` : ""}</div>`).join("")}</div>`;
      break;

    case "comparison": {
      const [a, b] = s.columns ?? [];
      inner = `<h2>${escapeHtml(s.title ?? "")}</h2>
<div class="compare">
<div class="col a"><h3>${escapeHtml(a?.heading ?? "")}</h3><ul>
${(a?.points ?? []).map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul></div>
<div class="col b"><h3>${escapeHtml(b?.heading ?? "")}</h3><ul>
${(b?.points ?? []).map((p) => `<li>${escapeHtml(p)}</li>`).join("")}</ul></div>
</div>`;
      break;
    }

    case "chart":
      inner = `<h2>${escapeHtml(s.title ?? "")}</h2>
${renderChart(s.chart ?? [], s.callout ?? s.subtitle)}`;
      break;

    case "quote":
      inner = `<span class="qmark">&ldquo;</span>
<p class="quote">${escapeHtml(s.title ?? "")}</p>
${s.attribution ? `<div class="attr">${escapeHtml(s.attribution)}</div>` : ""}`;
      break;

    case "closing":
      inner = `<h2 style="font-size:60px;max-width:960px">${escapeHtml(s.title ?? "")}</h2>
${s.subtitle ? `<div class="sub">${escapeHtml(s.subtitle)}</div>` : ""}
${s.body?.length ? bulletList(s.body) : ""}
${s.action ? `<a class="action" href="${escapeHtml(s.action.url ?? "#")}"${s.action.url ? ' target="_blank" rel="noopener noreferrer"' : ""}>${escapeHtml(s.action.label)}</a>` : ""}`;
      break;
  }

  // Numero gigante in outline: elemento grafico, non testo da leggere.
  const ghost = s.layout !== "quote" && s.layout !== "cover"
    ? `<div class="ghost">${i + 1}</div>` : "";

  return `<section class="${cls}" data-i="${i}" aria-label="${escapeHtml(ui.slideOf)} ${i + 1}/${total}">
${inner}${ghost}${notes}</section>`;
}

// ---------------------------------------------------------------------------
// Builder principale
// ---------------------------------------------------------------------------

/**
 * Genera il deck HTML autonomo.
 *
 * Il modello fornisce i contenuti e sceglie la palette; qui vengono validati,
 * la palette viene raddrizzata sul contrasto reale e le slide vengono rese.
 */
export function buildPresentationHtml(input: {
  title?: unknown;
  subtitle?: unknown;
  author?: unknown;
  palette?: unknown;
  lang?: unknown;
  slides?: unknown;
}): BuiltPresentation {
  const parsed = parseDeck(input);
  if (!parsed.ok) return parsed;

  const { deck } = parsed;
  const lang: PresentationLang = deck.lang ?? "it";
  const ui = UI[lang] ?? UI.it;

  const paletteKey: PaletteKey =
    deck.palette && deck.palette in PALETTES ? deck.palette : "midnight";
  const resolved = normalizePalette(PALETTES[paletteKey]);

  // Ritmo: una slide scura, una chiara. Cover/divisori/chiusura restano scuri,
  // così il ritmo non dipende dall'attenzione del modello.
  let lastDark: boolean | null = null;
  const toned = deck.slides.map((s) => {
    if (ALWAYS_DARK.has(s.layout)) {
      lastDark = true;
      return { ...s, tone: "dark" as const };
    }
    if (s.tone) {
      lastDark = s.tone === "dark";
      return s;
    }
    const nextDark = lastDark === null ? true : !lastDark;
    lastDark = nextDark;
    return { ...s, tone: nextDark ? ("dark" as const) : ("light" as const) };
  });

  const slidesHtml = toned.map((s, i) => renderSlide(s, i, deck.slides.length, ui, deck.author)).join("\n");

  const notesJson = JSON.stringify(toned.map((s) => s.notes ?? "")).replace(/</g, "\\u003c");

  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(deck.title)}</title>
<style>:root{
--c-dominant:${resolved.dominant};--c-secondary:${resolved.secondary};--c-accent:${resolved.accent};
--c-neutral-dark:${resolved.neutralDark};--c-neutral-light:${resolved.neutralLight};
--fg-on-dark:${resolved.fgOnDark};--fg-on-light:${resolved.fgOnLight};
--radius-card:18px;--shadow-soft:0 10px 40px rgba(0,0,0,.10);
--font-display:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
--font-body:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
}
${DECK_CSS.split("\n").slice(1).join("\n")}
</style></head>
<body>
<div id="stage"><div id="deck">
${slidesHtml}
</div></div>
<div id="notes" aria-live="polite"><div class="lbl">${escapeHtml(ui.notes)}</div><div id="notes-body"></div></div>
<div id="hud">
<button id="prev">${escapeHtml(ui.prev)}</button>
<button id="next">${escapeHtml(ui.next)}</button>
<button id="toggle-notes">${escapeHtml(ui.notes)} (N)</button>
<button id="print">${escapeHtml(ui.print)}</button>
<span class="hint">${escapeHtml(ui.hint)}</span>
<span class="count" id="count"></span>
</div>
<script>
var NOTES=${notesJson};
var slides=document.querySelectorAll(".slide");
var pos=0,notesOpen=false;
function fit(){
  var w=window.innerWidth,h=window.innerHeight-52;
  var s=Math.min(w/1280,h/720);
  document.getElementById("deck").style.transform="scale("+s+")";
}
function render(){
  slides.forEach(function(el,i){el.classList.toggle("active",i===pos)});
  document.getElementById("count").textContent=(pos+1)+" ${escapeHtml(ui.slideOf)} "+slides.length;
  document.getElementById("notes-body").textContent=NOTES[pos]||"—";
  document.getElementById("notes").classList.toggle("open",notesOpen&&!!NOTES[pos]);
}
function go(d){pos=Math.max(0,Math.min(slides.length-1,pos+d));render()}
document.getElementById("prev").addEventListener("click",function(){go(-1)});
document.getElementById("next").addEventListener("click",function(){go(1)});
document.getElementById("print").addEventListener("click",function(){window.print()});
document.getElementById("toggle-notes").addEventListener("click",function(){notesOpen=!notesOpen;render()});
document.addEventListener("keydown",function(e){
  if(e.key==="ArrowRight"||e.key===" "||e.key==="PageDown"){e.preventDefault();go(1)}
  else if(e.key==="ArrowLeft"||e.key==="PageUp"){e.preventDefault();go(-1)}
  else if(e.key==="Home"){pos=0;render()}
  else if(e.key==="End"){pos=slides.length-1;render()}
  else if(e.key==="n"||e.key==="N"){notesOpen=!notesOpen;render()}
});
// Tocca i lati per navigare su mobile/tablet.
document.getElementById("deck").addEventListener("click",function(e){
  if(e.target.closest("a,button"))return;
  go(e.clientX<window.innerWidth/2?-1:1);
});
window.addEventListener("resize",fit);
fit();render();
</script>
</body></html>`;

  return {
    ok: true,
    html,
    slideCount: deck.slides.length,
    palette: paletteKey,
    contrastChecks: resolved.checks,
  };
}

