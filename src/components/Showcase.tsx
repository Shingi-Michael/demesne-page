import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Compass, MessageSquare, Settings2, Sparkles } from "lucide-react";
import Reveal, { Eyebrow } from "./Reveal";
import { asset, doc } from "../lib";

const items = [
  {
    key: "home",
    icon: Sparkles,
    title: "A home in the Milky Way",
    text: "Open it and there's one question: what are we building? Pick a project and say it in plain words.",
    img: "demesne-home.png",
    alt: "Demesne’s home: a spiral galaxy and the flagship over the composer",
    link: ["Desktop guide", "docs/desktop.md"],
  },
  {
    key: "ask",
    icon: MessageSquare,
    title: "A turn you can read",
    text: "The edit’s diff open in place, the check that passed, and one receipt line: model, time, files, checks.",
    img: "demesne-ask.png",
    alt: "A finished turn: the edit’s diff open in place, the check passed, one receipt line",
    link: ["Commands", "docs/commands.md"],
  },
  {
    key: "drive",
    icon: Compass,
    title: "Drive picks what’s next",
    text: "Three things it could do next, each with the check that proves it. It runs one in its own branch while you’re away.",
    img: "demesne-drive.png",
    alt: "Drive’s sheet over a chat: three things it could do next, each with the check that proves it",
    link: ["How Drive works", "docs/agent-drive.md"],
  },
  {
    key: "settings",
    icon: Settings2,
    title: "Settings in one sentence",
    text: "The model, what it asks about, when Drive starts. Read it top to bottom and you know exactly how it behaves.",
    img: "demesne-settings.png",
    alt: "Settings, read as one sentence: the model, what it asks about, when Drive starts",
    link: ["Configuration", "docs/configuration.md"],
  },
];

/** Scroll-driven tour: the text steps scroll past while the real screenshot stays pinned and swaps. */
export default function Showcase() {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = (i: number) => refs.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <section id="features" className="relative scroll-mt-16 border-y border-white/6 bg-gradient-to-b from-panel/60 to-transparent py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <Eyebrow>The app</Eyebrow>
          <h2 className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Everything runs on your machine.</h2>
          <p className="mt-5 text-ink/60">
            Real screenshots of the app running a scripted demo, retaken for each release.
          </p>
        </Reveal>

        <div className="mt-20 grid gap-12 lg:grid-cols-[4fr_7fr]">
          {/* steps */}
          <div className="relative min-w-0">
            <div className="absolute top-0 bottom-0 left-[17px] hidden w-px bg-white/8 lg:block" />
            {items.map((it, i) => {
              const on = i === active;
              return (
                <div
                  key={it.key}
                  data-i={i}
                  ref={(el) => {
                    refs.current[i] = el;
                  }}
                  className="relative flex min-h-[46vh] flex-col justify-center py-6 lg:pl-14"
                >
                  <button
                    onClick={() => go(i)}
                    aria-label={`Show ${it.title}`}
                    className={`absolute top-1/2 left-0 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border transition-all duration-300 lg:flex ${
                      on
                        ? "border-acc/60 bg-acc/15 text-acc shadow-[0_0_24px_rgba(169,196,255,0.35)]"
                        : "border-white/10 bg-space text-ink/40 hover:text-ink/70"
                    }`}
                  >
                    <it.icon size={15} />
                  </button>
                  <div className={`transition-opacity duration-300 ${on ? "opacity-100" : "lg:opacity-35"}`}>
                    <h3 className="text-2xl font-semibold tracking-tight">{it.title}</h3>
                    <p className="mt-3 max-w-sm leading-relaxed text-ink/60">{it.text}</p>
                    <a href={doc(it.link[1])} className="mt-4 inline-block text-sm text-acc hover:underline">
                      {it.link[0]} →
                    </a>
                  </div>
                  {/* inline image on small screens */}
                  <img
                    src={asset(it.img)}
                    alt={it.alt}
                    loading="lazy"
                    className="mt-6 rounded-xl border border-white/10 lg:hidden"
                  />
                </div>
              );
            })}
          </div>

          {/* pinned screen */}
          <div className="hidden lg:block">
            <div className="sticky top-[calc(50vh-15rem)]">
              <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/12 bg-panel shadow-[0_40px_100px_-30px_rgba(0,0,0,0.9)]">
                <AnimatePresence initial={false}>
                  <motion.img
                    key={items[active].key}
                    src={asset(items[active].img)}
                    alt={items[active].alt}
                    initial={{ opacity: 0, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
                    className="absolute inset-0 h-full w-full object-cover object-top"
                  />
                </AnimatePresence>
              </div>
              <div className="mt-5 flex justify-center gap-2">
                {items.map((it, i) => (
                  <button
                    key={it.key}
                    onClick={() => go(i)}
                    aria-label={it.title}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === active ? "w-8 bg-acc" : "w-1.5 bg-white/20 hover:bg-white/40"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* preload */}
      <div className="hidden">
        {items.map((it) => (
          <img key={it.key} src={asset(it.img)} alt="" loading="lazy" />
        ))}
      </div>
    </section>
  );
}
