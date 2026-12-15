// Feature-card screenshots at 2x, cropped to the detail each card talks about.
// Usage: node stills.cjs <locale>
const { setup, scroll, state, BASE } = require("./recorder.cjs");
const { execFileSync } = require("child_process");
const path = require("path");
const fs = require("fs");

const OUT = path.join(__dirname, "out", "features");
fs.mkdirSync(OUT, { recursive: true });
const PROMPT = {
  it: "Quali sono i 3 prodotti più venduti questa settimana? Prepara un link al carrello per il primo.",
  en: "What were my 3 best sellers this week? Make a cart link for the top one.",
};

async function shot(page, name, clip, locale) {
  const png = path.join(OUT, `${name}.${locale}.png`);
  await page.mouse.move(-10, -10);
  await page.screenshot({ path: png, clip });
  // 1440 px wide is ~2x the largest card it lands in.
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", png, "-vf", "scale='min(1440,iw)':-2:flags=lanczos", "-c:v", "libwebp", "-quality", "82", png.replace(/\.png$/, ".webp")]);
  fs.rmSync(png);
}

const box = async (loc) => {
  await loc.scrollIntoViewIfNeeded();
  return loc.boundingBox();
};

(async () => {
  const locale = process.argv[2];
  await state({ locale, shopify: true, google: true, slack: true, owned: false });
  const { browser, page } = await setup(locale);
  page.__locale = locale;
  await page.addStyleTag({ content: "#__demo-cursor{display:none!important}" }).catch(() => {});

  // 1. Catalogo agenti: tre schede con prezzo e CTA.
  await page.goto(`${BASE}/agents`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "#__demo-cursor{display:none!important}" });
  await scroll(page, 560, 300);
  await page.waitForTimeout(1500);
  const firstCard = page.locator('a[href="/agents/shopify-agent"]').first();
  const fb = await firstCard.boundingBox();
  const grid = await firstCard.evaluate((el) => {
    let n = el; while (n && !(n.getBoundingClientRect().width > 300 && n.matches("article, li, div[class*=rounded]"))) n = n.parentElement;
    return n ? n.getBoundingClientRect().top : 200;
  });
  await scroll(page, grid - 120, 300);
  await page.waitForTimeout(900);
  const cta = await page.getByRole("button", { name: /Aggiungi al carrello|Add to cart/ }).first().boundingBox();
  await shot(page, "agents", { x: 20, y: 96, width: 1240, height: Math.min(700, cta.y + cta.height + 22 - 96) }, locale);
  void fb;

  await state({ owned: true });

  // 2. Connessioni: app collegate.
  await page.goto(`${BASE}/dashboard/connections`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "#__demo-cursor{display:none!important}" });
  const bar = await box(page.getByText(/^(Disponibili ora|Available now) ·/).first());
  await scroll(page, bar.y - 110, 300);
  await page.waitForTimeout(800);
  const hide = "nav[aria-label], [role=search], input[type=search]";
  void hide;
  const b2 = await page.getByText(/^(Disponibili ora|Available now) ·/).first().boundingBox();
  await shot(page, "integrations", { x: 300, y: b2.y - 14, width: 980, height: 560 }, locale);

  // 3. Chat: risposta con strumenti, tabella e link.
  await page.route("**/api/agent/run", (route) => route.continue({ url: `http://localhost:54321/__sse/${locale}` }));
  await page.goto(`${BASE}/chat?agent=shopify-agent`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "#__demo-cursor{display:none!important}" });
  await page.locator("textarea").first().fill(PROMPT[locale]);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(7500);
  await shot(page, "chat", { x: 360, y: 60, width: 760, height: 560 }, locale);

  // 4. Dashboard: risultati del mese e prossime esecuzioni.
  await page.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "#__demo-cursor{display:none!important}" });
  await page.waitForTimeout(800);
  const out = await page.getByText(/(Questo mese|This month)/).first().boundingBox();
  await shot(page, "dashboard", { x: 300, y: out.y - 46, width: 980, height: 372 }, locale);

  // 5. Agenti autonomi: automazioni programmate.
  await page.goto(`${BASE}/dashboard/schedules`, { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "#__demo-cursor{display:none!important}" });
  await page.waitForTimeout(800);
  await shot(page, "autonomous", { x: 300, y: 90, width: 980, height: 600 }, locale);

  await state({ owned: true });
  await browser.close();
  console.log("stills", locale, fs.readdirSync(OUT).filter((f) => f.includes(`.${locale}.`)));
})();
