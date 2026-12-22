/** Captures the product page's pictures from the real app. The model is scripted;
 * its tools (edits, tests, browser, threads, Foundry) really run.
 * bun scripts/shoot-site.ts OUTPUT site|threads|foundry|look|reach [theme] */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync, spawn } from "node:child_process";
import { join, resolve } from "node:path";
import { _electron as electron } from "playwright";
import { electronBrowser } from "../apps/daemon/src/browser.ts";
import { memoryFile } from "../apps/daemon/src/memory.ts";
import { fixture } from "../apps/desktop/workspace/test/fixture.ts";

const root = resolve(import.meta.dir, ".."), desktop = join(root, "apps/desktop");
const output = resolve(process.argv[2]!), scene = process.argv[3] ?? "site", theme = process.argv[4] ?? "demesne";
mkdirSync(output, { recursive: true });
const demoRoot = join(tmpdir(), `demesne-site-${scene}`);
rmSync(demoRoot, { recursive: true, force: true });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const hold = join(tmpdir(), `site-hold-${scene}`); rmSync(hold, { force: true });

// The demo project: a night market's page.
const ink = "#1d1020";
const art: Record<string, string> = {
  bowl: `<path d="M18 52h84a42 42 0 0 1-84 0Z" fill="A"/><path d="M34 52c4-16 14-16 18 0M56 52c4-22 18-22 22 0" fill="none" stroke="B" stroke-width="7"/><path d="M66 46 100 12M76 48l32-28" stroke="A" stroke-width="5"/>`,
  taco: `<path d="M12 84a48 48 0 0 1 96 0Z" fill="A"/><circle cx="36" cy="40" r="11" fill="B"/><circle cx="60" cy="31" r="12" fill="B"/><circle cx="84" cy="40" r="11" fill="B"/><path d="M26 84a34 34 0 0 1 68 0Z" fill="B" opacity=".35"/>`,
  skewer: `<path d="M16 104 104 16" stroke="B" stroke-width="5"/><circle cx="38" cy="82" r="17" fill="A"/><rect x="47" y="47" width="26" height="26" rx="5" fill="B" transform="rotate(45 60 60)"/><circle cx="82" cy="38" r="17" fill="A"/>`,
  pop: `<rect x="34" y="12" width="52" height="72" rx="26" fill="A"/><rect x="54" y="84" width="12" height="26" rx="5" fill="B"/><path d="M50 34v30M70 34v30" stroke="B" stroke-width="7" stroke-linecap="round"/>`,
  waffle: `<circle cx="60" cy="60" r="46" fill="A"/><path d="M44 18v84M76 18v84M18 44h84M18 76h84" stroke="B" stroke-width="7"/>`,
  mango: `<path d="M30 34c26-26 72-4 68 34-4 34-54 42-72 12-9-16-8-34 4-46Z" fill="A"/><path d="M58 24c2-14 16-18 28-14-2 12-14 18-28 14Z" fill="B"/>`,
  tea: `<path d="M28 34h64l-9 72H37Z" fill="A"/><path d="M70 34 80 8" stroke="B" stroke-width="7"/><circle cx="50" cy="90" r="7" fill="B"/><circle cx="68" cy="93" r="7" fill="B"/><circle cx="59" cy="77" r="7" fill="B"/>`,
  bun: `<path d="M14 72c0-34 20-52 46-52s46 18 46 52Z" fill="A"/><rect x="14" y="78" width="92" height="18" rx="9" fill="B"/><path d="M60 22v18M42 28l6 16M78 28l-6 16" stroke="B" stroke-width="5" stroke-linecap="round"/>`,
  corn: `<path d="M60 8c22 12 28 62 0 100-28-38-22-88 0-100Z" fill="A"/><path d="M18 56c22 2 38 22 42 54-28-4-44-26-42-54ZM102 56c-22 2-38 22-42 54 28-4 44-26 42-54Z" fill="B"/>`,
};
const pic = (n: string, a: string, b: string) => `<svg viewBox="0 0 120 120" aria-hidden="true">${art[n]!.replaceAll('"A"', `"${a}"`).replaceAll('"B"', `"${b}"`)}</svg>`;
const stalls: [string, string, string, string, string, string, boolean][] = [
  ["Slow Noodles", "Hand-pulled", "bowl", "#ff4b2b", "#fff1d6", "#ffc21a", false], ["Corn & Lime", "Grilled cobs", "corn", "#0a7d4f", "#ffc21a", "#8fe0a8", true], ["Two Tacos", "Al pastor", "taco", "#ff9ccb", "#ffc21a", "#e2261c", false],
  ["Mango Cart", "Cut to order", "mango", "#2a45f5", "#ff9d1f", "#8fe0a8", true], ["Ember", "Skewers", "skewer", "#1d1020", "#ff4b2b", "#ff9ccb", false], ["Pearl Tea", "Oat or dairy", "tea", "#bfa2ff", "#fff1d6", "#4a1f7a", true],
  ["Soft Bun Club", "Pork, mushroom", "bun", "#fff1d6", "#ff4b2b", "#1d1020", false], ["Iron & Batter", "Waffles", "waffle", "#ff4b2b", "#ffc21a", "#a3160a", true], ["Ice Pop Shop", "Six flavours", "pop", "#8fd8ff", "#ff4b8b", "#fff1d6", true],
];
const dark = (c: string) => ["#0a7d4f", "#2a45f5", "#1d1020"].includes(c);
const css = `*{box-sizing:border-box}body{margin:0;background:#ffc21a;color:${ink};font:600 15px/1.3 Inter,system-ui,sans-serif}header{display:flex;justify-content:space-between;align-items:end;padding:26px 24px 18px}h1{margin:0;font-size:58px;line-height:.88;letter-spacing:-.055em;font-weight:800}header p{margin:0;text-align:right}
.filter{display:flex;gap:8px;padding:0 24px 18px}.filter button{font:inherit;color:inherit;border:2px solid ${ink};background:none;border-radius:99px;padding:8px 16px}.filter [aria-pressed=true]{background:${ink};color:#ffc21a}
.stalls{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:0 24px 24px}.stall{border-radius:14px;padding:14px;min-height:206px;display:flex;flex-direction:column;justify-content:space-between}.stall svg{width:104px;height:104px;align-self:center}.stall b{display:block;font-size:18px;letter-spacing:-.02em}[hidden]{display:none!important}::-webkit-scrollbar{display:none}`;
const index = `<!doctype html>
<title>Night Market</title>
<meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="style.css">
<header>
  <h1>Night<br>Market</h1>
  <p>Fridays, 6 to 11<br>Canal Street</p>
</header>
<main class="stalls">
${stalls.map(([n, d, a, bg, x, y, veg]) => `  <article class="stall" data-veg="${veg}" style="background:${bg};color:${dark(bg) ? "#fff1d6" : ink}">${pic(a, x, y)}<div><b>${n}</b>${d}</div></article>`).join("\n")}
</main>
`;
const shell = (title: string, extra: string, body: string) => `<!doctype html>\n<title>${title}</title>\n<meta name="viewport" content="width=device-width">\n<link rel="stylesheet" href="style.css">\n<style>${extra}</style>\n${body}\n`;
const es: [string, string][] = [["Fideos Lentos", "Hechos a mano"], ["Maíz y Lima", "A la parrilla"], ["Dos Tacos", "Al pastor"], ["Carro de Mango", "Cortado al momento"], ["Brasa", "Brochetas"], ["Té de Perlas", "Avena o leche"], ["Club del Bollo", "Cerdo, setas"], ["Hierro y Masa", "Gofres"], ["Polos Helados", "Seis sabores"]];
const esPage = shell("Mercado Nocturno", "body{background:#ff9ccb}h1{font-size:52px}", `<header><h1>Mercado<br>Nocturno</h1><p>Viernes, 18 a 23<br>Calle Canal</p></header><main class="stalls">${stalls.map(([, , a, bg, x, y], n) => `<article class="stall" style="background:${bg === "#ff9ccb" ? "#ffc21a" : bg};color:${dark(bg) ? "#fff1d6" : ink}">${pic(a, x, y)}<div><b>${es[n]![0]}</b>${es[n]![1]}</div></article>`).join("")}</main>`);
const open_: [number, number][] = [[0, 100], [0, 70], [20, 100], [0, 55], [30, 100], [0, 100], [10, 80], [40, 100], [0, 90]];
const hoursPage = shell("Opening hours", "body{background:#2a45f5;color:#fff1d6}.h{padding:0 24px 24px}.r{display:grid;grid-template-columns:128px 1fr;align-items:center;height:53px;border-top:2px solid #ffffff2e}.r b{font-size:15px}.t{position:relative;height:30px}.t i{position:absolute;inset:0 auto 0 0;border-radius:9px}.k{display:flex;justify-content:space-between;padding:0 0 10px 128px;font-size:13px}", `<header><h1>Opening<br>hours</h1><p>Friday night<br>Canal Street</p></header><div class="h"><div class="k"><span>6</span><span>7</span><span>8</span><span>9</span><span>10</span><span>11</span></div>${stalls.map(([n, , , bg], i) => `<div class="r"><b>${n}</b><div class="t"><i style="left:${open_[i]![0]}%;width:${open_[i]![1] - open_[i]![0]}%;background:${bg === "#2a45f5" ? "#ffc21a" : bg === ink ? "#8fe0a8" : bg}"></i></div></div>`).join("")}</div>`);
const spots: [number, number][] = [[6, 5], [38, 1], [70, -3], [2, 40], [34, 36], [66, 32], [10, 72], [42, 68], [74, 64]];
const mapPage = shell("Stall map", "body{background:#0a7d4f;color:#fff1d6}.m{position:relative;height:560px;margin:0 24px;overflow:hidden;border-radius:14px;background:#0f9660}.m:before{content:'';position:absolute;left:-10%;right:-10%;top:168px;height:46px;background:#8fd8ff;transform:rotate(-6deg)}.m:after{content:'';position:absolute;left:-10%;right:-10%;top:352px;height:40px;background:#ffe39a;transform:rotate(-6deg)}.s{position:absolute;width:24%;aspect-ratio:1;border-radius:14px;padding:9px;z-index:1}.s svg{width:100%;height:100%}", `<header><h1>Stall<br>map</h1><p>Nine stalls<br>Canal Street</p></header><div class="m">${stalls.map(([, , a, bg, x, y], i) => `<div class="s" style="left:${spots[i]![0]}%;top:${spots[i]![1] + 6}%;background:${bg === "#0a7d4f" ? "#ffc21a" : bg}">${pic(a, bg === "#0a7d4f" ? "#ff4b2b" : x, y)}</div>`).join("")}</div>`);
const filter = `<nav class="filter">
  <button aria-pressed="true">All stalls</button>
  <button aria-pressed="false">Vegetarian</button>
