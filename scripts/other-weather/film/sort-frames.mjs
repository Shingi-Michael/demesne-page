/** Draws the sort animation of site/ one film frame at a time, at the size the app shows it. node sort-frames.mjs OUT [frames a second] [pixels to a point] */
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const [, , out, fps = 30, scale = 2] = process.argv, site = fileURLToPath(new URL("../site/", import.meta.url));
mkdirSync(out, { recursive: true });
/* The page as the run leaves it: the same edit Demesne makes. */
const html = readFileSync(`${site}index.html`, "utf8")
  .replace("km/h</span></div>", 'km/h</span><nav class="sort"><button aria-pressed="true">By distance</button><button aria-pressed="false">By wind</button></nav></div>')
  .replace("</ol>", '</ol><script src="sort.js"></script>');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 573, height: 702 }, deviceScaleFactor: Number(scale) });
await page.route("http://site/**", (r) => {
  const f = new URL(r.request().url()).pathname.slice(1);
  return r.fulfill(f ? { path: site + f } : { body: html, contentType: "text/html" });
});
await page.goto("http://site/");
await page.waitForTimeout(500);
await page.evaluate(() => {
  document.querySelectorAll(".sort button")[1].click();
  void document.body.offsetHeight;
  window.moves = document.getAnimations();
  window.moves.forEach((a) => a.pause());
});
for (let n = 0; n < (35 / 30) * fps; n++) {
  await page.evaluate((ms) => window.moves.forEach((a) => (a.currentTime = Math.min(ms, a.effect.getComputedTiming().endTime - 0.01))), (n / fps) * 1000);
  await page.screenshot({ path: `${out}/${String(n).padStart(3, "0")}.png` });
}
await browser.close();
