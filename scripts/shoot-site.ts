import { mkdirSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { join, resolve } from "node:path";
import { fixture } from "../apps/desktop/workspace/test/fixture.ts";
const root = resolve(import.meta.dir, ".."), desktop = join(root, "apps/desktop");
const output = resolve(process.argv[2]!), only = process.argv[3] ?? "all";
const { _electron: electron } = await import("playwright");
mkdirSync(output, { recursive: true });
const demoRoot = join(tmpdir(), `demesne-site-${only}-${process.env.THEME ?? "dark"}`);
rmSync(demoRoot, { recursive: true, force: true });
const fix = "Invoices dated Jan 31 come due in March. Find out why, fix it, and prove it.";
const split = "Three separate jobs: CSV export for invoices, a test for leap years, and a changelog entry. Run them side by side.";
const make = "Show me what the overdue reminder email could look like.";
const call = (name: string, input: unknown, id: string) => [{ type: "tool_call_delta", index: 0, idDelta: id, nameDelta: name, argumentsDelta: JSON.stringify(input) }, { type: "finish", reason: "tool_calls" }] as any[];
const say = (text: string) => [{ type: "text_delta", delta: text }, { type: "finish", reason: "stop" }] as any[];
const hold = join(tmpdir(), `site-hold-${only}-${process.env.THEME ?? "dark"}`); rmSync(hold, { force: true });
const email = `<!doctype html><html><head><meta charset="utf-8"><style>
body{margin:0;background:#eef1f5;font:16px/1.55 Inter,system-ui,sans-serif;color:#18202c}.m{max-width:560px;margin:0 auto;background:#fff;padding:44px 48px 40px;min-height:100vh;box-sizing:border-box}
.b{font-weight:650;letter-spacing:-.01em}h1{font-size:30px;line-height:1.15;letter-spacing:-.03em;margin:34px 0 12px;font-weight:650}p{margin:0 0 16px;color:#465063}
table{width:100%;border-collapse:collapse;margin:26px 0;font-variant-numeric:tabular-nums}td{padding:12px 0;border-top:1px solid #e3e8ef}td+td{text-align:right;font-weight:600}
a{display:inline-block;background:#1c3f94;color:#fff;text-decoration:none;font-weight:600;padding:13px 22px;border-radius:8px}small{display:block;margin-top:26px;color:#6b7688}</style></head><body><div class="m"><div class="b">Harbor Supply</div>
<h1>Invoice 1042 was due on Feb 28</h1><p>It is three days late. If the payment is already on its way, you can ignore this note.</p>
<table><tr><td>Invoice</td><td>1042</td></tr><tr><td>Due</td><td>Feb 28, 2026</td></tr><tr><td>Amount</td><td>$1,860.00</td></tr></table>
<a href="#">Pay $1,860.00</a><small>Questions? Reply to this email and it reaches our billing desk.</small></div></body></html>`;
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
const f = await fixture({
  providerId: "local", modelId: "qwen3.8-27b", contextCapacity: 262144,
  async listModels() { return [{ id: "qwen3.8-27b", provider: "local", contextWindow: 262144 }]; },
  async *stream(messages: any[]) {
    const at = messages.findLastIndex(m => m.role === "user");
    const user = String(messages[at]?.content ?? ""), n = messages.slice(at + 1).filter(m => m.role === "tool").length;
    const out = (events: any[]) => events;
    let ev: any[];
    await wait(900);
    if (user.includes(fix)) ev = [
      call("read_file", { path: "src/due-date.ts" }, "r1"),
      call("search_files", { query: "dueDate(" }, "r2"),
      call("edit_file", { path: "src/due-date.ts", edits: [{ oldText: "  const due = new Date(issued);\n  due.setUTCMonth(due.getUTCMonth() + months);\n  return due;", newText: "  const due = new Date(issued);\n  const day = due.getUTCDate();\n  due.setUTCDate(1);\n  due.setUTCMonth(due.getUTCMonth() + months);\n  due.setUTCDate(Math.min(day, daysInMonth(due)));\n  return due;" }] }, "e1"),
      call("run_command", { argv: ["bun", "test"] }, "c1"),
      say("Jan 31 plus one month became \"Feb 31\", and JavaScript rolls that over to **Mar 3**.\n\n- `dueDate` now moves the month first, then picks the last day that exists: **Feb 28**, or Feb 29 in a leap year.\n- All four tests pass, including the one for month ends that was failing.\n"),
    ][Math.min(n, 4)]!;
    else if (user.includes(split)) ev = n === 0 ? call("start_threads", { threads: [
        { title: "Export invoices as CSV", brief: "JOB-CSV Add src/csv.ts that turns invoices into CSV.", files: ["src/csv.ts"] },
        { title: "Test leap years", brief: "JOB-LEAP Add src/leap.test.ts for Feb 29.", files: ["src/leap.test.ts"] },
        { title: "Write the changelog", brief: "JOB-LOG Add CHANGELOG.md with the due date fix.", files: ["CHANGELOG.md"] },
      ] }, "t1") : say("Three threads are on it, each in its own worktree and branch. I'll check each one against its brief when it comes back.");
    else if (user.includes("JOB-CSV")) ev = n === 0 ? call("write_file", { path: "src/csv.ts", content: "import type { Invoice } from './invoice.ts';\n\nconst cell = (value: string | number) => `\"${String(value).replaceAll('\"', '\"\"')}\"`;\n\nexport const toCsv = (invoices: Invoice[]) =>\n  ['id,customer,total,due', ...invoices.map((i) => [i.id, i.customer, i.total, i.due].map(cell).join(','))].join('\\n');\n" }, "w1") : n === 1 ? [{ type: "text_delta", delta: "The export quotes every cell. Now running it against the sample invoices." }, ...call("run_command", { argv: ["sh", "-c", `while [ ! -f '${hold}' ]; do sleep 0.2; done`] }, "w2")] : say("Done.");
    else if (user.includes("JOB-LEAP")) ev = n === 0 ? call("write_file", { path: "src/leap.test.ts", content: "import { expect, test } from 'bun:test';\nimport { dueDate } from './due-date.ts';\n\ntest('Jan 31 in a leap year is due Feb 29', () => {\n  expect(dueDate('2028-01-31').toISOString().slice(0, 10)).toBe('2028-02-29');\n});\n" }, "l1") : n === 1 ? call("run_command", { argv: ["bun", "test"] }, "l2") : say("Added a leap year test: Jan 31, 2028 is due Feb 29.");
    else if (user.includes("JOB-LOG")) ev = n === 0 ? call("ask_user", { questions: [{ question: "Is this a patch or a minor release?", reason: "The brief doesn't say which version the fix ships in.", suggestions: ["Patch, 2.4.1", "Minor, 2.5.0"] }] }, "q1") : say("Written.");
    else if (user.includes(make)) ev = n === 0 ? call("foundry_save", { title: "Overdue reminder", kind: "html", description: "The email a customer gets three days after the due date.", note: "First take", why: { direction: "Plain and polite: the amount, the date, one button.", look_at: "The headline and the one button.", starts_from: "new", walkthrough: [{ option: "Overdue reminder", what: "One short email with the amount and one button.", parts: [{ name: "Headline", says: "Which invoice, and when it was due." }, { name: "Button", says: "Pays the exact amount." }], why: "People act on one clear step.", differs: "Only one version." }] }, source: email, surface: { frame: "browser", width: 900, height: 640, title: "Overdue reminder" } }, "f1") : say("Here is the reminder. It leads with the date, says the amount once, and has one button. Tell me what to change.");
    else ev = user.includes("leap") ? say("The leap year test came back. It stayed in its one file and `bun test` passed, so it is ready for you to merge.") : say("Ready.");
    for (const e of ev) {
      if (e.type === "text_delta" && e.delta.length > 60) for (const w of e.delta.match(/\S+\s*/g)!) { yield { type: "text_delta", delta: w }; await wait(18); }
      else yield e;
    }
  },
} as any, { root: demoRoot, workspaceName: "harbor-billing" });
const w = (p: string, c: string) => { const full = join(f.workspace, p); mkdirSync(join(full, ".."), { recursive: true }); writeFileSync(full, c); };
w("src/due-date.ts", "const daysInMonth = (date: Date) =>\n  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();\n\n/** The day an invoice is due, `months` after it was issued. */\nexport function dueDate(issued: string, months = 1) {\n  const due = new Date(issued);\n  due.setUTCMonth(due.getUTCMonth() + months);\n  return due;\n}\n");
w("src/invoice.ts", "import { dueDate } from './due-date.ts';\n\nexport type Invoice = { id: number; customer: string; total: number; due: string };\n\nexport const invoice = (id: number, customer: string, total: number, issued: string): Invoice =>\n  ({ id, customer, total, due: dueDate(issued).toISOString().slice(0, 10) });\n");
w("src/due-date.test.ts", "import { expect, test } from 'bun:test';\nimport { dueDate } from './due-date.ts';\n\nconst due = (issued: string) => dueDate(issued).toISOString().slice(0, 10);\ntest('mid month', () => expect(due('2026-01-15')).toBe('2026-02-15'));\ntest('month end', () => expect(due('2026-01-31')).toBe('2026-02-28'));\ntest('thirty days', () => expect(due('2026-03-31')).toBe('2026-04-30'));\ntest('across a year', () => expect(due('2025-12-31')).toBe('2026-01-31'));\n");
w("package.json", JSON.stringify({ name: "harbor-billing", scripts: { test: "bun test" } }, null, 2));
if (only === "threads") w("src/due-date.ts", "const daysInMonth = (date: Date) =>\n  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();\n\n/** The day an invoice is due, `months` after it was issued. */\nexport function dueDate(issued: string, months = 1) {\n  const due = new Date(issued);\n  const day = due.getUTCDate();\n  due.setUTCDate(1);\n  due.setUTCMonth(due.getUTCMonth() + months);\n  due.setUTCDate(Math.min(day, daysInMonth(due)));\n  return due;\n}\n");
const git = (...v: string[]) => execFileSync("git", ["-C", f.workspace, ...v], { stdio: "pipe" });
git("init", "-q", "-b", "main"); git("config", "user.name", "Demo"); git("config", "user.email", "demo@example.com"); git("add", "."); git("commit", "-qm", "Baseline");
const app = await electron.launch({ args: ["--no-sandbox", join(desktop, "build/app"), "--force-device-scale-factor=2", `--user-data-dir=${join(f.root, "electron")}`, `--workspace=${f.workspace}`, `--server=${f.server.url}`], env: { ...f.env, XDG_CONFIG_HOME: join(f.home, ".config"), DEMESNE_BUN: process.execPath, USER: "sam", LOGNAME: "sam" } });
try {
  const page = await app.firstWindow();
  page.setDefaultTimeout(12000);
  await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows()[0]!.setSize(1280, 800));
  await page.emulateMedia({ colorScheme: (process.env.THEME ?? "dark") as any });
  await page.waitForSelector("#app:not([hidden])", { timeout: 30000 }); await page.waitForTimeout(2500);
  await page.addStyleTag({ content: "::-webkit-scrollbar{display:none}*{scrollbar-width:none!important}" });
  const shot = async (n: string) => { await page.screenshot({ path: join(output, `${n}.png`) }); console.log("shot", n); };
  const has = async (t: string, ms = 20000) => page.waitForFunction(x => document.body.innerText.includes(x), t, { timeout: ms });
  const send = async (t: string) => { await page.fill("textarea", t); await page.waitForTimeout(400); };
  const idle = () => page.waitForFunction(() => !((window as any).demesneInspect?.()?.host?.busy), undefined, { timeout: 30000 });
  const mode = async (want: string) => { for (let i = 0; i < 6; i++) { const m = await page.locator("#composer-mode .mode-opt.on").innerText(); if (m.trim() === want) return; await page.locator("textarea").focus(); await page.keyboard.press("Alt+M"); await page.waitForTimeout(400); } console.log("mode not found", want, await page.locator("#composer-mode").innerText()); };
  if (only === "home" || only === "turn") await shot("home");
  if (only === "turn") {
    await mode("Ask");
    await send(fix); await shot("turn-1-ask"); await page.keyboard.press("Enter");
    await page.locator("#approval .approval-row").first().waitFor(); await page.waitForTimeout(700); await shot("turn-2-approve");
    await page.locator(".approval-row", { hasText: "due-date" }).getByText("diff", { exact: true }).click().catch((e: Error) => console.log("nodiff", e.message.slice(0,200))); await page.waitForTimeout(900); await page.mouse.move(1200, 600); await shot("turn-2b-diff");
    for (let i = 0; i < 60; i++) {
      const b = page.locator(".approval-row button.allow").first();
      if (await b.count() && await b.isVisible()) { if (i) await shot("turn-3-command"); await b.click(); await page.waitForTimeout(900); }
      if (await page.evaluate(() => document.body.innerText.includes("that was failing"))) break;
      await page.waitForTimeout(250);
    }
    await idle(); await page.waitForTimeout(1200); await page.mouse.move(700, 600); await shot("turn-4-done");
    const t = page.locator('.turn-receipt button[data-action="toggle-steps"]').first();
    if (await t.count() && /show|steps/i.test(await t.innerText()) && !/hide/i.test(await t.innerText())) { await t.click(); await page.waitForTimeout(500); }
    const edit = page.locator("#conversation .tool-row, #conversation .steps button", { hasText: "Edit" }).first();
    console.log(await edit.evaluate((e: Element) => e.outerHTML.slice(0, 400)).catch((e: Error) => e.message.slice(0, 200)));
    const grp = page.locator("#conversation button", { hasText: "Changed 1 file" }).first(); if (await grp.count()) { await grp.click(); await page.waitForTimeout(700); }
    await page.locator("#conversation button.tool-row", { hasText: "Edit" }).first().click().catch((e: Error) => console.log("noedit"));
    await page.locator(".sidebar-settings").first().click(); await page.waitForTimeout(1200); await shot("settings");
  }
  if (only === "threads") {
    await send(split); await page.keyboard.press("Enter");
    await has("Three threads are on it"); const r = page.locator("#threads-ribbon"); await r.waitFor();
    await has("asks you", 30000); await page.waitForTimeout(5000);
    await r.locator(".pr-bar").click(); await page.waitForTimeout(900); await page.mouse.move(700, 790); await shot("threads-open");
    await r.locator(".tr-item.ready .tr-row").first().click().catch(() => {}); await page.waitForTimeout(1200); await page.mouse.move(700, 790); await shot("threads-ready");
  }
  if (only === "foundry") {
    await send("/foundry " + make); await page.keyboard.press("Enter");
    const chip = page.locator("#conversation .fd-chip").first(); await chip.waitFor(); await idle(); await page.waitForTimeout(1000); await shot("foundry-chat");
    await chip.click(); await page.mouse.move(5, 795); await page.waitForTimeout(3500); await shot("foundry-page");
  }
} catch (e) { console.log("ERR", String(e).slice(0, 500)); try { await (await app.firstWindow()).screenshot({ path: join(output, `err-${only}.png`) }); } catch {} } finally { writeFileSync(hold, ""); await app.close(); await f.close().catch(() => {}); }
process.exit(0);
