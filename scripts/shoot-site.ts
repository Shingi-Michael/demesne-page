/** Captures the product page's pictures from the real app. The model is scripted;
 * its tools (edits, tests, browser, threads, Foundry) really run.
 * bun scripts/shoot-site.ts OUTPUT site|threads|foundry|look|reach|build|home [theme] */
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync, spawn } from "node:child_process";
import { join, resolve } from "node:path";
import { _electron as electron } from "playwright";
import { electronBrowser } from "../apps/daemon/src/browser.ts";
import { memoryFile } from "../apps/daemon/src/memory.ts";
import { fixture } from "../apps/desktop/workspace/test/fixture.ts";

const root = resolve(import.meta.dir, ".."), desktop = join(root, "apps/desktop");
const output = resolve(process.argv[2]!), scene = process.argv[3] ?? "site", theme = process.argv[4] ?? "demesne";
// FILM=1 takes the stills the launch film is drawn from: four times the size, the model slower, and every state of a run.
const film4 = !!process.env.FILM;
mkdirSync(output, { recursive: true });
const demoRoot = join(tmpdir(), `demesne-site-${scene}`);
rmSync(demoRoot, { recursive: true, force: true });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const hold = join(tmpdir(), `site-hold-${scene}`); rmSync(hold, { force: true });

// The demo project: the site of an exhibition about storms on other planets. Its pages and posters
// are in other-weather/, made from NASA photographs (credits in the README).
const demo = join(import.meta.dir, "other-weather"), page_ = (name: string) => readFileSync(join(demo, "site", name), "utf8");
const made = ["sort.js", "mars.html", "jupiter.html", "ja.html"]; // what the run and its threads write
const nav = `km/h</span>
    <nav class="sort">
      <button aria-pressed="true">By distance</button>
      <button aria-pressed="false">By wind</button>
    </nav></div>`;
// A Foundry page loads nothing from outside, so the poster's pictures and typeface travel inside it.
// One call holds 128 KB, so the first save draws "The eye" and two edits bring the other pictures.
const mime: Record<string, string> = { webp: "image/webp", woff2: "font/woff2" };
const inline = (f: string) => `data:${mime[f.split(".").pop()!]};base64,${readFileSync(join(demo, "poster", f)).toString("base64")}`;
const poster = readFileSync(join(demo, "poster/posters.html"), "utf8").replace(/url\((imbue\.woff2|rose\.webp)\)/g, (_, f: string) => `url(${inline(f)})`);
const pictures = (...names: string[]) => names.map((n) => ({ find: `url(${n}.webp)`, replace: `url(${inline(`${n}.webp`)})` }));

const ask = "Let people sort the worlds by wind speed. Try it in the browser before you call it done.";
const open = "Open the exhibition page so we can work on it.";
const split = "Three separate jobs: a page for the Mars room, a page for the Jupiter room, and a Japanese edition. Run them side by side.";
const why = "Why does Neptune lose its last zero when I sort by wind? Fix it if it's small.";
const make = "Draw me a poster for the exhibition. Show me a few directions.";
// The film's ask: three things from one sentence. Their pictures travel in edits too, the large one in halves.
const build = "Make a poster, an app for visitors, and something they can play with.";
const toy = (f: string) => readFileSync(join(demo, "foundry", f), "utf8").replace("url(imbue.woff2)", `url(data:font/woff2;base64,${readFileSync(join(demo, "site/imbue.woff2")).toString("base64")})`);
const data = (f: string) => `data:image/webp;base64,${readFileSync(join(demo, "foundry", `${f}.webp`)).toString("base64")}`;
const app_ = (...names: string[]) => names.map((n) => ({ find: `url(${n}.jpg)`, replace: `url(${data(n)})` }));
const clouds = () => { const all = data("jupiter"), n = Math.ceil(all.length / 3); return [0, 1, 2].map((i) => all.slice(i * n, (i + 1) * n)); };
const ids = (messages: any[]) => messages.map((m) => JSON.stringify(m.content).match(/\\?"id\\?":\s*\\?"([^"\\]+)/)?.[1]);
const plain = (what: string, what_ = "", does = "") => ({ direction: what, look_at: "The photographs do the work.", starts_from: "new", dropped: "Icons and cards.", walkthrough: [{ option: what_, what: does, parts: [{ name: "Picture", says: "The world itself, edge to edge." }, { name: "Number", says: "The speed of the wind, as large as it goes." }], why: "It needs no explaining.", differs: "You use it with your hands." }] });
const call = (name: string, input: unknown, id: string) => [{ type: "tool_call_delta", index: 0, idDelta: id, nameDelta: name, argumentsDelta: JSON.stringify(input) }, { type: "finish", reason: "tool_calls" }] as any[];
const say = (text: string) => [{ type: "text_delta", delta: text }, { type: "finish", reason: "stop" }] as any[];

