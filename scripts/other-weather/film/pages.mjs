/** Draws the finished pages of site/ across a whole screen, 3840 pixels wide. node pages.mjs OUT */
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright");
const out = process.argv[2], site = fileURLToPath(new URL("../site/", import.meta.url));
const browser = await chromium.launch();
await Promise.all(
  [["index", 960], ["ja", 1440], ["mars", 1600]].map(async ([name, width]) => {
    const page = await browser.newPage({ viewport: { width, height: (width * 9) / 16 }, deviceScaleFactor: 3840 / width });
    await page.route("http://site/**", (r) => {
      const f = new URL(r.request().url()).pathname.slice(1);
      return r.fulfill({ path: site + f, ...(f.endsWith(".html") && { contentType: "text/html; charset=utf-8" }) });
    });
    await page.goto(`http://site/${name}.html`);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(800);
    await page.screenshot({ path: `${out}/wide-${name}.png` });
  }),
);
await browser.close();