</nav>
<main class="stalls">`;
const filterJs = `const [all, veg] = document.querySelectorAll(".filter button");

const show = (onlyVeg) => {
  for (const stall of document.querySelectorAll(".stall"))
    stall.hidden = onlyVeg && stall.dataset.veg !== "true";
  all.setAttribute("aria-pressed", String(!onlyVeg));
  veg.setAttribute("aria-pressed", String(onlyVeg));
};

all.onclick = () => show(false);
veg.onclick = () => show(true);
`;
const p = (name: string, bg: string, body: string) => `<section data-option="${name}"><div class="p" style="background:${bg}">${body}</div></section>`;
const poster = `<!doctype html><html><head><meta charset="utf-8"><title>Night Market poster</title><script src="foundry://kit/parts.js"></script><style>
body{margin:0;font-family:Inter,system-ui,sans-serif;color:${ink}}.p{position:relative;width:100%;height:780px;overflow:hidden;box-sizing:border-box;padding:34px}h1{margin:0;font-weight:800;letter-spacing:-.06em;line-height:.82;font-size:148px}.p svg{display:block;width:100%}.w{position:absolute;left:34px;right:34px;bottom:30px;display:flex;justify-content:space-between;align-items:end;font-weight:700;font-size:20px;line-height:1.25}.g{display:grid;grid-template-columns:repeat(3,1fr);position:absolute;inset:0}.g div{padding:22%}</style></head><body><d-compare recommended="Big bowl">
${p("Big bowl", "#ff4b2b", `<h1 style="color:#fff1d6">Night<br>Market</h1><div style="position:absolute;width:560px;left:50%;top:210px;transform:translateX(-50%)">${pic("bowl", "#ffc21a", "#fff1d6")}</div><div class="w" style="color:#fff1d6"><span>Nine stalls<br>Canal Street</span><span style="text-align:right">Every Friday<br>6 to 11</span></div>`)}
${p("Nine stalls", ink, `<div class="g">${stalls.map(([, , a, bg, x, y]) => `<div style="background:${bg}">${pic(a, x, y)}</div>`).join("")}</div>`)}
${p("One popsicle", "#8fd8ff", `<div style="position:absolute;width:640px;right:-60px;top:60px;transform:rotate(14deg)">${pic("pop", "#ff4b8b", "#fff1d6")}</div><h1 style="position:relative">Night<br>Market</h1><div class="w"><span>Nine stalls<br>Canal Street</span></div>`)}
</d-compare></body></html>`;

const ask = "Let people filter the stalls to vegetarian only. Try it in the browser before you call it done.";
const open = "Open the market page so we can work on it.";
const split = "Three separate jobs: opening hours on every stall, a Spanish version, and a map of the stalls. Run them side by side.";
const why = "Why do the stalls jump when I pick a filter? Fix it if it's small.";
const make = "Draw me a poster for the market. Show me a few directions.";
const call = (name: string, input: unknown, id: string) => [{ type: "tool_call_delta", index: 0, idDelta: id, nameDelta: name, argumentsDelta: JSON.stringify(input) }, { type: "finish", reason: "tool_calls" }] as any[];
const say = (text: string) => [{ type: "text_delta", delta: text }, { type: "finish", reason: "stop" }] as any[];

let workspace = "";
const types: Record<string, string> = { html: "text/html; charset=utf-8", css: "text/css", js: "text/javascript" };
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
    await wait(700);
    let ev: any[];
    if (user.includes(open)) ev = n === 0 ? call("browser", { action: "open", url: base }, "b0") : say("It’s open beside the chat: nine stalls on one page.");
    else if (user.includes(ask)) ev = [
      call("read_file", { path: "index.html" }, "r1"),
      call("write_file", { path: "filter.js", content: filterJs }, "w1"),
      call("edit_file", { path: "index.html", edits: [{ oldText: `<main class="stalls">`, newText: filter }, { oldText: "</main>\n", newText: `</main>\n<script src="filter.js"></script>\n` }] }, "e1"),
      call("browser", { action: "reload" }, "b1"),
      call("browser", { action: "click", ref: "Vegetarian" }, "b2"),
      say("The page now has a **Vegetarian** filter. I clicked it: five of the nine stalls stay, and **All stalls** brings the rest back.\n\n```js\nconst show = (onlyVeg) => {\n  for (const stall of document.querySelectorAll(\".stall\"))\n    stall.hidden = onlyVeg && stall.dataset.veg !== \"true\";\n};\n```\n\nIt reads the `data-veg` mark each stall already had, so a new stall needs no extra work.\n"),
    ][Math.min(n, 5)]!;
    else if (user.includes(split)) ev = n === 0 ? call("start_threads", { threads: [
      { title: "Opening hours", brief: "Add hours.html: when each stall is open, as a chart of the evening.", files: ["hours.html"] },
      { title: "Spanish version", brief: "Add es.html: the whole page in Spanish, same stalls and prices.", files: ["es.html"] },
      { title: "Stall map", brief: "Add map.html: a map of Canal Street with every stall on it.", files: ["map.html"] },
    ] }, "t1") : say("Three threads are on it, each in its own copy of the project. I'll check each one against its brief when it comes back.");
    else if (user.includes("Add hours.html")) ev = [
      call("write_file", { path: "hours.html", content: hoursPage }, "h1"),
      call("browser", { action: "open", url: `${base}opening-hours/hours.html` }, "h2"),
      [{ type: "text_delta", delta: "Every stall has a bar for its evening. Checking the times against the vendor list now." }, ...call("run_command", { argv: ["bun", "check-hours.js"] }, "h3")],
      say("Done."),
    ][Math.min(n, 3)]!;
    else if (user.includes("Add es.html")) ev = [
      call("write_file", { path: "es.html", content: esPage }, "s1"),
      call("browser", { action: "open", url: `${base}spanish-version/es.html` }, "s2"),
      say("The Spanish page is ready in `es.html`.\n\n- Every stall name and line is translated.\n- **Mercado Nocturno** fits the headline at the same size.\n- The English page is untouched.\n"),
    ][Math.min(n, 2)]!;
    else if (user.includes("Add map.html")) ev = [
      call("write_file", { path: "map.html", content: mapPage }, "m1"),
      call("browser", { action: "open", url: `${base}stall-map/map.html` }, "m2"),
      call("ask_user", { questions: [{ question: "Which way should the map face?", reason: "Canal Street runs east to west, and people arrive from both ends.", suggestions: ["North at the top", "The way you walk in"] }] }, "q1"),
      say("Written."),
    ][Math.min(n, 3)]!;
    else if (user.includes(make)) ev = n === 0 ? call("foundry_save", { title: "Night Market poster", kind: "html", description: "A street poster for the Friday market.", note: "First take", source: poster, surface: { frame: "part", width: 720, height: 780, title: "Night Market poster" }, why: { direction: "Flat shapes from the market's own page, one idea per poster.", look_at: "The bowl: it reads from across the street.", starts_from: "new", dropped: "Photos of food.", walkthrough: ["Big bowl", "Nine stalls", "One popsicle"].map((option) => ({ option, what: "A poster built on one picture.", parts: [{ name: "Picture", says: "What the market sells." }, { name: "Name", says: "Night Market, as large as it goes." }], why: "It reads from across the street.", differs: "The picture that carries it." })) } }, "f1") : say("Three directions. I'd print **Big bowl**: it reads from across the street. Tell me what to change.");
    else if (user.includes(why)) ev = n === 0 ? call("read_file", { path: "style.css" }, "k0") : say("The rows are as tall as the stalls left in them, so hiding four of them moves everything below.\n\n| Filter | Stalls | Rows | Page height |\n| --- | --- | --- | --- |\n| All stalls | 9 | 3 | 860 px |\n| Vegetarian | 5 | 2 | 638 px |\n\nGiving the grid a floor keeps the footer still:\n\n```css\n/* Three rows of 206px, plus the two gaps. */\n.stalls {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  min-height: calc(3 * 206px + 16px);\n}\n```\n\nIt's one line in `style.css`. Want me to **make the change**, or fade the hidden stalls instead?\n");
    else ev = say(/Spanish/.test(user) ? "The Spanish page came back and stayed in its one file, so it is ready for you to merge." : "Ready.");
    for (const e of ev) if (e.type === "text_delta" && e.delta.length > 60) for (const w of e.delta.match(/\S+\s*/g)!) { yield { type: "text_delta", delta: w }; await wait(12); } else yield e;
  },
} as any, { root: demoRoot, workspaceName: "night-market", ...(scene === "site" || scene === "threads" ? { browser } : {}) } as any);
workspace = f.workspace;
for (const [name, text] of Object.entries({ "index.html": index, "style.css": css, "check-hours.js": `while (!(await Bun.file(${JSON.stringify(hold)}).exists())) await Bun.sleep(200);\n` })) writeFileSync(join(workspace, name), text);
const git = (...v: string[]) => execFileSync("git", ["-C", workspace, ...v], { stdio: "pipe" });
git("init", "-q", "-b", "main"); git("config", "user.name", "Demo"); git("config", "user.email", "demo@example.com"); git("add", "."); git("commit", "-qm", "Baseline");
const setTheme = async (name: string) => { const r = await fetch(new URL("/v1/themes", f.server.url), { method: "POST", headers: { Authorization: `Bearer ${f.env.DEMESNE_DAEMON_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ action: "select", name }) }); if (!r.ok) console.log("theme", name, r.status, await r.text()); };
await setTheme(theme);

const app = await electron.launch({ args: ["--no-sandbox", join(desktop, "build/app"), "--force-device-scale-factor=2", `--user-data-dir=${join(f.root, "electron")}`, `--workspace=${workspace}`, `--server=${f.server.url}`], env: { ...f.env, XDG_CONFIG_HOME: join(f.home, ".config"), DEMESNE_BUN: process.execPath, USER: "sam", LOGNAME: "sam" } as any });
try {
  const page = await app.firstWindow();
  page.setDefaultTimeout(15000);
  const size = scene === "foundry" ? [1440, 900] : scene === "look" ? [1328, 830] : scene === "site" ? [1280, 800] : [1200, 750];
  await app.evaluate(({ BrowserWindow }, size) => BrowserWindow.getAllWindows()[0]!.setBounds({ x: 0, y: 0, width: size[0]!, height: size[1]! }), size);
  await page.waitForSelector("#app:not([hidden])", { timeout: 30000 });
  // Glass off for the theme pictures: there is no wallpaper behind the window here.
  if (scene === "look") { await page.evaluate(() => localStorage.setItem("demesne-glass", "100")); await page.reload(); await page.waitForSelector("#app:not([hidden])", { timeout: 30000 }); }
  await wait(2500);
  await page.addStyleTag({ content: "::-webkit-scrollbar{display:none}*{scrollbar-width:none!important}" });
  const shot = async (n: string) => { await page.screenshot({ path: join(output, `${n}.png`) }); console.log("shot", n); };
  const has = (t: string, ms = 20000) => page.waitForFunction((x) => document.body.innerText.includes(x), t, { timeout: ms });
  const send = async (t: string) => { await page.fill("textarea", t); await wait(300); await page.keyboard.press("Enter"); };
  if (scene === "site") {
    for (let i = 0; i < 6 && (await page.locator("#composer-mode .mode-opt.on").innerText()).trim() !== "Ask"; i++) { await page.locator("textarea").focus(); await page.keyboard.press("Alt+M"); await wait(400); }
    // The sidebar steps aside so the chat and the site have the window.
    await page.locator("#desktop-toggle-sidebar").click(); await wait(1200);
    await page.mouse.move(300, 420);
    await send(open); await has("nine stalls on one page"); await wait(2500);
    // RECORD=1 films the run from the virtual display; `mark` prints where each step starts.
    const film = process.env.RECORD ? spawn("ffmpeg", ["-loglevel", "error", "-y", "-f", "x11grab", "-draw_mouse", "0", "-framerate", "30", "-video_size", "2560x1600", "-i", process.env.DISPLAY!, "-c:v", "libx264", "-preset", "ultrafast", "-qp", "8", "-pix_fmt", "yuv420p", join(output, "run.mkv")], { stdio: ["pipe", "inherit", "inherit"] }) : null;
    await wait(1200); const t0 = Date.now();
    const mark = (n: string) => console.log("mark", n, ((Date.now() - t0) / 1000 + 1.2).toFixed(2));
    await page.locator("textarea").focus(); mark("type"); await page.keyboard.type(ask, { delay: 22 }); await wait(500); mark("send"); await page.keyboard.press("Enter");
    const allow = page.locator(".approval-row button.allow").first();
    for (const step of ["write", "edit"]) {
      await page.locator(".approval-row", { hasText: step === "write" ? "filter.js" : "index.html" }).first().waitFor(); await wait(700); mark(`ask-${step}`);
      const diff = page.locator(".approval-row").getByText("diff", { exact: true }).first();
      if (await diff.count()) { await diff.click(); await wait(2600); }
      await shot(`site-ask-${step}`); mark(`allow-${step}`); await allow.click(); await wait(400);
    }
    await page.waitForFunction(() => document.querySelector("#browser-split .bs-ring.on")); mark("click");
    await has("needs no extra work"); mark("answer"); await wait(3500); mark("end");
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
    half(memoryFile("project", workspace)!, "This project", ["The market runs on Fridays, 6 to 11 (2026-12-02)", "Stall colours come from the poster (2026-12-08)", "One change per pull request (2026-12-09)", "No photos of food, only drawings (2026-12-15)"]);
    for (const t of ["Every weekday at 8:30, list the pull requests waiting on me", "Every Friday at 16:00, check that tonight's stalls are on the page", "Every Monday at 9:00, open the site on a phone screen and look for anything broken"]) await f.client.addRoutine(t, workspace).catch((e: Error) => console.log("routine", e.message));
    await page.locator(".sidebar-nav button", { hasText: "Scheduled" }).first().click(); await page.mouse.move(600, 745); await wait(2500); await shot(`scheduled-${theme}`);
    await page.locator('[data-action="page-open"][data-args*="settings"]').first().click(); await wait(800);
    await page.locator('.st-nav[data-args*="memory"]').click(); await page.mouse.move(600, 745); await wait(1500); await shot(`memory-${theme}`);
  }
  if (scene === "threads") {
    await send(split); await has("Three threads are on it"); const r = page.locator("#threads-ribbon"); await r.waitFor();
    await has("asks you", 30000); await wait(5000);
    await r.locator(".pr-bar").click(); await wait(900); await page.mouse.move(700, 890); await shot(`threads-${theme}`);
    // The highlight boxes for Threads.tsx, in percent of the picture.
    console.log(await page.evaluate(() => [...document.querySelectorAll("#threads-ribbon .tr-item, #threads-ribbon .tr-row, #question, .question, [class*=question]")].map((e) => { const r = e.getBoundingClientRect(); return [e.className || e.id, (e.textContent ?? "").slice(0, 24), ...[r.x / innerWidth, r.y / innerHeight, r.width / innerWidth, r.height / innerHeight].map((v) => +(v * 100).toFixed(1))].join(" | "); }).join("\n")));
    // Each thread's own window, for the 3D scene: the sidebar folded, its page open beside it.
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.setBounds({ x: 0, y: 0, width: 1160, height: 800 }));
    for (const [name, title] of [["work", "Opening hours"], ["asks", "Stall map"], ["ready", "Spanish version"]]) {
      await page.getByText(title!, { exact: true }).first().click(); await wait(1000);
      await page.locator("#desktop-toggle-sidebar").click(); await wait(600);
      if (!(await page.locator("#browser-split").isVisible().catch(() => false))) { await page.locator("#conversation").getByText(/^\d steps?$/).first().click({ timeout: 2000 }).catch(() => {}); await wait(600); await page.locator("#conversation").getByText(/Opened/).first().click({ timeout: 4000 }).catch(() => console.log("no page", name)); }
      await wait(1800); await page.mouse.move(300, 895); await wait(400); await shot(`thread-${name}`);
      if (name !== "ready") { await page.locator("#desktop-toggle-sidebar").click(); await wait(500); }
    }
  }
  if (scene === "foundry") {
    await send("/foundry " + make); const chip = page.locator("#conversation .fd-chip").first(); await chip.waitFor({ timeout: 25000 }); await wait(2500); await shot("foundry-chat");
    await chip.click(); await page.mouse.move(5, 895); await wait(3500); await shot(`foundry-${theme}`);
    for (const o of ["Nine stalls", "One popsicle"]) { await page.locator("#page").getByText(o, { exact: true }).first().click(); await page.mouse.move(5, 895); await wait(1800); await shot(`foundry-${theme}-${o.split(" ")[1]}`); }
    /* The posters whole: a window tall enough to hold one. Needs a 2400 px high screen. */
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0].setContentSize(1440, 2300)); await wait(2500);
    for (const o of ["One popsicle", "Nine stalls", "Big bowl"]) { await page.locator("#page").getByText(o, { exact: true }).first().click(); await page.mouse.move(5, 895); await wait(1500); await shot(`poster-${o.split(" ")[1]}`); }
  }
} catch (e) { console.log("ERR", String(e).slice(0, 600)); await (await app.firstWindow()).screenshot({ path: join(output, `err-${scene}.png`) }).catch(() => {}); }
finally { writeFileSync(hold, ""); await app.close(); await f.close().catch(() => {}); site.stop(true); }
process.exit(0);