let workspace = "";
const types: Record<string, string> = { html: "text/html; charset=utf-8", css: "text/css", js: "text/javascript", jpg: "image/jpeg", woff2: "font/woff2" };
process.env.DEMESNE_BROWSER_SHARP ??= "2"; // the page beside the chat, drawn as a Retina screen shows it
const site = Bun.serve({ port: 0, hostname: "127.0.0.1", async fetch(r) {
  let name = new URL(r.url).pathname.slice(1) || "index.html", root = workspace;
  // A thread's page is served from its own worktree: /<its branch>/page.html
  if (name.includes("/")) {
    const [branch, ...rest] = name.split("/"), trees = execFileSync("git", ["-C", workspace, "worktree", "list", "--porcelain"], { encoding: "utf8" }).split("\n\n");
    root = trees.find((t) => t.includes(`thread/${branch}`))?.match(/^worktree (.*)$/m)?.[1] ?? workspace; name = rest.join("/");
  }
  const file = Bun.file(join(root, name));
  return await file.exists() ? new Response(file, { headers: { "Content-Type": types[name.split(".").pop()!] ?? "text/plain" } }) : new Response("Not found", { status: 404 });
} });
const base = `http://localhost:${site.port}/`;
const electronBin = join(root, "node_modules/electron/dist", process.platform === "darwin" ? "Electron.app/Contents/MacOS/Electron" : "electron");
const browser = electronBrowser([electronBin, join(desktop, "build/app"), ...(process.getuid?.() === 0 ? ["--no-sandbox"] : [])]);

