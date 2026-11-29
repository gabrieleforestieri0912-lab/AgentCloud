import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: "new",
  args: ["--no-sandbox"],
});

async function shot(url, out, { width = 1440, height = 900, theme = null, wait = 1200 } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  if (theme) {
    await page.evaluateOnNewDocument((t) => localStorage.setItem("agentcloud_theme", t), theme);
  }
  await page.goto(url, { waitUntil: "networkidle2" });
  await new Promise((r) => setTimeout(r, wait));
  await page.screenshot({ path: out });
  const info = await page.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return { cls: el.className.slice(0, 60), w: Math.round(r.width), h: Math.round(r.height), bg: s.backgroundImage.slice(0, 60), sh: s.boxShadow.slice(0, 120) };
    };
    return { panel: pick(".o3d-panel"), field: pick(".o3d-field"), html: document.documentElement.className };
  });
  console.log(out, JSON.stringify(info));
  await page.close();
}

await shot("http://localhost:3000/", "shots/hero-light.png");
await shot("http://localhost:3000/login", "shots/login-light.png");
await shot("http://localhost:3000/login", "shots/login-dark.png", { theme: "dark" });
await shot("http://localhost:3000/", "shots/hero-390.png", { width: 390, height: 844 });
await browser.close();
