// The four "Come funziona" scenes. Usage: node scenes.cjs <locale> <step...>
const { setup, cursor, scroll, startCapture, state, BASE } = require("./recorder.cjs");
const path = require("path");
const fs = require("fs");

const OUT = path.join(__dirname, "out");
fs.mkdirSync(OUT, { recursive: true });

const PROMPT = {
  it: "Rispondi alle email dei clienti arrivate oggi e proponi un orario a chi chiede un appuntamento.",
  en: "Answer today's customer emails and offer a time to anyone asking for a meeting.",
};
const FILTER = { it: "Assistenza clienti", en: "Customer service" };

// Every step waits for a fixed second (`cap.at`): the landing camera (CAMERA in
// HowItWorksSection.tsx) follows the same clock.
const SCENES = {
  // 1. Scegli l'agente: catalogo → filtro → Agente Supporto Clienti.
  async 1({ page, c }) {
    await state({ owned: false });
    await page.goto(`${BASE}/agents`, { waitUntil: "networkidle" });
    await page.waitForTimeout(600);
    const filter = page.getByRole("button", { name: new RegExp(FILTER[page.__locale], "i") }).first();
    const cap = await startCapture(page);
    await cap.at(0.8);
    await scroll(page, 520, 1300);
    await cap.at(2.5);
    await c.click(filter, 800);
    // Finisce sul catalogo: il fotogramma finale fa da locandina e non deve mostrare prezzi.
    await cap.at(4.8);
    await c.to(page.locator('a[href$="/agents/support-agent"]').first(), 1000);
    await cap.at(8);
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
    const connect = page.locator('a[href="/api/auth/google/connect"]').first();
    const top = (await connect.boundingBox()).y;
    const cap = await startCapture(page);
    await cap.at(0.9);
    // Al centro dello schermo: più in basso lo coprirebbe il dock.
    await scroll(page, top - 480, 1500);
    await cap.at(2.8);
    await c.to(connect, 1000);
    await cap.at(4.2);
    await c.click(connect, 100);
    await page.waitForURL("**status=connected**");
    await page.waitForLoadState("load");
    await c.park();
    await cap.at(7);
    await scroll(page, top - 480, 1500);
    await cap.at(11);
    return cap;
  },

  // 3. L'agente lavora: legge le email, controlla l'agenda, prepara le risposte.
  async 3({ page, c }) {
    await page.route("**/api/agent/run", (route) =>
      route.continue({ url: `http://localhost:54321/__sse/${page.__locale}` }),
    );
    await page.goto(`${BASE}/chat?agent=support-agent`, { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    const prompt = PROMPT[page.__locale];
    const cap = await startCapture(page);
    await cap.at(0.3);
    await c.click(page.locator("textarea").first(), 800);
    for (let i = 0; i < prompt.length; i += 2) {
      await cap.at(1.6 + (3.2 * i) / prompt.length);
      await page.keyboard.insertText(prompt.slice(i, i + 2));
    }
    await cap.at(5.2);
    await page.keyboard.press("Enter");
    await c.moveTo(1180, 700, 900);
    await cap.at(14.5);
    return cap;
  },

  // 4. Dashboard: visitatori del sito, tempo risparmiato, prossime automazioni, dock.
  async 4({ page, c }) {
    await page.goto(`${BASE}/dashboard`, { waitUntil: "networkidle" });
    await page.waitForTimeout(1200);
    const cap = await startCapture(page);
    await cap.at(0.8);
    await c.moveTo(420, 330, 900);
    await cap.at(2.8);
    await scroll(page, 440, 1500);
    await cap.at(4.6);
    await c.moveTo(860, 250, 900);
    await cap.at(6.6);
    await scroll(page, 330, 1300);
    await cap.at(8.2);
    await c.moveTo(150, 735, 800);
    await cap.at(9.2);
    await c.moveTo(800, 735, 1900);
    await cap.at(12);
    return cap;
  },
};

(async () => {
  const [locale, ...steps] = process.argv.slice(2);
  await state({ locale, shopify: false, google: true, slack: true });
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
    await state({ shopify: false, google: true, slack: true, owned: true });
  }
})();
