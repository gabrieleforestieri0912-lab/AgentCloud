// Records a scripted scene as a sharp MP4: CDP screencast frames at 2x,
// re-timed to a constant 30 fps with ffmpeg. Draws a visible cursor.
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const login = require("./session.cjs");

const W = 1280, H = 800;
const BASE = "http://localhost:3100";

const CURSOR_JS = () => {
  const install = () => {
    if (document.getElementById("__demo-cursor")) return;
    const c = document.createElement("div");
    c.id = "__demo-cursor";
    c.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.6L10 19z" fill="#0d1b2a" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
    Object.assign(c.style, { position: "fixed", left: "0", top: "0", zIndex: 2147483647, pointerEvents: "none", transform: "translate(-200px,-200px)", transition: "transform 0s" });
    const ring = document.createElement("div");
    Object.assign(ring.style, { position: "fixed", width: "34px", height: "34px", marginLeft: "-17px", marginTop: "-17px", borderRadius: "50%", background: "rgba(46,155,247,.28)", zIndex: 2147483646, pointerEvents: "none", opacity: "0", transform: "scale(.4)", transition: "transform .35s ease-out, opacity .35s ease-out" });
    document.documentElement.append(ring, c);
    const pos = window.__demoPos || { x: -200, y: -200 };
    c.style.transform = `translate(${pos.x - 4}px,${pos.y - 3}px)`;
    window.addEventListener("mousemove", (e) => {
      window.__demoPos = { x: e.clientX, y: e.clientY };
      c.style.transform = `translate(${e.clientX - 4}px,${e.clientY - 3}px)`;
    }, true);
    window.addEventListener("mousedown", (e) => {
      ring.style.left = e.clientX + "px"; ring.style.top = e.clientY + "px";
      ring.style.transition = "none"; ring.style.opacity = "1"; ring.style.transform = "scale(.4)";
      requestAnimationFrame(() => { ring.style.transition = "transform .4s ease-out, opacity .4s ease-out"; ring.style.transform = "scale(1.4)"; ring.style.opacity = "0"; });
    }, true);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install); else install();
};

async function setup(locale) {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, locale: locale === "it" ? "it-IT" : "en-US" });
  await login(ctx, locale);
  await ctx.addInitScript(CURSOR_JS);
  const page = await ctx.newPage();
  return { browser, ctx, page };
}

function cursor(page) {
  let x = W * 0.6, y = H * 0.7;
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  return {
    async moveTo(tx, ty, ms = 700) {
      const sx = x, sy = y, t0 = performance.now();
      for (let p = 0; p < 1; ) {
        p = Math.min(1, (performance.now() - t0) / ms);
        await page.mouse.move(sx + (tx - sx) * ease(p), sy + (ty - sy) * ease(p));
        await page.waitForTimeout(8);
      }
      x = tx; y = ty;
    },
    async to(locator, ms) {
      await locator.scrollIntoViewIfNeeded();
      const b = await locator.boundingBox();
      await this.moveTo(b.x + b.width / 2, b.y + b.height / 2, ms);
    },
    async click(locator, ms) {
      await this.to(locator, ms);
      await page.waitForTimeout(180);
      await page.mouse.down(); await page.waitForTimeout(90); await page.mouse.up();
    },
    async park() { await page.mouse.move(x, y); },
  };
}

// Smooth scroll by `dy` CSS px over `ms`, on whatever element scrolls
// (the window on public pages, the main panel inside the dashboard).
async function scroll(page, dy, ms = 1200) {
  await page.evaluate(async ([dy, ms]) => {
    const candidates = [document.scrollingElement, ...document.querySelectorAll("main, div, section")];
    const el = candidates.find((e) => {
      if (!e || e.scrollHeight - e.clientHeight < 40) return false;
      if (e === document.scrollingElement) return true;
      const o = getComputedStyle(e).overflowY;
      return (o === "auto" || o === "scroll") && e.clientHeight > window.innerHeight * 0.5;
    });
    if (!el) return;
    const start = el.scrollTop, t0 = performance.now();
    const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
    await new Promise((done) => {
      const tick = (now) => {
        const k = Math.min(1, (now - t0) / ms);
        el.scrollTop = start + dy * ease(k);
        if (k < 1) requestAnimationFrame(tick); else done();
      };
      requestAnimationFrame(tick);
    });
  }, [dy, ms]);
}

async function startCapture(page) {
  const cdp = await page.context().newCDPSession(page);
  const frames = [];
  cdp.on("Page.screencastFrame", async (f) => {
    frames.push({ data: f.data, ts: f.metadata.timestamp });
    await cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: W * 2, maxHeight: H * 2, everyNthFrame: 1 });
  const t0 = performance.now();
  return {
    /** Waits for second `s` of the video: every language gets the same timing, so one camera plan fits all. */
    async at(s) {
      const left = t0 + s * 1000 - performance.now();
      if (left < -150) console.warn(`late by ${Math.round(-left)}ms at ${s}s`);
      if (left > 0) await new Promise((r) => setTimeout(r, left));
    },
    async stop(outFile) {
      const stopTs = Date.now() / 1000;
      await cdp.send("Page.stopScreencast");
      // The screencast only emits frames on change: hold the last one until
      // the moment the scene actually ended.
      const lastTs = frames[frames.length - 1].ts;
      const holdEnd = stopTs - lastTs > 0 && stopTs - lastTs < 30 ? stopTs - lastTs : 0.6;
      const dir = fs.mkdtempSync(path.join(__dirname, "frames-"));
      const list = [];
      frames.forEach((f, i) => {
        const file = path.join(dir, `f${String(i).padStart(5, "0")}.jpg`);
        fs.writeFileSync(file, Buffer.from(f.data, "base64"));
        const next = frames[i + 1];
        const dur = next ? Math.max(0.001, next.ts - f.ts) : holdEnd;
        list.push(`file '${file}'`, `duration ${dur.toFixed(4)}`);
      });
      list.push(`file '${path.join(dir, `f${String(frames.length - 1).padStart(5, "0")}.jpg`)}'`);
      fs.writeFileSync(path.join(dir, "list.txt"), list.join("\n"));
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", path.join(dir, "list.txt"),
        "-vf", "fps=30,scale=1920:1200:flags=lanczos,format=yuv420p",
        "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-tune", "stillimage", "-movflags", "+faststart", "-an", outFile]);
      // Poster: last frame, as webp.
      execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-sseof", "-0.1", "-i", outFile, "-frames:v", "1", "-vf", "scale=1600:1000:flags=lanczos", "-c:v", "libwebp", "-quality", "80", outFile.replace(/\.mp4$/, ".webp")]);
      fs.rmSync(dir, { recursive: true, force: true });
      return frames.length;
    },
  };
}

async function state(patch) {
  await fetch("http://localhost:54321/__state", { method: "POST", body: JSON.stringify(patch) });
}

module.exports = { setup, cursor, scroll, startCapture, state, BASE, W, H };
