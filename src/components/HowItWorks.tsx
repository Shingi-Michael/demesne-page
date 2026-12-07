import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "motion/react";
import { ArrowRight, Pause, Play } from "lucide-react";
import Reveal, { SectionHead } from "./Reveal";
import Shot from "./Shot";
import { asset, doc, prefersReducedMotion } from "../lib";

const ease = [0.2, 0.7, 0.2, 1] as const;

/** How long the tour rests on a step before it moves on by itself. */
const DWELL = 6;

/**
 * Each step points at where it happens in the real screenshot.
 * `at` is [left, top, width, height] in percent of the picture.
 */
const steps: { n: string; title: string; text: string; at: [number, number, number, number] }[] = [
  {
    n: "01",
    title: "It reads first",
    text: "Before it touches anything, Demesne reads the project: the files, the scripts, how you check your work. Then the whole turn stays on one page.",
    at: [-1, -1, 102, 102],
  },
  {
    n: "02",
    title: "It asks before it writes",
    text: "When you are the one asking, it checks with you before it writes a file or runs a command. The mode it is working in sits in the composer.",
    at: [26.4, 85.3, 48.5, 11.6],
  },
  {
    n: "03",
    title: "Every edit is a diff",
    text: "Steps fold into one line while it works. Each edit opens its diff in place, with Before and After a click away.",
    at: [26.3, 20.6, 48.6, 41.6],
  },
  {
    n: "04",
    title: "It runs the check",
    text: "It finds the command that proves the change and runs it. The answer ends with one receipt line: model, time, files, checks.",
    at: [24, 62.6, 50.9, 21.2],
  },
  {
    n: "05",
    title: "Rewind any step",
    text: "Changed your mind halfway? Go back to any point in the turn and take it another way. Nothing is lost.",
    at: [60.6, 17.4, 14.2, 7.6],
  },
];

/**
 * How far the picture may move in toward a step. The screenshot is 2560 pixels wide, so the
 * limit is whatever keeps it sharp on this screen: a lot on a phone, a little on a wide desktop.
 */
