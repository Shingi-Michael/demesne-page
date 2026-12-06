import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { Check, ChevronRight, FileCode2, Loader2, Play, RotateCcw, ShieldCheck, Terminal } from "lucide-react";
import Logo from "./Logo";
import { prefersReducedMotion, sleep } from "../lib";

/**
 * A replay of a real Demesne turn (the scripted demo the README screenshots come from):
 * the request types in, it reads, asks before it writes, shows the diff, runs the check.
 */

const PROMPT = "Make the greeting configurable and check it";

type Phase = "idle" | "typing" | "read" | "ask" | "edit" | "check" | "done";
const order: Phase[] = ["idle", "typing", "read", "ask", "edit", "check", "done"];
const at = (p: Phase, q: Phase) => order.indexOf(p) >= order.indexOf(q);

const diff: { sign: " " | "+" | "-"; text: string; n: number }[] = [
  { sign: "-", n: 1, text: "export const greeting = 'Hello';" },
  { sign: "+", n: 1, text: "export const greeting = process.env.GREETING ?? 'Hello';" },
  { sign: " ", n: 2, text: "" },
  { sign: " ", n: 3, text: "// TODO: greet() returns 'Hello, !'" },
  { sign: " ", n: 4, text: "export const greet = (name: string) => `${greeting}, ${name}!`;" },
];

