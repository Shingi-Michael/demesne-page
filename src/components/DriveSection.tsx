import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, CircleHelp, GitBranch, GitPullRequest, Loader2, Play, Trash2, Undo2, Wrench } from "lucide-react";
import Reveal, { Eyebrow } from "./Reveal";
import { doc, prefersReducedMotion, sleep, spot } from "../lib";

type Idea = { id: number; kind: "fix" | "question"; title: string; check: string; note: string };

const ideas: Idea[] = [
  { id: 1, kind: "fix", title: "Handle an empty name in greet()", check: "bun test greet.test.ts", note: "found a TODO in hello.ts" },
  { id: 2, kind: "fix", title: "Move the greeting text into config", check: "bun run typecheck", note: "two files hard-code it" },
  { id: 3, kind: "question", title: "Why is the check slow on CI?", check: "answers in a chat, no branch", note: "last 5 runs over 4 min" },
];

const stages = [
  "Created worktree drive/handle-empty-name",
  "Edited hello.ts, greet.test.ts",
  "Ran the check",
];

type State = { id: number; step: number; outcome?: "applied" | "pr" | "discarded" } | null;

export default function DriveSection() {
  const [run, setRun] = useState<State>(null);

  useEffect(() => {
    if (!run || run.outcome || run.step >= stages.length) return;
    let dead = false;
    sleep(prefersReducedMotion() ? 0 : 1100).then(() => !dead && setRun((r) => r && { ...r, step: r.step + 1 }));
    return () => {
      dead = true;
    };
  }, [run]);

  const current = ideas.find((i) => i.id === run?.id);
  const branch = current ? `drive/${current.title.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "").slice(0, 28)}` : "";
  const finished = run && run.step >= stages.length;

  return (
    <section id="drive" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-32">
      <div aria-hidden className="absolute top-40 right-0 -z-10 h-96 w-96 rounded-full bg-pink/[0.06] blur-[120px]" />
      <div className="grid items-start gap-14 lg:grid-cols-[7fr_5fr]">
        <Reveal className="order-2 min-w-0 lg:order-1">
          <div className="rounded-2xl border border-white/10 bg-panel/90 p-2 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)] backdrop-blur">
            <div className="flex items-center justify-between px-4 pt-3 pb-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-acc/15 text-acc">
                  <span className="h-1.5 w-1.5 rounded-full bg-acc" />
                </span>
                Three things I could do next
              </div>
              <span className="hidden text-xs text-ink/45 sm:inline">read 4 checks, 2 PRs, 1 TODO</span>
            </div>

            <div className="space-y-1.5 p-1.5">
              {ideas.map((idea) => {
                const isRun = run?.id === idea.id;
                const busy = run && !finished && !run.outcome;
                return (
                  <div
                    key={idea.id}
                    onMouseMove={spot}
                    className={`spot rounded-xl border p-4 transition-colors duration-200 ${
                      isRun ? "border-acc/40 bg-acc/[0.05]" : "border-white/6 bg-white/[0.02] hover:border-white/14"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`mt-0.5 ${idea.kind === "fix" ? "text-acc" : "text-pink"}`}>
                        {idea.kind === "fix" ? <Wrench size={15} /> : <CircleHelp size={15} />}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="font-medium">{idea.title}</div>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-ink/50">
                          <span>check:</span>
                          <code className="rounded bg-white/6 px-1.5 py-0.5 font-mono text-[11px] text-lav">{idea.check}</code>
                          <span>· {idea.note}</span>
                        </div>
                      </div>
                      {idea.kind === "fix" && !isRun && (
                        <button
                          onClick={() => setRun({ id: idea.id, step: 0 })}
                          disabled={!!busy}
                          className="flex flex-none items-center gap-1.5 rounded-lg border border-acc/30 bg-acc/10 px-3 py-1.5 text-xs text-acc transition hover:bg-acc/20 disabled:opacity-40"
                        >
                          <Play size={11} /> Run it
                        </button>
                      )}
                    </div>

                    <AnimatePresence>
                      {isRun && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-4 ml-7 space-y-2 border-l border-white/8 pl-4">
                            {stages.map((s, i) => {
                              const done = run!.step > i;
                              const now = run!.step === i;
                              const label = i === 0 ? `Created worktree ${branch}` : i === 2 ? `Ran ${idea.check}` : s;
                              return (
                                <div
                                  key={s}
                                  className={`flex items-center gap-2 text-xs transition-opacity ${done || now ? "opacity-100" : "opacity-30"}`}
                                >
                                  {done ? (
                                    <Check size={12} className="text-ok" />
                                  ) : now ? (
                                    <Loader2 size={12} className="animate-spin text-acc" />
                                  ) : (
                                    <span className="h-3 w-3 rounded-full border border-white/20" />
                                  )}
                                  <span className={i === 0 ? "font-mono text-[11px]" : ""}>{label}</span>
                                  {i === 2 && done && <span className="text-ok">passed</span>}
                                </div>
                              );
                            })}
                          </div>

                          {finished && !run!.outcome && (
                            <motion.div
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              className="mt-4 ml-7 flex flex-wrap items-center gap-2"
                            >
                              <span className="mr-1 text-xs text-ink/55">Ready for you:</span>
                              <Outcome icon={<Check size={12} />} onClick={() => setRun({ ...run!, outcome: "applied" })} primary>
                                Apply to main
                              </Outcome>
                              <Outcome icon={<GitPullRequest size={12} />} onClick={() => setRun({ ...run!, outcome: "pr" })}>
                                Open a PR
                              </Outcome>
                              <Outcome icon={<Trash2 size={12} />} onClick={() => setRun({ ...run!, outcome: "discarded" })}>
                                Discard
                              </Outcome>
                            </motion.div>
                          )}

                          {run!.outcome && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="mt-4 ml-7 flex items-center gap-3 text-xs"
                            >
                              <span className={run!.outcome === "discarded" ? "text-ink/60" : "text-ok"}>
                                {run!.outcome === "applied" && "Applied to your checkout. The branch is cleaned up."}
                                {run!.outcome === "pr" && "Asked to push and open a PR. Publishing still needs your OK."}
                                {run!.outcome === "discarded" && "Discarded. Your checkout was never touched."}
                              </span>
                              <button onClick={() => setRun(null)} className="flex items-center gap-1 text-ink/50 hover:text-ink">
                                <Undo2 size={12} /> Start over
                              </button>
                            </motion.div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
            <div className="flex items-center gap-2 px-4 pt-2 pb-3 text-xs text-ink/45">
              <GitBranch size={12} /> Each run gets its own git worktree. Your checkout stays as you left it.
            </div>
          </div>
        </Reveal>

        <div className="order-1 min-w-0 lg:order-2 lg:pt-10">
          <Reveal>
            <Eyebrow>Drive</Eyebrow>
            <h2 className="text-4xl leading-[1.08] font-semibold tracking-[-0.03em] sm:text-5xl">
              Keeps working after you close the window.
            </h2>
            <p className="mt-5 leading-relaxed text-ink/60">
              Drive reads failing checks, open PRs and unfinished work, suggests what to do next, and runs it in its
              own branch while you’re away. When you’re back, you apply it, open a PR or throw it away.
            </p>
            <p className="mt-4 text-sm text-ink/50">Press <span className="text-acc">Run it</span> on one of the ideas.</p>
            <a href={doc("docs/agent-drive.md")} className="mt-8 inline-block text-sm text-acc hover:underline">
              How Drive works →
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Outcome({
  children,
  icon,
  onClick,
  primary,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  onClick: () => void;
  primary?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition ${
        primary
          ? "bg-acc font-medium text-[#0a0d18] hover:bg-[#c3d5ff]"
          : "border border-white/12 text-ink/80 hover:border-white/30 hover:text-ink"
      }`}
    >
      {icon}
      {children}
    </button>
  );
}
