import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { Play, X } from "lucide-react";
import { asset, prefersReducedMotion } from "../lib";

/** The film's own fields, in beats of 0.6 s, so the top bar changes colour with it. From film/film.ts, which opens four beats before beat 0. */
const BEAT = 0.6, START = -4;
const cues: [number, string][] = [
  [-4, "#557d94"], [-3, "#5d4a48"], [-2, "#333739"], [-1, "#a3641d"], [0, "#4b4c57"], [1, "#786655"], [2, "#9c9794"], [3, "#010101"],
  [4, "#1b1b1f"], [12, "#0f1017"], [36, "#141416"], [48, "#6c635c"], [52, "#0f1017"], [63, "#515765"], [65, "#695c5c"], [67, "#9f8869"],
  [69.5, "#b2afae"], [70.7, "#685c51"], [71.4, "#04060b"],
];
/** The light pictures. Over every other one the top bar's words are white. */
const light = ["#9c9794", "#9f8869", "#b2afae"];
const LABEL = "The Demesne film, with music and no words: pictures of planets, then the app in its dark theme. You ask for a site about storms on other planets. It shows a change and waits for your yes, then tries the page itself. You ask Foundry for a poster, an app and something to play with, and it makes all three: posters, phones that turn from world to world, and Jupiter’s clouds, which swirl under your hand. Three jobs run at once, three pages come back. Then a ringed planet passes in front of the last page, draws away into space, swings round to draw the d and comes to rest as its full stop.";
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

/** The film across the whole page. It plays through once, muted, and stops on its last frame. */
export default function Film() {
  const section = useRef<HTMLElement>(null), film = useRef<HTMLVideoElement>(null);
  const near = useInView(section, { margin: "600px", once: true }), seen = useInView(section, { amount: 0.45 });
  const [src, setSrc] = useState<string>();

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
    if (!light.includes(field)) el.dataset.dark = "";
    else delete el.dataset.dark;
    el.dataset.field = field;
  };

  return (
    <section ref={section} id="film" data-field="#557d94" data-dark className="relative bg-[#04060b]">
      <video
        ref={film} src={src} poster={asset("film.webp")} muted playsInline preload="auto" width={1920} height={1080} onTimeUpdate={tint} aria-label={LABEL}
        className="block h-auto w-full"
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
