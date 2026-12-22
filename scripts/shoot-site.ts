/** Captures the product page's pictures from the real app. The model is scripted;
 * its tools (edits, tests, browser, threads, Foundry) really run.
 * bun scripts/shoot-site.ts OUTPUT site|threads|foundry|look [theme] */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { _electron as electron } from "playwright";
import { electronBrowser } from "../apps/daemon/src/browser.ts";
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
const split = "Three separate jobs: opening hours on every stall, a Spanish version, and a map of the stalls. Run them side by side.";
const why = "Why do the stalls jump when I pick a filter? Fix it if it's small.";
const make = "Draw me a poster for the market. Show me a few directions.";
const call = (name: string, input: unknown, id: string) => [{ type: "tool_call_delta", index: 0, idDelta: id, nameDelta: name, argumentsDelta: JSON.stringify(input) }, { type: "finish", reason: "tool_calls" }] as any[];
const say = (text: string) => [{ type: "text_delta", delta: text }, { type: "finish", reason: "stop" }] as any[];

let workspace = "";
const types: Record<string, string> = { html: "text/html", css: "text/css", js: "text/javascript" };
const site = Bun.serve({ port: 0, hostname: "127.0.0.1", async fetch(r) {
  const name = new URL(r.url).pathname.slice(1) || "index.html", file = Bun.file(join(workspace, name));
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
    if (user.includes(ask)) ev = [
      call("browser", { action: "open", url: base }, "b0"),
      call("read_file", { path: "index.html" }, "r1"),
      call("write_file", { path: "filter.js", content: filterJs }, "w1"),
      call("edit_file", { path: "index.html", edits: [{ oldText: `<main class="stalls">`, newText: filter }, { oldText: "</main>\n", newText: `</main>\n<script src="filter.js"></script>\n` }] }, "e1"),
      call("browser", { action: "reload" }, "b1"),
      call("browser", { action: "click", ref: "Vegetarian" }, "b2"),
      say("The page now has a **Vegetarian** filter. I clicked it: five of the nine stalls stay, and **All stalls** brings the rest back.\n\n```js\nconst show = (onlyVeg) => {\n  for (const stall of document.querySelectorAll(\".stall\"))\n    stall.hidden = onlyVeg && stall.dataset.veg !== \"true\";\n};\n```\n\nIt reads the `data-veg` mark each stall already had, so a new stall needs no extra work.\n"),
    ][Math.min(n, 6)]!;
    else if (user.includes(split)) ev = n === 0 ? call("start_threads", { threads: [
      { title: "Opening hours", brief: "JOB-A Add hours.js with each stall's hours.", files: ["hours.js"] },
      { title: "Spanish version", brief: "JOB-B Add es.html, the page in Spanish.", files: ["es.html"] },
      { title: "Stall map", brief: "JOB-C Add map.html with the stalls on Canal Street.", files: ["map.html"] },
    ] }, "t1") : say("Three threads are on it, each in its own copy of the project. I'll check each one against its brief when it comes back.");
    else if (user.includes("JOB-A")) ev = n === 0 ? call("write_file", { path: "hours.js", content: "export const hours = { open: '18:00', close: '23:00' };\n" }, "h1") : n === 1 ? call("run_command", { argv: ["sh", "-c", `while [ ! -f '${hold}' ]; do sleep 0.2; done`] }, "h2") : say("Done.");
    else if (user.includes("JOB-B")) ev = n === 0 ? call("write_file", { path: "es.html", content: index.replace("Night<br>Market", "Mercado<br>Nocturno").replace("Fridays, 6 to 11", "Viernes, 18 a 23") }, "s1") : say("The Spanish page is in es.html.");
    else if (user.includes("JOB-C")) ev = n === 0 ? call("ask_user", { questions: [{ question: "Which way should the map face?", reason: "Canal Street runs east to west, and people arrive from both ends.", suggestions: ["North at the top", "The way you walk in"] }] }, "q1") : say("Written.");
    else if (user.includes(make)) ev = n === 0 ? call("foundry_save", { title: "Night Market poster", kind: "html", description: "A street poster for the Friday market.", note: "First take", source: poster, surface: { frame: "part", width: 720, height: 780, title: "Night Market poster" }, why: { direction: "Flat shapes from the market's own page, one idea per poster.", look_at: "The bowl: it reads from across the street.", starts_from: "new", dropped: "Photos of food.", walkthrough: ["Big bowl", "Nine stalls", "One popsicle"].map((option) => ({ option, what: "A poster built on one picture.", parts: [{ name: "Picture", says: "What the market sells." }, { name: "Name", says: "Night Market, as large as it goes." }], why: "It reads from across the street.", differs: "The picture that carries it." })) } }, "f1") : say("Three directions. I'd print **Big bowl**: it reads from across the street. Tell me what to change.");
    else if (user.includes(why)) ev = n === 0 ? call("read_file", { path: "style.css" }, "k0") : say("The rows are as tall as the stalls left in them, so hiding four of them moves everything below.\n\n| Filter | Stalls | Rows | Page height |\n| --- | --- | --- | --- |\n| All stalls | 9 | 3 | 860 px |\n| Vegetarian | 5 | 2 | 638 px |\n\nGiving the grid a floor keeps the footer still:\n\n```css\n/* Three rows of 206px, plus the two gaps. */\n.stalls {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  min-height: calc(3 * 206px + 16px);\n}\n```\n\nIt's one line in `style.css`. Want me to **make the change**, or fade the hidden stalls instead?\n");
    else ev = say(/Spanish/.test(user) ? "The Spanish page came back and stayed in its one file, so it is ready for you to merge." : "Ready.");
    for (const e of ev) if (e.type === "text_delta" && e.delta.length > 60) for (const w of e.delta.match(/\S+\s*/g)!) { yield { type: "text_delta", delta: w }; await wait(12); } else yield e;
  },
} as any, { root: demoRoot, workspaceName: "night-market", ...(scene === "site" ? { browser } : {}) } as any);
workspace = f.workspace;
for (const [name, text] of Object.entries({ "index.html": index, "style.css": css })) writeFileSync(join(workspace, name), text);
const git = (...v: string[]) => execFileSync("git", ["-C", workspace, ...v], { stdio: "pipe" });
git("init", "-q", "-b", "main"); git("config", "user.name", "Demo"); git("config", "user.email", "demo@example.com"); git("add", "."); git("commit", "-qm", "Baseline");
const setTheme = async (name: string) => { const r = await fetch(new URL("/v1/themes", f.server.url), { method: "POST", headers: { Authorization: `Bearer ${f.env.DEMESNE_DAEMON_TOKEN}`, "Content-Type": "application/json" }, body: JSON.stringify({ action: "select", name }) }); if (!r.ok) console.log("theme", name, r.status, await r.text()); };
await setTheme(theme);