const f = await fixture({
  providerId: "local", modelId: "qwen3.8-27b", contextCapacity: 262144,
  async listModels() { return [{ id: "qwen3.8-27b", provider: "local", contextWindow: 262144 }]; },
  async *stream(messages: any[]) {
    const at = messages.findLastIndex((m) => m.role === "user");
    const user = String(messages[at]?.content ?? ""), n = messages.slice(at + 1).filter((m) => m.role === "tool").length;
    if (process.env.DEBUG && n) console.log(`[${n}]`, JSON.stringify(messages.at(-1)?.content).slice(0, 700));
    await wait(scene === "build" ? (process.env.QUICK ? 200 : 2200) : film4 ? 3500 : 700);
    let ev: any[];
    if (user.includes(open)) ev = n === 0 ? call("browser", { action: "open", url: base }, "b0") : say("It’s open beside the chat: six worlds on one page.");
    else if (user.includes(ask)) ev = [
      call("read_file", { path: "index.html" }, "r1"),
      call("write_file", { path: "sort.js", content: page_("sort.js") }, "w1"),
      call("edit_file", { path: "index.html", edits: [{ oldText: "km/h</span></div>", newText: nav }, { oldText: "</ol>\n", newText: `</ol>\n<script src="sort.js"></script>\n` }] }, "e1"),
      call("browser", { action: "reload" }, "b1"),
      call("browser", { action: "click", ref: "By wind" }, "b2"),
      say("The page now sorts **by wind**. I clicked it: Mars goes to the top at 97 km/h, and Neptune ends the page at 2,000.\n\n```js\nconst order = byWind ? bands.toSorted(slowest) : bands;\n// By wind, a band is as tall as its wind is fast.\nconst share = order.map((band) => (byWind ? wind(band) : 1));\n```\n\nEach band is as tall as its wind is fast, so the order reads from across the room.\n"),
    ][Math.min(n, 5)]!;
    else if (user.includes(split)) ev = n === 0 ? call("start_threads", { threads: [
      { title: "Mars room", brief: "Add mars.html: a page for the room about Mars, built on one photograph.", files: ["mars.html"] },
      { title: "Japanese edition", brief: "Add ja.html: the whole page in Japanese, same worlds and speeds.", files: ["ja.html"] },
      { title: "Jupiter room", brief: "Add jupiter.html: a page for the room about Jupiter, with Earth to scale.", files: ["jupiter.html"] },
    ] }, "t1") : say("Three threads are on it, each in its own copy of the project. I'll check each one against its brief when it comes back.");
    else if (user.includes("Add mars.html")) ev = [
      call("write_file", { path: "mars.html", content: page_("mars.html") }, "h1"),
      call("browser", { action: "open", url: `${base}mars-room/mars.html` }, "h2"),
      [{ type: "text_delta", delta: "The dunes fill the room and the name stands on them. Checking the photograph's credit against NASA's list now." }, ...call("run_command", { argv: ["bun", "check-credits.js"] }, "h3")],
      say("Done."),
    ][Math.min(n, 3)]!;
    else if (user.includes("Add ja.html")) ev = [
      call("write_file", { path: "ja.html", content: page_("ja.html") }, "s1"),
      call("browser", { action: "open", url: `${base}japanese-edition/ja.html` }, "s2"),
      say("The Japanese edition is ready in `ja.html`.\n\n- Japanese reads down the page, so the bands stand upright and run right to left.\n- All six worlds and their speeds are there.\n- The English page is untouched.\n"),
    ][Math.min(n, 2)]!;
    else if (user.includes("Add jupiter.html")) ev = [
      call("write_file", { path: "jupiter.html", content: page_("jupiter.html") }, "m1"),
      call("browser", { action: "open", url: `${base}jupiter-room/jupiter.html` }, "m2"),
      call("ask_user", { questions: [{ question: "Should Earth sit inside the storm, or beside it?", reason: "Both are drawn to scale. Inside shows how much room is left.", suggestions: ["Inside the storm", "Beside it"] }] }, "q1"),
      say("Written."),
    ][Math.min(n, 3)]!;
    else if (user.includes(build)) {
      const id = ids(messages.slice(at + 1).filter((m) => m.role === "tool"));
      const edit = (from: number, base: number, edits: unknown[], note: string) => call("foundry_edit", { id: id[from], base_version: base, edits, note }, `g${n}`);
      ev = [
        () => call("foundry_save", { title: "Poster", kind: "html", description: "Three directions for the street.", note: "First take", source: poster, surface: { frame: "part", width: 720, height: 780, backdrop: "dark", title: "Poster" }, why: { ...plain("One photograph or one number per poster."), walkthrough: ["The eye", "Six skies", "Two thousand"].map((option) => ({ option, what: "A poster built on one idea.", parts: [{ name: "Picture", says: "Real weather, photographed by a spacecraft." }, { name: "Title", says: "Other Weather, as large as it goes." }], why: "It stops you from across the street.", differs: "The idea that carries it." })) } }, "g0"),
        () => edit(0, 1, pictures("venus", "mars", "jupiter", "saturn", "titan", "neptune", "wind"), "Pictures"),
        () => call("foundry_save", { title: "Visitors’ app", kind: "html", recommended: true, description: "A screen for each room.", note: "First take", source: toy("app.html"), surface: { frame: "part", width: 1240, height: 848, backdrop: "dark", title: "Visitors’ app" }, why: plain("One world to a screen, tap for the next.", "Visitors’ app", "A guide to the six rooms, for the phone in your hand.") }, "g2"),
        () => edit(2, 1, app_("venus", "spot"), "Pictures"),
        () => edit(2, 1, app_("mars"), "Pictures"),
        () => edit(2, 1, app_("saturn", "titan", "neptune"), "Pictures"),
        () => call("foundry_save", { title: "Make a storm", kind: "html", description: "Drag to stir Jupiter’s clouds.", note: "First take", source: toy("storm.html").replace('"jupiter.jpg"', '"PART0" + "PART1" + "PART2"'), surface: { frame: "part", width: 1280, height: 720, backdrop: "dark", title: "Make a storm" }, why: plain("Jupiter itself, and your hand is the wind.", "Make a storm", "A table to play at: drag, and the clouds follow.") }, "g6"),
        ...[0, 1, 2].map((i) => () => edit(6, 1, [{ find: `"PART${i}"`, replace: `"${clouds()[i]}"` }], "Clouds")),
        () => say("All three are ready. Tap a phone for the next room, and drag across Jupiter to stir its clouds."),
      ][Math.min(n, 10)]!();
    }
    else if (user.includes(make) && (n === 1 || n === 2)) {
      const id = messages.slice(at + 1).filter((m) => m.role === "tool").map((m) => JSON.stringify(m.content).match(/\\?"id\\?":\s*\\?"([^"\\]+)/)?.[1]).find(Boolean);
      ev = call("foundry_edit", { id, base_version: 1, edits: n === 1 ? pictures("venus", "mars", "jupiter", "saturn", "titan", "neptune") : pictures("wind"), note: n === 1 ? "Six skies" : "Two thousand" }, `f${n + 1}`);
    }
    else if (user.includes(make)) ev = n === 0 ? call("foundry_save", { title: "Other Weather poster", kind: "html", description: "A street poster for the exhibition.", note: "First take", source: poster, surface: { frame: "part", width: 720, height: 780, title: "Other Weather poster" }, why: { direction: "One photograph or one number per poster, set in the site's own typeface.", look_at: "The storm: it holds the title without a box behind it.", starts_from: "new", dropped: "A planet floating on black.", walkthrough: ["The eye", "Six skies", "Two thousand"].map((option) => ({ option, what: "A poster built on one idea.", parts: [{ name: "Picture", says: "Real weather, photographed by a spacecraft." }, { name: "Title", says: "Other Weather, as large as it goes." }], why: "It stops you from across the street.", differs: "The idea that carries it." })) } }, "f1") : say("Three directions. I'd print **The eye**: a real storm at Saturn's north pole, and it holds the title on its own. Tell me what to change.");
    else if (user.includes(why)) ev = n === 0 ? call("read_file", { path: "style.css" }, "k0") : say("The line about its clouds is hidden, but it still takes up room, so it pushes **2,000** past the edge.\n\n| World | Type by distance | Type by wind |\n| --- | --- | --- |\n| Mars | 46 px | 20 px |\n| Saturn | 46 px | 107 px |\n| Neptune | 46 px | 117 px |\n\nLetting the hidden line shrink to nothing gives the number its place back:\n\n```css\n/* The line gives way to the wind speed. */\n.band span {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n}\n```\n\nIt's two lines in `style.css`. Want me to **make the change**, or stop the type growing at 100 px instead?\n");
    else ev = say(/Japanese/.test(user) ? "The Japanese edition came back and stayed in its one file, so it is ready for you to merge." : "Ready.");
    for (const e of ev) if (e.type === "text_delta" && e.delta.length > 60) for (const w of e.delta.match(/\S+\s*/g)!) { yield { type: "text_delta", delta: w }; await wait(12); } else yield e;
  },
} as any, { root: demoRoot, workspaceName: "other-weather", ...(scene === "site" || scene === "threads" ? { browser } : {}) } as any);
workspace = f.workspace;
for (const name of readdirSync(join(demo, "site"))) if (!made.includes(name)) copyFileSync(join(demo, "site", name), join(workspace, name));
writeFileSync(join(workspace, "check-credits.js"), `while (!(await Bun.file(${JSON.stringify(hold)}).exists())) await Bun.sleep(200);\n`);
const git = (...v: string[]) => execFileSync("git", ["-C", workspace, ...v], { stdio: "pipe" });
git("init", "-q", "-b", "main"); git("config", "user.name", "Demo"); git("config", "user.email", "demo@example.com"); git("add", "."); git("commit", "-qm", "Baseline");
const setTheme = async (name: string) => { const r = await fetch(new URL("/v1/themes", f.server.url), { method: "POST", headers: { Authorization: `Bearer ${f.env.DEMESNE_DAEMON_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ action: "select", name }) }); if (!r.ok) console.log("theme", name, r.status, await r.text()); };
await setTheme(theme);

const app = await electron.launch({ args: ["--no-sandbox", ...(scene === "build" ? ["--enable-unsafe-swiftshader"] : []), join(desktop, "build/app"), `--force-device-scale-factor=${film4 ? 4 : 2}`, `--user-data-dir=${join(f.root, "electron")}`, `--workspace=${workspace}`, `--server=${f.server.url}`], env: { ...f.env, XDG_CONFIG_HOME: join(f.home, ".config"), DEMESNE_BUN: process.execPath, USER: "sam", LOGNAME: "sam" } as any });
try {
  const page = await app.firstWindow();
  page.setDefaultTimeout(15000);
  const size = scene === "build" ? [1600, 1010] : scene === "foundry" ? [1440, 900] : scene === "look" ? [1328, 830] : scene === "site" ? [1280, 800] : [1200, 750];
  await app.evaluate(({ BrowserWindow }, size) => BrowserWindow.getAllWindows()[0]!.setBounds({ x: 0, y: 0, width: size[0]!, height: size[1]! }), size);
  await page.waitForSelector("#app:not([hidden])", { timeout: 30000 });
  // Glass off for the theme pictures: there is no wallpaper behind the window here.
  if (scene === "look") { await page.evaluate(() => localStorage.setItem("demesne-glass", "100")); await page.reload(); await page.waitForSelector("#app:not([hidden])", { timeout: 30000 }); }
  await wait(2500);
  await page.addStyleTag({ content: "::-webkit-scrollbar{display:none}*{scrollbar-width:none!important}" });
  const rect = async (q: string) => { const b = (await page.locator(q).first().boundingBox())!; console.log("rect", q, JSON.stringify(b)); return { x: Math.floor(b.x), y: Math.floor(b.y), width: Math.ceil(b.width + 1), height: Math.ceil(b.height + 1) }; };
  const clip = (n: string, box: { x: number; y: number; width: number; height: number }) => page.screenshot({ path: join(output, `${n}.png`), clip: box });
  const shot = async (n: string) => { await page.screenshot({ path: join(output, `${n}.png`) }); console.log("shot", n); };
  // CLOSE=2 also takes the parts the film flies up to at that many times the stills' size, for the 4K film.
  const sharp = Number(process.env.CLOSE ?? 0), cdp = sharp ? await page.context().newCDPSession(page) : undefined;
  const close = async (n: string, box: { x: number; y: number; width: number; height: number }) => { if (cdp) writeFileSync(join(output, `${n}.png`), Buffer.from((await cdp.send("Page.captureScreenshot", { format: "png", clip: { ...box, scale: sharp } })).data, "base64")); };
  const has = (t: string, ms = 20000) => page.waitForFunction((x) => document.body.innerText.includes(x), t, { timeout: ms });
  const send = async (t: string) => { await page.fill("textarea", t); await wait(300); await page.keyboard.press("Enter"); };
  if (scene === "home") {
    const words = "Make a site for our exhibition about storms on other planets.";
    await page.evaluate(() => localStorage.setItem("demesne-home-sky", "planet")); await page.reload(); await page.waitForSelector("#app:not([hidden])", { timeout: 30000 }); await wait(3000);
    await page.addStyleTag({ content: "::-webkit-scrollbar{display:none}*{scrollbar-width:none!important;caret-color:transparent!important}" });
    await page.mouse.move(700, 745); await page.locator("textarea").first().focus(); await wait(600); await shot("home");
    const box = await page.locator("textarea").first().evaluate((e) => { let n: Element = e; while (n.parentElement && !/Qwen/.test((n as HTMLElement).innerText)) n = n.parentElement; const b = n.getBoundingClientRect(); return { x: Math.floor(b.x) - 2, y: Math.floor(b.y) - 2, width: Math.ceil(b.width) + 5, height: Math.ceil(b.height) + 5 }; });
    console.log("composer", JSON.stringify(box)); await clip("type-00", box);
    for (let i = 0; i < words.length; i++) { await page.keyboard.type(words[i]!); await clip(`type-${String(i + 1).padStart(2, "0")}`, box); }
    await wait(500); await clip("type-end", box); await shot("home-typed");
  }
  if (scene === "site") {
    for (let i = 0; i < 6 && (await page.locator("#composer-mode .mode-opt.on").innerText()).trim() !== "Ask"; i++) { await page.locator("textarea").focus(); await page.keyboard.press("Alt+M"); await wait(400); }
    // The sidebar steps aside so the chat and the site have the window.
    await page.locator("#desktop-toggle-sidebar").click(); await wait(1200);
    await page.mouse.move(300, 420);
    await send(open); await has("six worlds on one page"); await wait(2500); if (film4) { await shot("run-open"); await rect("#browser-split"); }
    // RECORD=1 films the run from the virtual display; `mark` prints where each step starts.
    const film = process.env.RECORD ? spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "x11grab", "-draw_mouse", "0", "-framerate", "30", "-video_size", "2560x1600", "-i", process.env.DISPLAY!, "-c:v", "libx264", "-preset", "ultrafast", "-qp", "8", "-pix_fmt", "yuv420p", join(output, "run.mkv")], { stdio: ["pipe", "inherit", "inherit"] }) : null;
    await wait(1200); const t0 = Date.now();
    const mark = (n: string) => console.log("mark", n, ((Date.now() - t0) / 1000 + 1.2).toFixed(2));
    await page.locator("textarea").focus(); mark("type"); await page.keyboard.type(ask, { delay: 22 }); await wait(500); mark("send"); await page.keyboard.press("Enter"); if (film4) { await wait(900); await shot("run-sent"); }
    const allow = page.locator(".approval-row button.allow").first();
    for (const step of ["write", "edit"]) {
      await page.locator(".approval-row", { hasText: step === "write" ? "sort.js" : "index.html" }).first().waitFor(); await wait(700); mark(`ask-${step}`);
      const diff = page.locator(".approval-row").getByText("diff", { exact: true }).first();
      if (await diff.count()) { await diff.click(); await wait(2600); }
      await shot(`site-ask-${step}`); await close(`close-${step}`, { x: 100, y: 350, width: 600, height: 370 }); mark(`allow-${step}`); await allow.click(); await wait(400);
    }
    // Every state from the yes to the answer, one after another.
    if (film4) for (let i = 0; i < 30 && !(await page.evaluate(() => document.body.innerText.includes("across the room"))); i++) await shot(`run-${String(i).padStart(2, "0")}`);
    else { await page.waitForFunction(() => document.querySelector("#browser-split .bs-ring.on")); mark("click"); }
    await has("reads from across the room"); mark("answer"); await wait(3500); mark("end");
    if (film) { film.stdin!.write("q"); await new Promise((r) => film.on("exit", r)); }
    await shot("site-done");
  }
  if (scene === "look") {
    await send(why); await has("instead?"); await wait(2500); await page.mouse.move(500, 890);
    for (const t of ["demesne", "demesne-light", "dracula", "tokyo-night", "nord", "gruvbox-dark", "catppuccin-mocha", "catppuccin-latte"]) { await setTheme(t); await wait(3200); await shot(`look-${t}`); }
  }
  if (scene === "reach") {
    const half = (path: string, title: string, lines: string[]) => { mkdirSync(join(path, ".."), { recursive: true }); writeFileSync(path, `# ${title}\n\n${lines.map((l) => `- ${l}`).join("\n")}\n`); };
    half(memoryFile("you", undefined, f.home)!, "About you", ["Skip the summary at the end (2026-12-02)", "Ask before pushing to any branch (2026-12-04)", "Show the page before the code (2026-12-09)"]);
    half(memoryFile("project", workspace)!, "This project", ["The exhibition opens on 6 March (2026-12-02)", "Speeds are in km/h, never mph (2026-12-08)", "One change per pull request (2026-12-09)", "Every photograph carries its credit (2026-12-15)"]);
    for (const t of ["Every weekday at 8:30, list the pull requests waiting on me", "Every Friday at 16:00, check that every photograph loads and has its credit", "Every Monday at 9:00, open the site on a phone screen and look for anything broken"]) await f.client.addRoutine(t, workspace).catch((e: Error) => console.log("routine", e.message));
    await page.locator(".sidebar-nav button", { hasText: "Scheduled" }).first().click(); await page.mouse.move(600, 745); await wait(2500); await shot(`scheduled-${theme}`);
    await page.locator('[data-action="page-open"][data-args*="settings"]').first().click(); await wait(800);
    await page.locator('.st-nav[data-args*="memory"]').click(); await page.mouse.move(600, 745); await wait(1500); await shot(`memory-${theme}`);
  }
  if (scene === "threads") {
    await send(split); await has("Three threads are on it"); const r = page.locator("#threads-ribbon"); await r.waitFor();
    if (film4) {
      await r.locator(".pr-bar").click(); await page.mouse.move(700, 890); await wait(900); const bar = await rect("#threads-ribbon"), last = await rect("#threads-ribbon .tr-item:last-child"), box = { ...bar, height: last.y + last.height + 10 - bar.y };
      for (let i = 0; i < 60 && !(await page.evaluate(() => /Answer\b/.test((document.querySelector("#threads-ribbon") as HTMLElement).innerText))); i++) { await clip(`ribbon-${String(i).padStart(2, "0")}`, box); await close(`big-ribbon-${String(i).padStart(2, "0")}`, box); await wait(250); }
      await wait(1500); await clip("ribbon-end", box); await close("big-ribbon-end", box);
    }
    await has("asks you", 30000); await wait(5000);
    if (!film4) await r.locator(".pr-bar").click(); await wait(900); await page.mouse.move(700, 890); await shot(`threads-${theme}`);
    // The highlight boxes for Threads.tsx, in percent of the picture.
    console.log(await page.evaluate(() => [...document.querySelectorAll("#threads-ribbon .tr-item, #threads-ribbon .tr-row, #question, .question, [class*=question]")].map((e) => { const r = e.getBoundingClientRect(); return [e.className || e.id, (e.textContent ?? "").slice(0, 24), ...[r.x / innerWidth, r.y / innerHeight, r.width / innerWidth, r.height / innerHeight].map((v) => +(v * 100).toFixed(1))].join(" | "); }).join("\n")));
    // Each thread's own window, for the 3D scene: the sidebar folded, its page open beside it.
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.setBounds({ x: 0, y: 0, width: 1160, height: 800 }));
    for (const [name, title] of [["work", "Mars room"], ["asks", "Jupiter room"], ["ready", "Japanese edition"]]) {
      await page.getByText(title!, { exact: true }).first().click(); await wait(1000);
      await page.locator("#desktop-toggle-sidebar").click(); await wait(600);
      if (!(await page.locator("#browser-split").isVisible().catch(() => false))) { await page.locator("#conversation").getByText(/^\d steps?$/).first().click({ timeout: 2000 }).catch(() => {}); await wait(600); await page.locator("#conversation").getByText(/Opened/).first().click({ timeout: 4000 }).catch(() => console.log("no page", name)); }
      await wait(1800); await page.mouse.move(300, 895); await wait(400); await shot(`thread-${name}`);
      if (name !== "ready") { await page.locator("#desktop-toggle-sidebar").click(); await wait(500); }
    }
  }
  if (scene === "build") {
    // The options stand in the bar at the top and again beside each version; this is the bar.
    const topmost = async (text: string) => { const all = await page.getByText(text, { exact: true }).filter({ visible: true }).all(), at = await Promise.all(all.map(async (l) => (await l.boundingBox())?.y ?? 1e9)); console.log(text, at.join(" ")); await all[at.indexOf(Math.min(...at.filter((y) => y > 0)))]!.click(); };
    await send("/foundry " + build);
    if (process.env.QUICK) await has("All three are ready", 90000);
    for (let i = 0; i < 60 && !(await page.evaluate(() => document.body.innerText.includes("All three are ready"))); i++) await shot(`build-${String(i).padStart(2, "0")}`);
    await wait(2500); await shot("build-chat"); console.log(await page.locator("#conversation .fd-chip").count(), "cards");
    for (const [name, title] of [["poster", "Three directions"], ["app", "A screen for each"], ["storm", "Drag to stir"]] as const) {
      const card = page.locator("#conversation .fd-chip", { hasText: title }); await rect(`#conversation .fd-chip:has-text("${title}")`); await card.click(); await page.mouse.move(5, 895); await wait(5000); await shot(`open-${name}`);
      if (name === "poster") for (const o of ["Six skies", "Two thousand"]) { await topmost(o); await page.mouse.move(5, 895); await wait(1500); await shot(`open-${o.split(" ")[1]}`); }
      await page.getByText(/^Foundry: Make a/).filter({ visible: true }).first().click(); await wait(1200);
    }
  }
  if (scene === "foundry") {
    await send("/foundry " + make); const chip = page.locator("#conversation .fd-chip").first(); await chip.waitFor({ timeout: 25000 }); await wait(2500); await shot("foundry-chat");
    await chip.click(); await page.mouse.move(5, 895); await wait(3500); await shot(`foundry-${theme}`);
    for (const o of ["Six skies", "Two thousand"]) { await page.locator("#page").getByText(o, { exact: true }).first().click(); await page.mouse.move(5, 895); await wait(1800); await shot(`foundry-${theme}-${o.split(" ")[1]}`); }
    /* The posters whole: a window tall enough to hold one. Needs a 2400 px high screen. */
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setContentSize(1440, 2300)); await wait(2500);
    for (const o of ["Two thousand", "Six skies", "The eye"]) { await page.locator("#page").getByText(o, { exact: true }).first().click(); await page.mouse.move(5, 895); await wait(1500); await shot(`poster-${o.split(" ")[1]}`); }
  }
} catch (e) { console.log("ERR", String(e).slice(0, 600)); await (await app.firstWindow()).screenshot({ path: join(output, `err-${scene}.png`) }).catch(() => {}); }
finally { writeFileSync(hold, ""); await app.close(); await f.close().catch(() => {}); site.stop(true); }
process.exit(0);
