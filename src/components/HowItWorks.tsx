import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Reveal from "./Reveal";
import { doc } from "../lib";

const steps = [
  {
    n: "01",
    title: "It reads first",
    text: "Before it touches anything, Demesne reads the project: the files, the scripts, how you check your work. The first change already fits.",
    code: ["Read  package.json", "Read  src/hello.ts", "Read  src/hello.test.ts", "Found bun run check"],
  },
  {
    n: "02",
    title: "It asks before it writes",
    text: "When you’re the one asking, it checks with you before it writes a file or runs a command. Your settings decide what it may do alone.",
    code: ["Edit src/hello.ts?", "", "  [ Allow ]  [ Don’t edit ]", "", "Asks about: files and commands"],
  },
  {
    n: "03",
    title: "Every edit is a diff",
    text: "Steps fold into one line while it works. Each edit opens its diff in place, with Before and After a click away.",
    code: ["hello.ts                 +1 −1", "", "- export const greeting = 'Hello';", "+ export const greeting =", "+   process.env.GREETING ?? 'Hello';"],
  },
  {
    n: "04",
    title: "It runs the check",
    text: "It finds the command that proves the change and runs it. The answer ends with one receipt line: model, time, files, checks.",
    code: ["$ bun run check", "✓ typecheck   12ms", "✓ test        17ms", "", "qwen3.8-27b · 74ms · 1 file · checks passed"],
  },
  {
    n: "05",
    title: "Rewind any step",
    text: "Changed your mind halfway? Go back to any point in the turn and take it another way. Nothing is lost.",
    code: ["Rewind to here", "", "  ● Read     src/hello.ts", "  ● Edit     hello.ts      ← here", "  ○ Run      bun run check"],
  },
];

export default function HowItWorks() {
  const [open, setOpen] = useState(0);

  return (
    <section id="turn" className="mx-auto max-w-[1200px] scroll-mt-12 px-6 py-32">
      <div className="grid gap-16 lg:grid-cols-[5fr_7fr]">
        <Reveal className="lg:sticky lg:top-24 lg:self-start">
          <p className="font-mono text-xs text-ring">How a turn works</p>
          <h2 className="mt-5 max-w-[12ch] text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.035em]">
            Ask for a change. Watch it read, edit and check.
          </h2>
          <p className="mt-6 max-w-md leading-relaxed text-ink/60">
            No mystery between your words and your files. Every step it takes is on the page, in order, and you can
            step back through it.
          </p>
          <a href={doc("docs/commands.md")} className="mt-8 inline-block font-mono text-xs text-acc hover:underline">
            Commands and shortcuts →
          </a>
        </Reveal>

        <Reveal delay={0.1}>
          <ol className="border-t border-white/10">
            {steps.map((s, i) => {
              const on = i === open;
              return (
                <li key={s.n} className="border-b border-white/10">
                  <button
                    onClick={() => setOpen(i)}
                    aria-expanded={on}
                    className="group flex w-full items-baseline gap-6 py-6 text-left"
                  >
                    <span className={`font-mono text-xs transition-colors ${on ? "text-acc" : "text-ink/35"}`}>{s.n}</span>
                    <span
                      className={`text-[clamp(1.25rem,2.2vw,1.65rem)] font-medium tracking-tight transition-colors ${
                        on ? "text-ink" : "text-ink/45 group-hover:text-ink/80"
                      }`}
                    >
                      {s.title}
                    </span>
                    <span className={`ml-auto font-mono text-sm transition-transform ${on ? "rotate-45 text-acc" : "text-ink/30"}`}>+</span>
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="grid gap-6 pb-8 pl-[calc(1.5rem+2ch)] sm:grid-cols-2">
                          <p className="leading-relaxed text-ink/60">{s.text}</p>
                          <pre className="overflow-x-auto rounded-md border border-white/8 bg-panel px-4 py-3 font-mono text-[11.5px] leading-[1.8] text-lav/85">
                            {s.code.map((l, k) => (
                              <div
                                key={k}
                                className={
                                  l.startsWith("+") || l.startsWith("✓")
                                    ? "text-ok"
                                    : l.startsWith("-")
                                      ? "text-bad"
                                      : l.includes("?")
                                        ? "text-amber"
                                        : ""
                                }
                              >
                                {l || "\u00a0"}
                              </div>
                            ))}
                          </pre>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
