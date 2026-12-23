import { useEffect, useRef, useState } from "react";
import { useScroll } from "motion/react";
import { Play } from "lucide-react";
import { watchFilm } from "./Film";
import Install from "./Install";
import { asset, prefersReducedMotion, RELEASES, type RepoInfo } from "../lib";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const between = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const inOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - (2 - 2 * k) ** 3 / 2);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/* The capture of the app is 4800 x 3000. Its own Saturn: the middle, and the length of the ring. */
const STILL = 4800, RING = { x: 3733, y: 705, long: 1850 };
/* The same in the photograph, as shares of its width and height. */
const PHOTO = { x: 0.495, y: 0.484, long: 0.8136, ratio: 4544 / 8888 };
/* The composer in the capture, and the strips it is typed in. */
const BOX = { x: 1436, y: 1424, w: 3020, h: 428 }, STRIPS = 31;

/** Opens on Saturn. Scrolling moves back from it until it is the Saturn in the app's own sky, and then the question types itself. */
export default function Hero({ info }: { info: RepoInfo }) {
  const section = useRef<HTMLElement>(null), saturn = useRef<HTMLImageElement>(null), home = useRef<HTMLDivElement>(null);
  const words = useRef<HTMLDivElement>(null), sky = useRef<HTMLDivElement>(null), typed = useRef<HTMLImageElement>(null), strips = useRef<HTMLImageElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end end"] });
  const [still] = useState(prefersReducedMotion);

  useEffect(() => {
    const draw = () => {
      const p = still ? 0 : scrollYProgress.get(), box = section.current!.firstElementChild!, vw = box.clientWidth, vh = box.clientHeight, phone = vw < 760;
      /* Where the ring starts, and where it is when the whole window stands on the screen. */
      const w = phone ? (vw * STILL) / 3300 : Math.min(vw * 0.86, (vh - 130) * 1.6), k1 = w / STILL;
      const left = phone ? vw / 2 - 2943 * k1 : (vw - w) / 2, top = phone ? (vh - w * 0.625) / 2 : 64 + (vh - 64 - w * 0.625) / 2;
      /* In a short or narrow window the headline reaches the ring, so Saturn is smaller there and further to the right. */
      const short = vw > vh ? Math.max(between(820 - vh, 0, 100), between(1400 - vw, 0, 150)) : 0;
      const long0 = phone ? vw * 1.42 : Math.min(vw * mix(0.8, 0.67, short), vh * mix(1.45, 1.25, short)), k0 = long0 / RING.long;
      const from = phone ? [vw * 0.62, vh * 0.225] : [vw * mix(0.725, 0.8, short), vh * mix(0.35, 0.33, short)], to = [left + RING.x * k1, top + RING.y * k1];
      const go = inOut(between(p, 0.02, 0.62)), k = Math.exp(mix(Math.log(k0), Math.log(k1), go)), at = (k - k0) / (k1 - k0);
      const x = mix(from[0], to[0], at), y = mix(from[1], to[1], at), seen = between(p, 0.13, 0.17);

      const photo = saturn.current!, pw = (RING.long * k) / PHOTO.long / photo.offsetWidth;
      photo.style.transform = `translate(${x}px,${y}px) rotate(${mix(phone ? -17 : -9, -24, between(p, 0, 0.17))}deg) scale(${pw}) translate(${-PHOTO.x * photo.offsetWidth}px,${-PHOTO.y * photo.offsetHeight}px)`;
      photo.style.opacity = String(1 - between(p, 0.15, 0.2));

      const win = home.current!, s = k / k1;
      win.style.width = `${w}px`;
      win.style.height = `${w * 0.625}px`;
      win.style.transform = `translate(${x - RING.x * k}px,${y - RING.y * k}px) scale(${s})`;
      win.style.borderRadius = `${14 / s}px`;
      win.style.opacity = String(seen);
      sky.current!.style.opacity = String(0.62 * between(p, 0.3, 0.5));

      const gone = between(p, 0.02, 0.13);
      words.current!.style.opacity = String(1 - gone);
      words.current!.style.transform = `translateY(${-60 * gone}px)`;
      words.current!.style.visibility = gone === 1 ? "hidden" : "";

      const n = Math.floor(between(p, 0.66, 0.92) * (STRIPS + 0.99)) - 1;
      typed.current!.style.opacity = strips.current!.style.opacity = n < 0 ? "0" : "1";
      strips.current!.style.transform = `translateY(${(-Math.max(0, n) * 100) / STRIPS}%)`;
    };
    draw();
    const stop = scrollYProgress.on("change", draw);
    addEventListener("resize", draw);
    return () => (stop(), removeEventListener("resize", draw));
  }, [scrollYProgress, still]);

  const share = (v: number, of: number) => `${(v / of) * 100}%`;
  return (
    <section ref={section} id="top" className="open" style={still ? { height: "100svh" } : undefined}>
      <div>
        <div ref={sky} aria-hidden className="absolute inset-0 bg-cover bg-center opacity-0" style={{ backgroundImage: `url(${asset("sky.webp")})` }} />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/5 bg-gradient-to-t from-space to-transparent" />
        <div ref={home} className="home ring-1 ring-white/15" style={{ opacity: 0 }}>
          <img src={asset("home.webp")} srcSet={`${asset("home-s.webp")} 1440w, ${asset("home.webp")} 2880w`} sizes="150vw" width={2880} height={1800} alt="Demesne’s home page, with Saturn in its sky and a box to ask in" />
          <img ref={typed} src={asset("home-typed.webp")} srcSet={`${asset("home-typed-s.webp")} 1440w, ${asset("home-typed.webp")} 2880w`} sizes="150vw" width={2880} height={1800} alt="" style={{ opacity: 0 }} />
          <div className="typing" style={{ left: share(BOX.x, STILL), top: share(BOX.y, 3000), width: share(BOX.w, STILL), height: share(BOX.h, 3000) }}>
            <img ref={strips} src={asset("typing.webp")} width={1510} height={214 * STRIPS} alt="Make a site for our exhibition about storms on other planets." style={{ opacity: 0 }} />
          </div>
        </div>
        <img
          ref={saturn} className="saturn w-[150vw] md:w-[100vw]" src={asset("saturn.webp")} srcSet={`${asset("saturn-s.webp")} 1920w, ${asset("saturn.webp")} 3840w`} sizes="(max-width: 760px) 180vw, 110vw"
          width={3840} height={1963} alt="Saturn and its rings, photographed by the Cassini spacecraft" fetchPriority="high"
        />
        <div ref={words} className="absolute inset-0 flex items-end bg-[radial-gradient(90%_85%_at_0%_100%,var(--color-space)_30%,transparent)]">
          <div className="wrap w-full pb-8 sm:pb-14">
            <h1 className="h1 max-w-[12.5em]">A coding agent that runs on your machine and answers to you.</h1>
            <p className="lead mt-5 max-w-[33em] text-paper/80!">
              It reads your project, asks before it edits, and then tries the change to prove it works. Use a model on your own
              hardware or a plan you already pay for.
            </p>
            <div className="mt-7 flex flex-col gap-x-7 gap-y-4 lg:flex-row lg:items-center">
              <Install />
              <button onClick={watchFilm} className="group inline-flex h-[52px] items-center gap-3 self-start font-medium">
                <span className="grid h-11 w-11 place-items-center rounded-full border border-white/35 bg-space/50 transition-colors group-hover:bg-paper group-hover:text-space">
                  <Play size={14} fill="currentColor" className="ml-0.5" />
                </span>
                Watch the film
              </button>
            </div>
            <p className="mt-4 text-sm text-mute">
              macOS on Apple silicon, and Linux.{" "}
              <a href={RELEASES} className="link">
                {info.tag}
              </a>
              , MIT licensed.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
