// The four "Come funziona" scenes. Usage: node scenes.cjs <locale> <step...>
const { setup, cursor, scroll, startCapture, state, BASE } = require("./recorder.cjs");
const path = require("path");
const fs = require("fs");

const OUT = path.join(__dirname, "out");
fs.mkdirSync(OUT, { recursive: true });

const PROMPT = {
  it: "Quali sono i 3 prodotti più venduti questa settimana? Prepara un link al carrello per il primo.",
  en: "What were my 3 best sellers this week? Make a cart link for the top one.",
};
const FILTER = { it: "E-commerce e finanza", en: "E-commerce & finance" };

const SCENES = {
  // 1. Scegli l'agente: catalogo → filtro → scheda dell'agente.
  async 1({ page, c }) {
    await state({ owned: false });
    await page.goto(`${BASE}/agents`, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    const cap = await startCapture(page);
    await page.waitForTimeout(700);
    await scroll(page, 520, 1400);
    await page.waitForTimeout(500);
    const filter = page.getByRole("button", { name: new RegExp(FILTER[page.__locale], "i") }).first();
    if (await filter.count()) {
      await c.click(filter, 800);
      await page.waitForTimeout(900);
    }
    const card = page.locator('a[href="/agents/shopify-agent"]').first();
    await c.to(card, 900);
    await page.waitForTimeout(900);
    await c.click(card, 300);
    await page.waitForURL("**/agents/shopify-agent");
    await page.waitForLoadState("networkidle");
    await c.park();
    await page.waitForTimeout(700);
    const price = page.getByText(/€\s?9[.,]99/).first();
    if (await price.count()) await c.to(price, 900);
    await page.waitForTimeout(1600);
    return cap;
  },

  // 2. Collega: Gmail da "non connesso" a "connesso" con un click.
  async 2({ page, c }) {
    await state({ google: false });
    await page.route("**/api/auth/google/connect**", async (route) => {
      await state({ google: true });
      await route.fulfill({ status: 302, headers: { location: "/dashboard/connections?integration=google&status=connected" } });
    });
    await page.goto(`${BASE}/dashboard/connections`, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    const cap = await startCapture(page);
    await page.waitForTimeout(800);
    await scroll(page, 430, 1300);
    await page.waitForTimeout(400);
    const connect = page.locator('a[href="/api/auth/google/connect"]').first();
    await connect.scrollIntoViewIfNeeded();
    await c.to(connect, 1000);
    await page.waitForTimeout(500);
    await c.click(connect, 200);
    await page.waitForURL("**status=connected**");
    await page.waitForLoadState("networkidle");
    await c.park();
    await page.waitForTimeout(900);
    await scroll(page, 360, 1300);
    await page.waitForTimeout(1600);
    return cap;
  },

  // 3. L'agente lavora: domanda in chat, strumenti Shopify, link al carrello.
  async 3({ page, c }) {
    await page.route("**/api/agent/run", (route) =>
      route.continue({ url: `http://localhost:54321/__sse/${page.__locale}` }),
    );
    await page.goto(`${BASE}/chat?agent=shopify-agent`, { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    const cap = await startCapture(page);
    const box = page.locator("textarea").first();
    await c.click(box, 900);
    await page.waitForTimeout(250);
    await page.keyboard.type(PROMPT[page.__locale], { delay: 28 });
    await page.waitForTimeout(400);
    await page.keyboard.press("Enter");
    await c.moveTo(1180, 760, 900);
    await page.waitForTimeout(8000);
    return cap;
  },

  // 4. Dashboard: risultati del mese, prossime automazioni, budget.
  async 4({ page, c }) {
    await page.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    const cap = await startCapture(page);
    await page.waitForTimeout(900);
    await c.moveTo(520, 380, 1000);
    await page.waitForTimeout(1200);
    await c.moveTo(1010, 380, 900);
    await page.waitForTimeout(1200);
    await scroll(page, 600, 2000);
    await c.moveTo(560, 560, 900);
    await page.waitForTimeout(1800);
    return cap;
  },
};

(async () => {
  const [locale, ...steps] = process.argv.slice(2);
  await state({ locale, shopify: true, google: true, slack: true });
  for (const step of steps) {
    const { browser, page } = await setup(locale);
    page.__locale = locale;
    const c = cursor(page);
    // Warm-up visit so dev compilation never shows up in the recording.
    const cap = await SCENES[step]({ page, c });
    const file = path.join(OUT, `step-${step}.${locale}.mp4`);
    const n = await cap.stop(file);
    console.log(step, locale, n, "frames", (fs.statSync(file).size / 1024).toFixed(0) + "KB");
    await browser.close();
    await state({ shopify: true, google: true, slack: true, owned: true });
  }
})();
