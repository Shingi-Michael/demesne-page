/** Renders the film. See the README. node film/render.mjs OUT [first] [last] [ss]; `stills 0,40,90` in place of first..last draws only those. */
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const [, , out, a, b, ss = "1.5"] = process.argv;
const TAPE = process.env.TAPE ?? "/tmp/tape", URL = process.env.URL ?? "http://localhost:5173/demesne-page/film/";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
page.on("pageerror", (e) => console.log("ERR", e.message));
page.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 300)));
await page.route("**/tape/*.jpg", (r) => r.fulfill({ body: readFileSync(`${TAPE}/${r.request().url().split("/").pop()}`), contentType: "image/jpeg" }));
await page.goto(`${URL}?ss=${ss}`);
await page.waitForFunction(() => window.film);
await page.evaluate(() => window.film.ready);
if (a === "sound") writeFileSync(`${out}/score.wav`, Buffer.from(await page.evaluate(() => window.film.wav()), "base64"));
else {
  const total = await page.evaluate(() => window.film.frames);
  const list = a === "stills" ? b.split(",").map(Number) : Array.from({ length: Math.min(total, Number(b ?? total)) - Number(a ?? 0) }, (_, i) => i + Number(a ?? 0));
  for (const n of list) writeFileSync(`${out}/${String(n).padStart(5, "0")}.jpg`, Buffer.from((await page.evaluate((n) => window.film.jpeg(n), n)).split(",")[1], "base64"));
  console.log("drew", list.length, "of", total);
}
await browser.close();
