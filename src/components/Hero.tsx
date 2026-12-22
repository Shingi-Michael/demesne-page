import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { Pause, Play } from "lucide-react";
import Install from "./Install";
import { asset, prefersReducedMotion, RELEASES, type RepoInfo } from "../lib";

const ease = [0.2, 0.7, 0.2, 1] as const;
const DWELL = 5.5;

/** One real run in the app, in the order it happened. */
const run = [
  { img: "run-1-read", title: "You ask, it reads", text: "It finds the cause in your code before it proposes anything.", alt: "A chat in Demesne: invoices dated Jan 31 come due in March, find out why, fix it and prove it. It has explored two steps and an edit is waiting" },
  { img: "run-2-approve", title: "It shows the edit first", text: "Nothing is written until you allow it.", alt: "Demesne waiting for approval, with the edit to due-date.ts shown as a red and green diff above Allow, Always and Deny" },
  { img: "run-3-test", title: "It runs your tests", text: "The command is on screen before it runs.", alt: "Demesne asking to run bun test after the edit" },
  { img: "run-4-done", title: "It tells you what was wrong", text: "The cause, the fix, and the check that passed.", alt: "The finished answer: Jan 31 plus one month rolled over to Mar 3, the fix picks the last day that exists, all four tests pass" },
];

export default function Hero({ info }: { info: RepoInfo }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const seen = useInView(stage, { amount: 0.35 });
  useEffect(() => setAuto(!prefersReducedMotion()), []);

  return (
    <section id="top" className="pt-14 pb-24 sm:pt-20 sm:pb-32">
      <div className="wrap">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
          <h1 className="h1 max-w-[13.5em]">A coding agent that runs on your machine and answers to you.</h1>
          <div className="mt-9 grid grid-cols-1 gap-x-16 gap-y-8 lg:mt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,640px)] lg:items-end">
            <p className="max-w-[31em] text-[19px] leading-[1.5] text-mute">
              Demesne reads your project, asks before it edits, and runs your tests to prove the change. Use a model on
              your own hardware or a plan you already pay for.
            </p>
            <div className="min-w-0">
              <Install />
              <p className="mt-3 text-sm text-mute">
                macOS on Apple silicon, and Linux.{" "}
                <a href={RELEASES} className="text-link underline-offset-4 hover:underline">
                  {info.tag}
                </a>
                , MIT licensed.
              </p>
            </div>
          </div>
        </motion.div>

        <motion.div
          ref={stage}
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.15, ease }}
          className="mt-14 sm:mt-16"
        >
          <div id="run" role="tabpanel" aria-labelledby={`run-${i}`} className="shot chat shadow-[0_50px_90px_-40px_rgba(11,15,23,0.65),0_8px_24px_-8px_rgba(11,15,23,0.3)]">
            <div className="film">
              {run.map((s, n) => (
                <img
                  key={s.img}
                  src={asset(`${s.img}.webp`)}
                  alt={n === i ? s.alt : ""}
                  aria-hidden={n !== i}
                  width={2560}
                  height={1600}
                  fetchPriority={n ? "auto" : "high"}
                  /* The next picture fades in over the last one, so the window itself never blinks. */
                  className="transition-opacity duration-500"
                  style={{ opacity: n <= i ? 1 : 0 }}
                />
              ))}
            </div>
          </div>

          <div role="tablist" aria-label="One run, step by step" className="relative mt-10 grid grid-cols-2 items-start gap-x-5 gap-y-6 lg:grid-cols-4">
            {run.map((s, n) => {
              const on = n === i;
              return (
                <button
                  key={s.img}
                  id={`run-${n}`}
                  role="tab"
                  aria-selected={on}
                  aria-controls="run"
                  tabIndex={on ? 0 : -1}
                  onClick={() => (setAuto(false), setI(n))}
                  onKeyDown={(e) => {
                    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                    if (!d) return;
                    const to = (n + d + run.length) % run.length;
                    setAuto(false);
                    setI(to);
                    document.getElementById(`run-${to}`)?.focus();
                  }}
                  className="group text-left"
                >
                  <span className="relative block h-[3px] overflow-hidden rounded-full bg-[#bcc6d4]">
                    {on && (
                      <span
                        key={`${i}-${auto}`}
                        className={`absolute inset-0 bg-ink ${auto ? "fill" : ""}`}
                        style={auto ? { animationDuration: `${DWELL}s`, animationPlayState: seen ? "running" : "paused" } : undefined}
                        onAnimationEnd={() => setI((v) => (v + 1) % run.length)}
                      />
                    )}
                  </span>
                  <span className={`mt-3.5 block font-semibold transition-colors ${on ? "text-ink" : "text-mute group-hover:text-ink"}`}>{s.title}</span>
                  <span className="mt-0.5 block text-[15px] leading-snug text-mute">{s.text}</span>
                </button>
              );
            })}
          </div>
          <button onClick={() => setAuto(!auto)} className="mt-6 inline-flex h-11 items-center gap-2 text-sm font-medium text-mute transition-colors hover:text-ink">
            {auto ? <Pause size={14} /> : <Play size={14} />}
            {auto ? "Pause" : "Play the run"}
          </button>
        </motion.div>
      </div>
    </section>
  );
}
