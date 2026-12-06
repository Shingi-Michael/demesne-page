import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import {
  ArrowUp,
  Check,
  ChevronDown,
  CalendarClock,
  FileText,
  Folder,
  GitBranch,
  Monitor,
  PanelLeft,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  SquareTerminal,
  Cpu,
  X,
} from "lucide-react";
import Logo from "./Logo";
import { asset, prefersReducedMotion, sleep } from "../lib";

/**
 * A working replica of Demesne’s chat window, drawn from the real app’s screenshot:
 * sidebar, tab, the turn with its diff card, the receipt, the composer and the right column.
 * Sending from the composer plays a new turn against the same project.
 */

type Line = { n: number; sign: " " | "+" | "-"; code: string };
type Turn = {
  ask: string;
  file: string;
  before: string[];
  after: string[];
  diff: Line[];
  check: string;
  ms: string;
  answer: ReactNode;
  bullets: ReactNode[];
  plus: number;
  minus: number;
};

const C = ({ children }: { children: ReactNode }) => (
  <code className="rounded bg-white/8 px-1 py-px font-mono text-[0.92em] text-ink/90">{children}</code>
);

const TURNS: Turn[] = [
  {
    ask: "Make the greeting configurable and check it",
    file: "hello.ts",
    before: ["export const greeting = 'Hello';", "", "// TODO: greet('') returns 'Hello, !'", "export const greet = (name: string) => `${greeting}, ${name}!`;"],
    after: ["export const greeting = process.env.GREETING ?? 'Hello';", "", "// TODO: greet('') returns 'Hello, !'", "export const greet = (name: string) => `${greeting}, ${name}!`;"],
    diff: [
      { n: 1, sign: "-", code: "export const greeting = 'Hello';" },
      { n: 1, sign: "+", code: "export const greeting = process.env.GREETING ?? 'Hello';" },
      { n: 2, sign: " ", code: "// TODO: greet('') returns 'Hello, !'" },
      { n: 3, sign: " ", code: "export const greet = (name: string) => `${greeting}, ${name}!`;" },
    ],
    check: "bun run check",
    ms: "29ms",
    answer: (
      <>
        The greeting now reads <C>GREETING</C> from the environment and falls back to <C>Hello</C>.
      </>
    ),
    bullets: [<>Updated <C>hello.ts</C>.</>, <><C>bun run check</C> passed.</>],
    plus: 1,
    minus: 1,
  },
  {
    ask: "",
    file: "hello.ts",
    before: ["// TODO: greet('') returns 'Hello, !'", "export const greet = (name: string) => `${greeting}, ${name}!`;"],
    after: ["export const greet = (name: string) =>", "  name.trim() ? `${greeting}, ${name}!` : `${greeting}!`;"],
    diff: [
      { n: 3, sign: "-", code: "// TODO: greet('') returns 'Hello, !'" },
      { n: 4, sign: "-", code: "export const greet = (name: string) => `${greeting}, ${name}!`;" },
      { n: 3, sign: "+", code: "export const greet = (name: string) =>" },
      { n: 4, sign: "+", code: "  name.trim() ? `${greeting}, ${name}!` : `${greeting}!`;" },
    ],
    check: "bun test",
    ms: "41ms",
    answer: (
      <>
        An empty name now gives <C>Hello!</C> instead of <C>Hello, !</C>, and the TODO is gone.
      </>
    ),
    bullets: [<>Updated <C>greet()</C> in <C>hello.ts</C>.</>, <><C>bun test</C> passed, 3 tests.</>],
    plus: 2,
    minus: 2,
  },
];

const SUGGESTION = "Handle an empty name in greet()";

type Phase = "idle" | "typing" | "editing" | "checking" | "done";