function useZoomLimit(ref: React.RefObject<HTMLElement | null>) {
  const [limit, setLimit] = useState(1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      if (!w) return;
      const sharp = (2560 / (w * (window.devicePixelRatio || 1))) * 1.12;
      setLimit(Math.max(1, Math.min(sharp, w < 640 ? 2.3 : 1.45)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return limit;
}

/** Where the camera sits for a step: a scale, and a shift that keeps the picture filling its frame. */
function camera([l, t, w, h]: [number, number, number, number], limit: number) {
  if (w > 100) return { s: 1, x: 0, y: 0 };
  const s = Math.max(1, Math.min(86 / w, 80 / h, limit));
  const clamp = (v: number) => Math.min(0, Math.max(-(s - 1) * 100, v));
  return { s, x: clamp(50 - (l + w / 2) * s), y: clamp(50 - (t + h / 2) * s) };
}

export default function HowItWorks() {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(false);
  const [hover, setHover] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const seen = useInView(frame, { amount: 0.55 });
  const limit = useZoomLimit(frame);

  // The tour plays itself unless the reader asked for less motion.
  useEffect(() => setAuto(!prefersReducedMotion()), []);

  const step = steps[i];
  const cam = camera(step.at, limit);
  const playing = auto && seen && !hover;

  const pick = (n: number) => {
    setAuto(false);
    setI(n);
  };

  const onKey = (e: React.KeyboardEvent) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + steps.length) % steps.length;
    pick(n);
    document.getElementById(`turn-tab-${n}`)?.focus();
  };

  return (
    <section id="turn" className="mx-auto max-w-[1200px] scroll-mt-10 px-4 pt-36 pb-32 sm:px-6">
      <SectionHead
        eyebrow="How a turn works"
        lead="No mystery between your words and your files. Every step is on the page, in order, and you can step back through it."
      >
        Ask for a change. Watch it <span className="serif">read, edit and check.</span>
      </SectionHead>

      <Reveal delay={0.1} className="mt-14">
        <div
          role="tablist"
          aria-label="The steps of a turn"
          onKeyDown={onKey}
          className="mx-auto flex max-w-[420px] justify-center gap-2 sm:max-w-none sm:flex-wrap"
        >
          {steps.map((s, n) => {
            const on = n === i;
            return (
              <button
                key={s.n}
                id={`turn-tab-${n}`}
                role="tab"
                aria-selected={on}
                aria-controls="turn-panel"
                tabIndex={on ? 0 : -1}
                aria-label={`${s.n}. ${s.title}`}
                onClick={() => pick(n)}
                className={`relative min-h-[46px] flex-1 overflow-hidden rounded-full border px-2 text-[15px] font-medium transition-colors sm:flex-none sm:px-[18px] ${
                  on
                    ? "border-acc/50 text-ink"
                    : "border-white/10 text-mute hover:border-white/25 hover:text-ink"
                }`}
              >
                {on && (
                  <motion.span
                    layoutId="turn-tab"
                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-acc/[0.14]"
                  />
                )}
                {on && auto && (
                  <span
                    key={i}
                    aria-hidden
                    onAnimationEnd={() => setI((v) => (v + 1) % steps.length)}
                    className="tour-fill absolute inset-y-0 left-0 w-full origin-left bg-acc/[0.16]"
                    style={{ animationDuration: `${DWELL}s`, animationPlayState: playing ? "running" : "paused" }}
                  />
                )}
                <span className={`relative font-mono text-xs sm:mr-2.5 ${on ? "text-acc" : "text-dim"}`}>{s.n}</span>
                <span className="relative hidden sm:inline">{s.title}</span>
              </button>
            );
          })}
        </div>

        <div
          ref={frame}
          id="turn-panel"
          role="tabpanel"
          aria-labelledby={`turn-tab-${i}`}
          onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
          onPointerLeave={() => setHover(false)}
          className="mt-6"
        >
          <Shot>
            <div className="relative aspect-[16/10]">
              <motion.div
                initial={false}
                animate={{ x: `${cam.x}%`, y: `${cam.y}%`, scale: cam.s }}
                transition={{ duration: 0.9, ease }}
                style={{ transformOrigin: "0 0" }}
                className="absolute inset-0"
              >
                <img
                  src={asset("demesne-ask.webp")}
                  alt="A finished turn in Demesne: the request, the edit’s diff open in place, the check passed, the answer and one receipt line"
                  width={2560}
                  height={1600}
                  loading="lazy"
                  className="block h-full w-full"
                />
                {/* The spotlight: a lit box whose shadow dims everything around it */}
                <motion.div
                  aria-hidden
                  initial={false}
                  animate={{
                    left: `${step.at[0]}%`,
                    top: `${step.at[1]}%`,
                    width: `${step.at[2]}%`,
                    height: `${step.at[3]}%`,
                    opacity: step.at[2] > 100 ? 0 : 1,
                  }}
                  transition={{ duration: 0.75, ease }}
                  className="pointer-events-none absolute rounded-[10px] border-[1.5px] border-acc shadow-[0_0_0_3000px_rgba(5,6,10,0.62),0_0_36px_rgba(169,196,255,0.4)]"
                />
              </motion.div>

            </div>
          </Shot>
        </div>

        <div className="mx-auto mt-8 min-h-[150px] max-w-[640px] text-center sm:min-h-[128px]" aria-live="polite">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -8, filter: "blur(4px)" }}
              transition={{ duration: 0.28, ease }}
            >
              <h3 className="text-2xl font-semibold tracking-[-0.02em]">{step.title}</h3>
              <p className="mt-2.5 text-[17px] leading-relaxed text-mute">{step.text}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm">
          <button
            onClick={() => setAuto((a) => !a)}
            className="inline-flex items-center gap-2 text-mute transition-colors hover:text-ink"
          >
            {auto ? <Pause size={13} /> : <Play size={13} />}
            {auto ? "Pause the tour" : "Play the tour"}
          </button>
          <a href={doc("docs/commands.md")} className="group inline-flex items-center gap-1.5 text-acc hover:text-white">
            Commands and shortcuts
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
      </Reveal>
    </section>
  );
}
