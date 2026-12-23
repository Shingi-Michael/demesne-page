/** Renders the film. See the README. node film/render.mjs OUT [first] [last] [ss]; `stills 0,40,90` in place of first..last draws only those.
    PX=2 draws it at 4K; BIG is a folder of larger copies of the pictures in film/sky and film/space. TALL=1 draws it 4:5, which suits only the run (576 to 1296). */
import { createRequire } from "node:module";
import { existsSync, mkdirSync, writeFileSync, readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const [, , out, a, b, ss = "1.5"] = process.argv;
const STILLS = process.env.STILLS ?? "/tmp/stills", URL = process.env.URL ?? "http://localhost:5173/demesne-page/film/";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
page.on("pageerror", (e) => console.log("ERR", e.message));
page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 300)));
await page.route("**/stills/*.jpg", (r) => r.fulfill({ body: readFileSync(`${STILLS}/${r.request().url().split("/").pop()}`), contentType: "image/jpeg" }));
if (process.env.BIG) await page.route(/\/(sky|space)\/[\w-]+\.jpg$/, (r) => {
  const f = `${process.env.BIG}/${r.request().url().split("/").pop()}`;
  return existsSync(f) ? r.fulfill({ body: readFileSync(f), contentType: "image/jpeg" }) : r.continue();
});
await page.goto(`${URL}?ss=${ss}&px=${process.env.PX ?? 1}${process.env.TALL ? "&tall" : ""}`);
await page.waitForFunction(() => window.film);
await page.evaluate(() => window.film.ready);
const total = await page.evaluate(() => window.film.frames);
const list = a === "stills" ? b.split(",").map(Number) : Array.from({ length: Math.min(total, Number(b ?? total)) - Number(a ?? 0) }, (_, i) => i + Number(a ?? 0));
for (const n of list) writeFileSync(`${out}/${String(n).padStart(5, "0")}.jpg`, Buffer.from((await page.evaluate((n) => window.film.jpeg(n), n)).split(",")[1], "base64"));
console.log("drew", list.length, "of", total);
await browser.close();