const app = await electron.launch({ args: ["--no-sandbox", join(desktop, "build/app"), "--force-device-scale-factor=2", `--user-data-dir=${join(f.root, "electron")}`, `--workspace=${workspace}`, `--server=${f.server.url}`], env: { ...f.env, XDG_CONFIG_HOME: join(f.home, ".config"), DEMESNE_BUN: process.execPath, USER: "sam", LOGNAME: "sam" } as any });
try {
  const page = await app.firstWindow();
  page.setDefaultTimeout(15000);
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.setSize(1440, 900));
  await page.waitForSelector("#app:not([hidden])", { timeout: 30000 }); await wait(2500);
  await page.addStyleTag({ content: "::-webkit-scrollbar{display:none}*{scrollbar-width:none!important}" });
  const shot = async (n: string) => { await page.screenshot({ path: join(output, `${n}.png`) }); console.log("shot", n); };
  const has = (t: string, ms = 20000) => page.waitForFunction((x) => document.body.innerText.includes(x), t, { timeout: ms });
  const send = async (t: string) => { await page.fill("textarea", t); await wait(300); await page.keyboard.press("Enter"); };
  if (scene === "site") {
    for (let i = 0; i < 6 && (await page.locator("#composer-mode .mode-opt.on").innerText()).trim() !== "Ask"; i++) { await page.locator("textarea").focus(); await page.keyboard.press("Alt+M"); await wait(400); }
    await send(ask);
    let seen = 0;
    for (let i = 0; i < 160; i++) {
      const allow = page.locator(".approval-row button.allow").first();
      if (await allow.count() && await allow.isVisible()) {
        seen++; await wait(700);
        const diff = page.locator(".approval-row").getByText("diff", { exact: true }).first();
        if (await diff.count()) { await diff.click().catch(() => {}); await wait(700); }
        await page.mouse.move(500, 890); await shot(`site-ask-${seen}`); await allow.click(); await wait(500);
      }
      if (await page.locator("#browser-split .bs-ring.on").count() && seen) { await shot("site-click"); }
      if (await page.evaluate(() => document.body.innerText.includes("needs no extra work"))) break;
      await wait(200);
    }
    await wait(2500); await page.mouse.move(500, 890);
    await shot("site-done");
  }
  if (scene === "look") {
    await send(why); await has("instead?"); await wait(2500); await page.mouse.move(500, 890);
    for (const t of ["demesne", "demesne-light", "dracula", "tokyo-night", "nord", "gruvbox-dark", "catppuccin-mocha", "catppuccin-latte"]) { await setTheme(t); await wait(3200); await shot(`look-${t}`); }
  }
  if (scene === "threads") {
    await send(split); await has("Three threads are on it"); const r = page.locator("#threads-ribbon"); await r.waitFor();
    await has("asks you", 30000); await wait(5000);
    await r.locator(".pr-bar").click(); await wait(900); await page.mouse.move(700, 890); await shot(`threads-${theme}`);
  }
  if (scene === "foundry") {
    await send("/foundry " + make); const chip = page.locator("#conversation .fd-chip").first(); await chip.waitFor({ timeout: 25000 }); await wait(2500); await shot("foundry-chat");
    await chip.click(); await page.mouse.move(5, 895); await wait(3500); await shot(`foundry-${theme}`);
    for (const o of ["Nine stalls", "One popsicle"]) { await page.locator("#page").getByText(o, { exact: true }).first().click(); await page.mouse.move(5, 895); await wait(1800); await shot(`foundry-${theme}-${o.split(" ")[1]}`); }
  }
} catch (e) { console.log("ERR", String(e).slice(0, 600)); await (await app.firstWindow()).screenshot({ path: join(output, `err-${scene}.png`) }).catch(() => {}); }
finally { writeFileSync(hold, ""); await app.close(); await f.close().catch(() => {}); site.stop(true); }
process.exit(0);
