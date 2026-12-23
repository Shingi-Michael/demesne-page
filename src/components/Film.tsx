import { useRef } from "react";
import { X } from "lucide-react";
import { asset, narrow } from "../lib";

const LABEL = "The Demesne film, with music and no words: pictures of planets, then the app in its dark theme. You ask for a site about storms on other planets. It shows a change and waits for your yes, then tries the page itself. You ask Foundry for a poster, an app and something to play with, and it makes all three: posters, phones that turn from world to world, and Jupiter’s clouds, which swirl under your hand. Three jobs run at once, three pages come back. Then a ringed planet passes in front of the last page, draws away into space, swings round to draw the d and comes to rest as its full stop.";

/** Opens the film over the page, from the start and with sound. */
export function watchFilm() {
  const box = document.getElementById("film-player") as HTMLDialogElement | null, v = box?.querySelector("video");
  if (!box || !v) return;
  if (!v.src) v.src = asset(narrow() ? "film-s.mp4" : "film.mp4");
  v.currentTime = 0;
  box.showModal();
  v.play().catch(() => {});
}

export default function FilmPlayer() {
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
      <button onClick={() => box.current?.close()} aria-label="Close the film" className="absolute top-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-space/70 text-paper transition-colors hover:bg-space">
        <X size={20} />
      </button>
    </dialog>
  );
}
