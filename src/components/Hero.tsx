import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { Pause, Play } from "lucide-react";
import { watchFilm } from "./Film";
import Install from "./Install";
import { asset, prefersReducedMotion, RELEASES, type RepoInfo } from "../lib";
import { useStage } from "../three/stage";

const ease = [0.2, 0.7, 0.2, 1] as const;

/** The steps of the film, in seconds. `focus` is the half of the window a phone moves in on. */
const steps = [
  { at: 0, focus: "chat", title: "You ask", text: "In plain words, with the page open beside the chat." },
  { at: 5.9, focus: "chat", title: "It shows the edit first", text: "Nothing is written until you allow it." },
  { at: 12.2, focus: "site", title: "It tries what it built", text: "It clicks the new button, then tells you what changed." },
];
const END = 20.2;

export default function Hero({ info }: { info: RepoInfo }) {
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const film = useRef<HTMLVideoElement>(null);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const float = useRef<HTMLDivElement>(null);
  const atTop = useInView(float), below = useInView(film, { amount: 0.3 });
  const seen = atTop || below;
  const [begun, setBegun] = useState(false);
  const [src, setSrc] = useState<string>();
  const focus = begun ? steps[i].focus : "site";
  const stage = useStage("hero", { focus });

  useEffect(() => {
    setSrc(asset(window.matchMedia("(max-width: 700px)").matches ? "run-s.mp4" : "run.mp4"));
    setPlay(!prefersReducedMotion());
  }, []);

  useEffect(() => {
    const v = film.current;
    if (!v || !src) return;
    if (play && seen) v.play().catch(() => setPlay(false));
    else v.pause();
  }, [play, seen, src]);

  /* The bars follow the film itself, so they can never drift from it. */
  const draw = useCallback(() => {
    const t = film.current?.currentTime ?? 0;
    const now = Math.max(0, steps.filter((s) => t >= s.at - 0.02).length - 1);
    setI(now);
    steps.forEach((s, n) => {
      const done = (t - s.at) / ((steps[n + 1]?.at ?? END) - s.at);
      const bar = bars.current[n];
      if (bar) bar.style.transform = `scaleX(${n === now ? Math.max(0.02, Math.min(1, done)) : 0})`;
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
    if (film.current) film.current.currentTime = steps[n].at + (play ? 0 : 4.9);
    setI(n);
  };

  return (
    <section id="top" data-field="#8badff" className="bg-work pb-20 sm:pb-28">
      <div className="wrap">
        <div className="grid grid-cols-1 items-center gap-y-12 pt-8 lg:min-h-[min(calc(100svh-68px),900px)] lg:grid-cols-[minmax(0,6.4fr)_minmax(0,5.6fr)] lg:pt-0 lg:pb-10">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }}>
            <h1 className="h1">A coding agent that runs on your machine and answers to you.</h1>
            <p className="mt-7 max-w-[29em] text-[19px] leading-[1.5]">
              Demesne reads your project, asks before it edits, and then tries the change to prove it works. Use a model on
              your own hardware or a plan you already pay for.
            </p>
            <div className="mt-8 max-w-[600px]">
              <Install />
              <p className="mt-3 text-sm">
                macOS on Apple silicon, and Linux.{" "}
                <a href={RELEASES} className="link">
                  {info.tag}
                </a>
                , MIT licensed.
              </p>
              <button onClick={watchFilm} className="group mt-6 inline-flex h-11 items-center gap-3 font-semibold">
                <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-ink transition-colors group-hover:bg-ink group-hover:text-white">
                  <Play size={14} fill="currentColor" className="ml-0.5" />
                </span>
                Watch the film, 39 seconds
              </button>
            </div>
          </motion.div>
          {/* The window starts here at an angle and settles into the film's place below as you scroll. */}
          <div ref={float} id="float" aria-hidden>
            <img src={asset("run-s.webp")} srcSet={`${asset("run-s.webp")} 1280w, ${asset("run.webp")} 2560w`} sizes="(max-width: 1024px) 92vw, 760px" width={2560} height={1600} alt="" fetchPriority="high" />
          </div>
        </div>

        <div className="mt-14 sm:mt-20">
          <div id="run" ref={stage} className="shot film window">
            <video
              ref={film}
              src={src}
              poster={asset("run.webp")}
              muted
              loop
              playsInline
              preload="auto"
              width={2560}
              height={1600}
              onPlaying={() => setBegun(true)}
              onSeeked={() => (setBegun(true), draw())}
              /* Until it plays, a phone sees the bright half. */
              data-focus={focus}
              aria-label="A real run in Demesne: someone asks to sort the worlds on an exhibition site by wind speed, approves the edit, and Demesne clicks the new button in its browser to check it"
            />
          </div>

          <div role="tablist" aria-label="The run, step by step" className="relative mt-9 grid grid-cols-1 items-start gap-x-8 gap-y-6 sm:grid-cols-3">
            {steps.map((s, n) => {
              const on = n === i;
              return (
                <button
                  key={s.title}
                  id={`run-${n}`}
                  role="tab"
                  aria-selected={on}
                  aria-controls="run"
                  tabIndex={on ? 0 : -1}
                  onClick={() => go(n)}
                  onKeyDown={(e) => {
                    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                    if (!d) return;
                    const to = (n + d + steps.length) % steps.length;
                    go(to);
                    document.getElementById(`run-${to}`)?.focus();
                  }}
                  className="group text-left"
                >
                  <span className="relative block h-[3px] overflow-hidden rounded-full bg-ink/20 transition-colors group-hover:bg-ink/40">
                    <span ref={(e) => void (bars.current[n] = e)} className="absolute inset-0 origin-left bg-ink" style={{ transform: "scaleX(0)" }} />
                  </span>
                  <span className={`mt-3.5 block text-lg font-semibold tracking-[-0.015em] transition-opacity ${on ? "" : "opacity-75 group-hover:opacity-100"}`}>{s.title}</span>
                  <span className={`mt-0.5 block text-[16px] leading-snug transition-opacity ${on ? "" : "opacity-75 group-hover:opacity-100"}`}>{s.text}</span>
                </button>
              );
            })}
          </div>
          <button onClick={() => setPlay(!play)} className="mt-5 inline-flex h-11 items-center gap-2 text-[15px] font-semibold">
            {play ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
            {play ? "Pause" : "Play the run"}
          </button>
        </div>
      </div>
    </section>
  );
}
