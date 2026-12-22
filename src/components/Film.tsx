import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { Play, X } from "lucide-react";
import { asset, prefersReducedMotion } from "../lib";

/** The film's own fields, in beats of 0.6 s, so the top bar changes colour with it. From film/film.ts, which opens four beats before beat 0. */
const BEAT = 0.6, START = -4;
const cues: [number, string][] = [
  [-4, "#6fa9c9"], [-3, "#dba46d"], [-2, "#5f7bff"], [-1, "#e3cdb5"], [0, "#8f93cf"], [1, "#c9965a"], [2, "#a184cc"], [3, "#e3566b"],
  [4, "#8badff"], [12, "#ffc21a"], [24, "#c9b5ff"], [36, "#dba46d"], [37, "#c9965a"], [38, "#9cc0dd"], [40, "#5bd88f"], [44, "#8badff"], [46.5, "#ffc21a"],
  [49, "#5bd88f"], [52, "#ff8272"], [58, "#a3dcc6"], [60, "#ffcf5c"], [62, "#bd93f9"], [63, "#fabd2f"], [64, "#88c0d0"], [65, "#f5c2e7"],
  [66, "#7aa2f7"], [67, "#c9d4f5"], [68, "#0a4f37"], [72, "#2340e8"],
];
const LABEL = "The Demesne film: you ask for something, it asks before it edits, then it checks its own work. Three jobs at once, a look at a design before it’s built, any theme. Your machine, your model.";
const small = () => matchMedia("(max-width: 700px)").matches;
const source = () => asset(small() ? "film-s.mp4" : "film.mp4");

/** Opens the film over the page, from the start and with sound. */
export function watchFilm() {
  const box = document.getElementById("film-player") as HTMLDialogElement | null, v = box?.querySelector("video");
  if (!box || !v) return;
  if (!v.src) v.src = source();
  v.currentTime = 0;
  box.showModal();
  v.play().catch(() => {});
}

export function FilmPlayer() {
  const box = useRef<HTMLDialogElement>(null);
  return (
    <dialog
      ref={box}
      id="film-player"
      aria-label="The Demesne film"
      onClose={() => box.current?.querySelector("video")?.pause()}
      onClick={(e) => e.target === box.current && box.current.close()}
    >
      <video controls playsInline preload="none" poster={asset("film.webp")} width={1920} height={1080} aria-label={LABEL} />
      <button onClick={() => box.current?.close()} aria-label="Close the film" className="absolute top-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-ink/70 text-white transition-colors hover:bg-ink">
        <X size={20} />
      </button>
    </dialog>
  );
}

/** The film across the whole page. It plays through once without sound and stops on the footer's colour. */
export default function Film() {
  const section = useRef<HTMLElement>(null), film = useRef<HTMLVideoElement>(null);
  const near = useInView(section, { margin: "600px", once: true }), seen = useInView(section, { amount: 0.45 });
  const [src, setSrc] = useState<string>();
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (near && !prefersReducedMotion()) setSrc(source());
  }, [near]);
  useEffect(() => {
    const v = film.current;
    if (!v || !src) return;
    if (seen && !v.ended) v.play().catch(() => {});
    else v.pause();
  }, [seen, src]);

  const tint = () => {
    const el = section.current!, b = film.current!.currentTime / BEAT + START, field = cues.filter((c) => c[0] <= b + 0.05).pop()![1];
    if (el.dataset.field === field) return;
    if (field === "#0a4f37" || field === "#2340e8") el.dataset.dark = "";
    else delete el.dataset.dark;
    el.dataset.field = field;
  };

  return (
    <section ref={section} id="film" data-field="#6fa9c9" className="relative bg-cobalt">
      <video
        ref={film} src={src} poster={asset("film.webp")} muted playsInline preload="auto" width={1920} height={1080} onTimeUpdate={tint} onEnded={() => setDone(true)} aria-label={LABEL}
        // Browsers decode the blue a shade off the footer's, so the last frame fades into the real one.
        className={`block h-auto w-full ${done ? "mask-[linear-gradient(transparent,#000_25%,#000_80%,transparent)]" : ""}`}
      />
      <button
        onClick={() => (film.current?.pause(), watchFilm())}
        className="absolute right-4 bottom-4 inline-flex h-12 items-center gap-2.5 rounded-[10px] bg-ink px-5 font-semibold text-white transition-transform hover:-translate-y-0.5 active:translate-y-0 sm:right-8 sm:bottom-8"
      >
        <Play size={15} fill="currentColor" />
        Play with sound
      </button>
    </section>
  );
}
