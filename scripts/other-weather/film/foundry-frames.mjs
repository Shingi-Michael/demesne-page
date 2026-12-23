/** Draws what Foundry made in use, one film frame at a time: the app's three phones, tapped in turn, and a hand stirring the storm. node foundry-frames.mjs OUT app|storm [pixels to a point] [first] [last] */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const [, , out, what, scale = 2, first = 0, last = 1e9] = process.argv, here = (p) => fileURLToPath(new URL(p, import.meta.url));
const FPS = 60, size = what === "app" ? { width: 1240, height: 848 } : { width: 1280, height: 720 }, total = Math.min(last, what === "app" ? 180 : 330);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: size, deviceScaleFactor: Number(scale) });
await page.addInitScript(() => (window.still = true));
await page.route("http://site/**", (r) => {
  const f = new URL(r.request().url()).pathname.slice(1);
  return r.fulfill({ path: f.endsWith(".html") ? here(`../foundry/${f}`) : f === "jupiter.jpg" ? here("../../../film/sky/jupiter.jpg") : here(`../site/${f}`) });
});
await page.goto(`http://site/${what}.html`);
await page.evaluate(() => document.fonts.ready);
if (what === "storm") await page.waitForSelector("[data-ready]");
await page.waitForTimeout(400);
/* Second by second: when each phone is tapped. */
const taps = [[0.45, 2], [0.75, 1], [1.05, 0]];
const type = "jpeg", quality = 93, name = (n) => `${out}/${what}-${String(n).padStart(3, "0")}.jpg`;
if (what === "app") {
  await page.evaluate((taps) => {
    window.setTimeout = () => 0;
    window.moves = taps.flatMap(([at, i]) => {
      const before = new Set(document.getAnimations());
      next(document.querySelectorAll(".screen")[i]);
      return document.getAnimations().filter((a) => !before.has(a)).map((a) => (a.pause(), [at, a]));
    });
  }, taps);
  for (let n = Number(first); n < total; n++) {
    await page.evaluate((t) => window.moves.forEach(([at, a]) => (a.currentTime = Math.max(0, (t - at) * 1000))), n / FPS);
    await page.screenshot({ path: name(n), type, quality });
  }
} else {
  for (let n = 0; n < total; n++) {
    await page.evaluate(([n, shown]) => {
      const k = Math.min(1, Math.max(0, (n / 60 - 0.3) / 2.9)), e = k * k * (3 - 2 * k);
      if (k > 0 && k < 1) stir(0.08 + 0.84 * e, 0.6 + 0.2 * Math.sin(e * 7.5), 1 / 60);
      step(1 / 60);
      if (shown) draw();
    }, [n, n >= first]);
    if (n >= first) await page.screenshot({ path: name(n), type, quality });
  }
}
await browser.close();
