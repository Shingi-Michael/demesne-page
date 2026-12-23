import { useCallback, useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { Pause, Play } from "lucide-react";
import { asset, narrow, prefersReducedMotion } from "../lib";

/** The steps of this scene of the film, in its own seconds. */
const steps = [
  { at: 0, title: "You ask", text: "In plain words, with the page open beside the chat." },
  { at: 2.35, title: "It shows the change first", text: "Nothing is written until you allow it." },
  { at: 6.6, title: "It tries what it built", text: "It clicks the new button, then tells you what changed." },
];
const END = 12;

export default function Run() {
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const [phone] = useState(narrow);
  const film = useRef<HTMLVideoElement>(null), bars = useRef<(HTMLSpanElement | null)[]>([]);
  const seen = useInView(film, { amount: 0.35 }), near = useInView(film, { margin: "1200px", once: true });
  useEffect(() => setPlay(!prefersReducedMotion()), []);
  useEffect(() => {
    const v = film.current;
    if (!v || !near) return;
    if (play && seen) v.play().catch(() => setPlay(false));
    else v.pause();
  }, [play, seen, near]);

  /* The bars follow the film itself, so they can never drift from it. */
  const draw = useCallback(() => {
    const t = film.current?.currentTime ?? 0, now = Math.max(0, steps.filter((s) => t >= s.at - 0.02).length - 1);
    setI(now);
    steps.forEach((s, n) => {
      const done = clampTo((t - s.at) / ((steps[n + 1]?.at ?? END) - s.at));
      if (bars.current[n]) bars.current[n]!.style.transform = `scaleX(${n === now ? Math.max(0.02, done) : n < now ? 1 : 0})`;
    });
  }, []);
  useEffect(() => {
    if (!play || !seen) return draw();
    let id = requestAnimationFrame(function tick() {
      draw();
      id = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(id);
  }, [play, seen, draw]);

  const go = (n: number) => {
    if (film.current) film.current.currentTime = steps[n].at + (play ? 0.05 : 2.6);
    setI(n);
  };
  return (
    <section id="run">
      <div className="scene">
        <video
          ref={film} src={near ? asset(phone ? "run-s.mp4" : "run.mp4") : undefined} poster={asset(phone ? "run-s.webp" : "run.webp")} muted loop playsInline preload="auto"
          width={phone ? 900 : 2560} height={phone ? 1124 : 1440} onSeeked={draw}
          aria-label="A real run in Demesne: someone asks to sort the worlds on an exhibition site by wind speed, approves the change, and Demesne clicks the new button in its browser to check it"
        />
      </div>
      <div className="wrap mt-6 sm:mt-10">
        <div role="tablist" aria-label="The run, step by step" className="grid grid-cols-1 gap-x-8 gap-y-6 sm:grid-cols-3">
          {steps.map((s, n) => (
            <button
              key={s.title} id={`run-${n}`} role="tab" aria-selected={n === i} tabIndex={n === i ? 0 : -1} onClick={() => go(n)}
              onKeyDown={(e) => {
                const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                if (!d) return;
                const to = (n + d + steps.length) % steps.length;
                go(to);
                document.getElementById(`run-${to}`)?.focus();
              }}
              className="group text-left"
            >
              <span className="relative block h-[2px] overflow-hidden bg-white/20">
                <span ref={(e) => void (bars.current[n] = e)} className="absolute inset-0 origin-left bg-paper" style={{ transform: "scaleX(0)" }} />
              </span>
              <span className={`mt-4 block text-[1.35rem] leading-tight font-semibold tracking-[-0.03em] transition-colors ${n === i ? "" : "text-paper/65 group-hover:text-paper"}`}>{s.title}</span>
              <span className="mt-1.5 block leading-snug text-mute">{s.text}</span>
            </button>
          ))}
        </div>
        <button onClick={() => setPlay(!play)} className="mt-5 inline-flex h-11 items-center gap-2 text-[15px] text-mute transition-colors hover:text-paper">
          {play ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
          {play ? "Pause" : "Play"}
        </button>
      </div>
    </section>
  );
}
const clampTo = (x: number) => Math.max(0, Math.min(1, x));