export default function AppWindow() {
  const root = useRef<HTMLDivElement>(null);
  const inView = useInView(root, { once: true, amount: 0.3 });
  const [turns, setTurns] = useState<{ t: Turn; phase: Phase; ask: string }[]>([]);
  const [draft, setDraft] = useState("");
  const [view, setView] = useState<"Before" | "Diff" | "After">("Diff");
  const busy = turns.some((x) => x.phase !== "done");
  const scroller = useRef<HTMLDivElement>(null);

  // Play the first turn when the window comes into view.
  useEffect(() => {
    if (!inView || turns.length) return;
    void play(TURNS[0], TURNS[0].ask, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [turns]);

  async function play(t: Turn, ask: string, typeIt = false) {
    const fast = prefersReducedMotion();
    const idx = turns.length;
    const set = (phase: Phase, a = ask) =>
      setTurns((all) => {
        const next = [...all];
        next[idx] = { t, phase, ask: a };
        return next;
      });
    if (typeIt && !fast) {
      set("typing", "");
      for (let i = 1; i <= ask.length; i++) {
        set("typing", ask.slice(0, i));
        await sleep(22 + Math.random() * 30);
      }
      await sleep(300);
    }
    set("editing");
    await sleep(fast ? 0 : 1100);
    set("checking");
    await sleep(fast ? 0 : 900);
    set("done");
  }

  function send(e?: FormEvent) {
    e?.preventDefault();
    const text = draft.trim() || SUGGESTION;
    if (busy) return;
    setDraft("");
    setView("Diff");
    // Anything typed becomes the ask; the replica answers with the follow-up edit to the same file.
    const t = turns.length >= 2 ? TURNS[1] : TURNS[Math.min(turns.length, 1)];
    void play(t, text);
  }

  const last = turns[turns.length - 1];
  const files = turns.filter((x) => x.phase === "done").length;
  const plus = turns.filter((x) => x.phase === "done").reduce((s, x) => s + x.t.plus, 0);
  const minus = turns.filter((x) => x.phase === "done").reduce((s, x) => s + x.t.minus, 0);

  return (
    <div
      ref={root}
      className="relative overflow-hidden rounded-xl border border-white/12 bg-[#08090d] text-[13px] shadow-[0_60px_140px_-40px_rgba(0,0,0,0.95),0_0_0_1px_rgba(0,0,0,0.6)]"
    >
      <div className="grid h-[620px] grid-cols-1 md:grid-cols-[220px_1fr] lg:grid-cols-[220px_1fr_230px]">
        {/* Sidebar */}
        <aside className="hidden flex-col border-r border-white/6 bg-[#090a0e] p-2.5 md:flex">
          <div className="mb-2 flex items-center gap-1.5 px-1.5 pt-1 pb-2">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          </div>
          <SideItem icon={<Plus size={15} />} label="New chat" kbd="Ctrl N" strong />
          <SideItem icon={<Search size={14} />} label="Search" kbd="Ctrl K" />
          <SideItem icon={<CalendarClock size={14} />} label="Scheduled" />
          <SideItem icon={<Sparkles size={14} />} label="Foundry" />
          <div className="mt-5 mb-1.5 flex items-center justify-between px-2 text-[10.5px] tracking-[0.08em] text-ink/40 uppercase">
            Projects <Plus size={13} />
          </div>
          <div className="flex items-center gap-2 rounded-md px-2 py-1.5 text-ink/85">
            <Folder size={14} className="text-ink/55" /> greeter
            <span className="ml-auto flex items-center gap-1 font-mono text-[10.5px] text-ink/40">
              <GitBranch size={11} /> master
            </span>
          </div>
          <div className="flex items-center gap-2 truncate rounded-md bg-white/[0.06] px-2 py-1.5 text-ink">
            <span className={`h-1.5 w-1.5 flex-none rounded-full ${busy ? "bg-acc" : "bg-ink/50"}`} />
            <span className="truncate">Make the greeting configurable</span>
          </div>
          <div className="mt-auto flex items-center justify-between px-2 pt-3 text-[11px] text-ink/40">
            <span className="flex items-center gap-1.5">
              <Logo size={10} /> Demesne · Milky Way
            </span>
          </div>
        </aside>

        {/* Conversation, over the frosted planet sky like the app's full-screen look */}
        <main className="relative flex min-h-0 min-w-0 flex-col">
          <div
            aria-hidden
            className="absolute inset-0 bg-cover bg-center opacity-[0.55]"
            style={{ backgroundImage: `url(${asset("milky-way-full-night.jpg")})` }}
          />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-[#08090d]/30 via-[#08090d]/70 to-[#08090d]" />

          <div className="relative flex h-10 flex-none items-center gap-2 border-b border-white/6 bg-[#08090d]/70 px-3 backdrop-blur">
            <PanelLeft size={14} className="text-ink/40" />
            <div className="flex h-full items-center gap-6 border-b border-acc/70 px-3 text-[12px] text-ink">
              Make the greeting…
              <X size={11} className="text-ink/40" />
            </div>
          </div>

          <div ref={scroller} className="relative min-h-0 flex-1 space-y-6 overflow-y-auto px-4 py-5 [scrollbar-width:thin] sm:px-8">
            {turns.map((x, i) => (
              <TurnView key={i} turn={x.t} ask={x.ask} phase={x.phase} view={view} setView={setView} />
            ))}
            {!turns.length && <div className="h-full" />}
          </div>

          {/* Composer */}
          <form onSubmit={send} className="relative flex-none px-4 pb-4 sm:px-8">
            <div className="rounded-xl border border-white/10 bg-[#101218]/95 backdrop-blur focus-within:border-white/25">
              <div className="flex items-center gap-2 px-3.5 pt-3">
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={last?.phase === "done" ? `Try: ${SUGGESTION}` : "Continue the conversation…"}
                  aria-label="Message Demesne"
                  className="min-w-0 flex-1 bg-transparent text-[13px] text-ink placeholder:text-ink/35 focus:outline-none focus-visible:outline-none"
                />
                <button
                  type="submit"
                  disabled={busy}
                  aria-label="Send"
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-ink/80 transition-colors hover:bg-acc hover:text-space disabled:opacity-30"
                >
                  <ArrowUp size={14} />
                </button>
              </div>
              <div className="flex items-center gap-3 px-3.5 pt-2 pb-2.5 text-[11px] text-ink/45">
                <Plus size={13} />
                <span className="font-medium text-amber">Auto</span>
                <span className="font-mono text-[10px] text-ink/30">Alt+M</span>
                <span className="ml-auto font-mono">Qwen3.8 27B</span>
                <span className="font-mono">10%</span>
              </div>
            </div>
          </form>
        </main>

        {/* Right column */}
        <aside className="hidden min-h-0 border-l border-white/6 bg-[#090a0e] p-4 text-[12px] lg:block">
          <Row icon={<Monitor size={13} />} label="This computer" right={<span className="h-1.5 w-1.5 rounded-full bg-ok" />} />
          <Row icon={<GitBranch size={13} />} label="master" right={<span className="text-ink/45">{files ? `${files} uncommitted` : "clean"}</span>} />
          <Row icon={<Cpu size={13} />} label="Qwen3.8 27B" right={<span className="font-mono text-ink/45">262k</span>} />
          <div className="my-4 h-px bg-white/6" />
          <AnimatePresence>
            {files > 0 && (
              <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>
                <Row
                  icon={<FileText size={13} />}
                  label={
                    <>
                      1 file changed <span className="ml-1 inline-block h-1.5 w-1.5 rounded-full bg-ink/60" />
                    </>
                  }
                  right={
                    <span className="font-mono">
                      <span className="text-ok">+{plus}</span> <span className="text-bad">−{minus}</span>
                    </span>
                  }
                />
                <div className="mt-1 ml-6 font-mono text-[11px] text-ink/45">hello.ts</div>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </div>
  );
}

function TurnView({
  turn,
  ask,
  phase,
  view,
  setView,
}: {
  turn: Turn;
  ask: string;
  phase: Phase;
  view: "Before" | "Diff" | "After";
  setView: (v: "Before" | "Diff" | "After") => void;
}) {
  const started = phase !== "typing";
  const checked = phase === "checking" || phase === "done";
  return (
    <div className="mx-auto max-w-[620px]">
      {/* request */}
      <div className="flex flex-col items-end">
        <div className="max-w-[85%] rounded-xl bg-white/[0.07] px-3.5 py-2 text-ink">
          {ask}
          {phase === "typing" && <span className="caret ml-px inline-block h-3.5 w-px translate-y-0.5 bg-acc" />}
        </div>
        {started && (
          <div className="mt-1 flex gap-3 text-[11px] text-ink/35">
            <span>edit</span>
            <span>retry</span>
            <span>rewind</span>
          </div>
        )}
      </div>

      {started && (
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-2">
          <div className="flex items-center gap-2 text-ink/80">
            <Pencil size={12} className="text-amber" />
            Edit <span className="font-mono text-[12px]">{turn.file}</span>
            <ChevronDown size={12} className="text-ink/40" />
            <span className="ml-auto flex items-center gap-1 rounded-md border border-acc/25 bg-acc/10 px-2 py-0.5 text-[11px] text-acc">
              <RotateCcw size={10} /> Rewind to here
            </span>
          </div>

          <div className="mt-2 overflow-hidden rounded-lg border border-white/8 bg-[#0d0f14]/95">
            <div className="flex items-center justify-between border-b border-white/6 px-3 py-2">
              <span className="font-mono text-[12px] text-ink">{turn.file}</span>
              <span className="text-[11px] text-ink/40">{phase === "editing" ? "Editing…" : "Edited"}</span>
            </div>
            <div className="flex items-center gap-1 px-3 pt-2 text-[11px]">
              {(["Before", "Diff", "After"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`rounded px-2 py-1 transition-colors ${
                    view === v ? "bg-white/10 text-ink" : "text-ink/45 hover:text-ink/80"
                  }`}
                >
                  {v}
                </button>
              ))}
              <span className="ml-auto font-mono text-[10.5px] text-ink/35">
                1 region · +{turn.plus} −{turn.minus}
              </span>
            </div>
            <div className="overflow-x-auto px-3 py-2 font-mono text-[11.5px] leading-[1.75] [scrollbar-width:thin]">
              {view === "Diff"
                ? turn.diff.map((l, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.06 }}
                      className={`flex w-max min-w-full gap-3 rounded-sm px-1.5 whitespace-pre ${
                        l.sign === "+" ? "bg-ok/10 text-[#a7eec4]" : l.sign === "-" ? "bg-bad/10 text-[#ffb3b3]" : "text-ink/55"
                      }`}
                    >
                      <span className="w-3 text-right text-ink/25 select-none">{l.n}</span>
                      <span className="w-2 select-none">{l.sign === " " ? "" : l.sign}</span>
                      {l.code}
                    </motion.div>
                  ))
                : (view === "Before" ? turn.before : turn.after).map((code, i) => (
                    <div key={i} className="flex w-max min-w-full gap-3 px-1.5 whitespace-pre text-ink/70">
                      <span className="w-3 text-right text-ink/25 select-none">{i + 1}</span>
                      {code}
                    </div>
                  ))}
            </div>
            <div className="flex items-center justify-between border-t border-white/6 bg-black/20 px-3 py-1.5 text-[10.5px] text-ink/40">
              Edit applied · recorded diff
              <span className="rounded border border-white/10 px-2 py-0.5">Replay edit</span>
            </div>
          </div>

          {checked && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2.5 flex items-center gap-2 text-ink/75">
              <SquareTerminal size={12} className="text-ink/50" />
              Run <span className="font-mono text-[12px]">{turn.check}</span>
              <ChevronDown size={12} className="text-ink/40" />
              <span className="ml-auto flex items-center gap-1 font-mono text-[11px] text-ok">
                {phase === "done" ? (
                  <>
                    <Check size={11} /> {turn.ms}
                  </>
                ) : (
                  <span className="text-ink/40">running…</span>
                )}
              </span>
            </motion.div>
          )}

          {phase === "done" && (
            <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex gap-2.5">
              <div className="mt-0.5 flex-none">
                <Logo size={11} />
              </div>
              <div className="text-ink/90">
                <p>{turn.answer}</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-ink/80 marker:text-ink/40">
                  {turn.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 font-mono text-[10.5px] text-ink/40">
                  <span>qwen3.8-27b · {turn.ms === "29ms" ? "74ms" : "88ms"}</span>
                  <span>
                    1 file changed <span className="text-ok">+{turn.plus}</span> <span className="text-bad">−{turn.minus}</span>
                  </span>
                  <span className="text-ok">checks passed</span>
                  <span>hide steps</span>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}
    </div>
  );
}

function SideItem({ icon, label, kbd, strong }: { icon: ReactNode; label: string; kbd?: string; strong?: boolean }) {
  return (
    <div
      className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 ${
        strong ? "bg-white/[0.05] text-ink" : "text-ink/70"
      }`}
    >
      <span className="text-ink/60">{icon}</span>
      {label}
      {kbd && <span className="ml-auto font-mono text-[10.5px] text-ink/35">{kbd}</span>}
    </div>
  );
}

function Row({ icon, label, right }: { icon: ReactNode; label: ReactNode; right: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 py-1.5 text-ink/70">
      <span className="text-ink/45">{icon}</span>
      <span>{label}</span>
      <span className="ml-auto flex items-center">{right}</span>
    </div>
  );
}