export default function AskDemo() {
  const box = useRef<HTMLDivElement>(null);
  const inView = useInView(box, { once: true, amount: 0.45 });
  const [phase, setPhase] = useState<Phase>("idle");
  const [typed, setTyped] = useState("");
  const [run, setRun] = useState(0);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const waiter = useRef<((ok: boolean) => void) | null>(null);

  useEffect(() => {
    if (!inView) return;
    let dead = false;
    const reduce = prefersReducedMotion();
    (async () => {
      setTyped("");
      setAllowed(null);
      setPhase("typing");
      if (reduce) setTyped(PROMPT);
      else
        for (let i = 1; i <= PROMPT.length && !dead; i++) {
          setTyped(PROMPT.slice(0, i));
          await sleep(28 + Math.random() * 40);
        }
      await sleep(450);
      if (dead) return;
      setPhase("read");
      await sleep(1100);
      if (dead) return;
      setPhase("ask");
      // Wait for the visitor to allow, or allow on their behalf after a pause.
      const ok = await Promise.race([
        new Promise<boolean>((r) => (waiter.current = r)),
        sleep(4200).then(() => true),
      ]);
      waiter.current = null;
      if (dead) return;
      setAllowed(ok);
      if (!ok) return;
      setPhase("edit");
      await sleep(1300);
      if (dead) return;
      setPhase("check");
      await sleep(1500);
      if (dead) return;
      setPhase("done");
    })();
    return () => {
      dead = true;
    };
  }, [inView, run]);

  const answer = (ok: boolean) => waiter.current?.(ok);

  return (
    <div ref={box} className="relative">
      <div aria-hidden className="absolute -inset-8 -z-10 rounded-[40px] bg-acc/10 blur-3xl" />
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-panel/95 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] backdrop-blur">
        {/* window bar */}
        <div className="flex items-center gap-2 border-b border-white/8 px-4 py-3">
          <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
          <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
          <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          <div className="ml-4 flex items-center gap-2 rounded-md bg-white/[0.05] px-3 py-1 text-xs text-ink/70">
            <span className="h-1.5 w-1.5 rounded-full bg-acc" /> Make the greeting configurable
          </div>
          <div className="ml-auto hidden items-center gap-2 font-mono text-[11px] text-ink/45 sm:flex">
            greeter · main
          </div>
        </div>

        <div className="min-h-[470px] space-y-4 p-5 text-sm sm:p-6">
          {/* the ask */}
          <div className="flex justify-end">
            <div className="max-w-[85%] rounded-2xl rounded-br-md bg-white/[0.07] px-4 py-2.5 text-ink">
              {typed || <span className="text-ink/35">Ask about this project…</span>}
              {phase === "typing" && (
                <motion.span
                  animate={{ opacity: [1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.8, repeatType: "reverse" }}
                  className="ml-0.5 inline-block h-4 w-[2px] translate-y-[3px] bg-acc"
                />
              )}
            </div>
          </div>

          <AnimatePresence>
            {at(phase, "read") && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3">
                <div className="mt-0.5 flex-none">
                  <Logo size={16} />
                </div>
                <div className="min-w-0 flex-1 space-y-3">
                  <Step
                    icon={<FileCode2 size={13} />}
                    label="Read src/hello.ts, package.json"
                    busy={phase === "read"}
                  />

                  {at(phase, "ask") && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`rounded-xl border p-3.5 transition-colors ${
                        phase === "ask" ? "border-amber/40 bg-amber/[0.06]" : "border-white/8 bg-white/[0.02]"
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <ShieldCheck size={14} className={phase === "ask" ? "text-amber" : "text-ink/50"} />
                        <span className="text-ink/85">
                          Edit <code className="rounded bg-white/8 px-1 font-mono text-[12px]">src/hello.ts</code>?
                        </span>
                        {phase === "ask" ? (
                          <div className="ml-auto flex gap-2">
                            <button
                              onClick={() => answer(false)}
                              className="rounded-md border border-white/12 px-2.5 py-1 text-xs text-ink/75 transition hover:border-white/30 hover:text-ink"
                            >
                              Don't edit
                            </button>
                            <button
                              onClick={() => answer(true)}
                              className="rounded-md bg-acc px-2.5 py-1 text-xs font-medium text-[#0a0d18] transition hover:bg-[#c3d5ff]"
                            >
                              Allow edit
                            </button>
                          </div>
                        ) : (
                          <span className={`ml-auto text-xs ${allowed ? "text-ok" : "text-bad"}`}>
                            {allowed ? "Allowed" : "Declined"}
                          </span>
                        )}
                      </div>
                      {phase === "ask" && (
                        <p className="mt-2 text-xs text-ink/50">
                          It asks before it writes a file or runs a command. Try it.
                        </p>
                      )}
                      {allowed === false && (
                        <p className="mt-2 text-xs text-ink/60">
                          Nothing was written. Demesne stops and waits for what you'd like instead.
                        </p>
                      )}
                    </motion.div>
                  )}

                  {at(phase, "edit") && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      transition={{ duration: 0.35 }}
                      className="overflow-hidden rounded-xl border border-white/8 bg-[#07080d]"
                    >
                      <div className="flex items-center justify-between border-b border-white/6 px-3.5 py-2 text-xs">
                        <span className="font-mono text-ink/80">hello.ts</span>
                        <span className="font-mono">
                          <span className="text-ok">+1</span> <span className="text-bad">−1</span>
                        </span>
                      </div>
                      <div className="overflow-x-auto py-1.5 font-mono text-[12px] leading-6 [scrollbar-width:thin]">
                        {diff.map((l, i) => (
                          <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -6 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.15 + i * 0.07 }}
                            className={`flex w-max min-w-full gap-3 px-3.5 whitespace-pre ${
                              l.sign === "+" ? "bg-ok/10 text-[#b9f3d0]" : l.sign === "-" ? "bg-bad/10 text-[#ffc4c4]" : "text-ink/55"
                            }`}
                          >
                            <span className="w-4 text-right text-ink/30 select-none">{l.n}</span>
                            <span className="w-2 select-none">{l.sign}</span>
                            <span>{l.text}</span>
                          </motion.div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {at(phase, "check") && (
                    <Step icon={<Terminal size={13} />} label="Run bun run check" busy={phase === "check"} />
                  )}

                  {phase === "done" && (
                    <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
                      <p className="leading-relaxed text-ink/85">
                        The greeting now reads <Code>GREETING</Code> from the environment and falls back to{" "}
                        <Code>Hello</Code>.
                      </p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink/50">
                        <span>Qwen3.6 27B · 14s</span>
                        <span>1 file changed <span className="text-ok">+1</span> <span className="text-bad">−1</span></span>
                        <span className="flex items-center gap-1 text-ok">
                          <Check size={12} /> checks passed
                        </span>
                      </div>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between border-t border-white/8 px-5 py-3 text-xs text-ink/50">
          <span className="flex items-center gap-2">
            <span className="rounded bg-amber/15 px-1.5 py-0.5 font-medium text-amber">Auto</span>
            <span className="hidden sm:inline">Asks before it writes · runs on your machine</span>
          </span>
          <button
            onClick={() => setRun((r) => r + 1)}
            disabled={!(phase === "done" || allowed === false)}
            className="flex items-center gap-1.5 rounded-md px-2 py-1 transition hover:bg-white/5 hover:text-ink disabled:pointer-events-none disabled:opacity-0"
          >
            {phase === "idle" ? <Play size={12} /> : <RotateCcw size={12} />} Replay the turn
          </button>
        </div>
      </div>
    </div>
  );
}

function Step({ icon, label, busy }: { icon: React.ReactNode; label: string; busy: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2 text-[13px] text-ink/60"
    >
      <span className="text-acc">{icon}</span>
      <span>{label}</span>
      {busy ? (
        <Loader2 size={13} className="animate-spin text-ink/40" />
      ) : (
        <ChevronRight size={13} className="text-ink/30" />
      )}
    </motion.div>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded bg-white/8 px-1.5 py-0.5 font-mono text-[12px] text-lav">{children}</code>;
}
