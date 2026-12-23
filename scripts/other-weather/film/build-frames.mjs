/** Draws the page of site/ arriving, a band at a time, one film frame at a time, at the size the app shows it. node build-frames.mjs OUT [frames a second] [pixels to a point] */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const [, , out, fps = 30, scale = 2] = process.argv, site = fileURLToPath(new URL("../site/", import.meta.url));
mkdirSync(out, { recursive: true });
const browser = await chromium.launch();
const total = Math.ceil(2.3 * fps), parts = 3;
/* Each page draws every third frame. */
await Promise.all(
  Array.from({ length: parts }, async (_, part) => {
    const page = await browser.newPage({ viewport: { width: 573, height: 702 }, deviceScaleFactor: Number(scale) });
    await page.route("http://site/**", (r) => {
      const f = new URL(r.request().url()).pathname.slice(1) || "index.html";
      return r.fulfill({ path: site + f, ...(f.endsWith(".html") && { contentType: "text/html; charset=utf-8" }) });
    });
    await page.goto("http://site/");
    await page.evaluate(() => (document.getAnimations().forEach((a) => a.pause()), document.fonts.ready));
    for (let n = part; n < total; n += parts) {
      await page.evaluate((ms) => document.getAnimations().forEach((a) => (a.currentTime = ms)), (n / fps) * 1000);
      await page.screenshot({ path: `${out}/${String(n).padStart(3, "0")}.jpg`, type: "jpeg", quality: 93 });
    }
  }),
);
await browser.close();
