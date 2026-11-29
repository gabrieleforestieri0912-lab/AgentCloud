import puppeteer from "puppeteer-core";

const browser = await puppeteer.launch({
  executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: "new",
  args: ["--no-sandbox"],
});

const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto("http://localhost:3000/chat", { waitUntil: "networkidle2" });
await new Promise((r) => setTimeout(r, 2500));
await page.screenshot({ path: "shots/chat.png" });
console.log(await page.evaluate(() => location.pathname));
const info = await page.evaluate(() => {
  const el = document.querySelector(".o3d-panel");
  if (!el) return "no panel";
  const s = getComputedStyle(el);
  return { cls: el.className.slice(0, 80), bg: s.backgroundImage.slice(0, 50), sh: s.boxShadow.slice(0, 100) };
});
console.log(JSON.stringify(info));
await browser.close();
