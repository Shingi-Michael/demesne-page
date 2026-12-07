import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { Download } from "lucide-react";
import InstallCommand from "./InstallCommand";
import Shot from "./Shot";
import Sky from "./Sky";
import { asset, RELEASES, usePlatform, type RepoInfo } from "../lib";

const ease = [0.2, 0.7, 0.2, 1] as const;

const facts = [
  ["Local first", "Works offline on your own model"],
  ["Asks before it writes", "You set what it may do alone"],
  ["Every step rewinds", "A diff for each edit, nothing lost"],
  ["Open source", "MIT licensed, on GitHub"],
];

/** One line of the headline, rising in word by word. */
function Words({ text, from, serif = false }: { text: string; from: number; serif?: boolean }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: "0.4em", filter: "blur(12px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.8, delay: 0.15 + (from + i) * 0.07, ease }}
          className={`grad inline-block pb-[0.1em] ${serif ? "serif" : ""}`}
        >
          {w}
          {" "}
        </motion.span>
      ))}
    </>
  );
}

export default function Hero({ info }: { info: RepoInfo }) {
  const os = usePlatform();
  const stage = useRef<HTMLDivElement>(null);

  // The window starts tilted back and settles flat as it scrolls up the screen.
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "start 0.18"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.5 });
  const rotateX = useTransform(p, [0, 1], [18, 0]);
  const scale = useTransform(p, [0, 1], [0.93, 1]);

  // The sky drifts slower than the page.
  const { scrollY } = useScroll();
  const skyY = useTransform(scrollY, [0, 900], [0, 160]);
  const horizonY = useTransform(scrollY, [0, 900], [0, 60]);

  return (
    <section id="top" className="relative -mt-[70px]">
      <motion.div style={{ y: skyY }} className="absolute inset-x-0 top-0 h-[760px]">
        <Sky fade="down" className="inset-y-0" />
      </motion.div>
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[620px] bg-[radial-gradient(50%_60%_at_50%_0%,rgba(169,196,255,0.13),rgba(169,196,255,0)_70%)]"
      />

      <div className="relative z-10 mx-auto flex max-w-[1120px] flex-col items-center px-6 pt-44 text-center">
        <motion.a
          href={RELEASES}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="inline-flex h-[34px] items-center gap-2.5 rounded-full border border-warm/30 bg-warm/[0.06] px-4 font-mono text-xs text-ring transition-colors hover:border-warm/60"
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ok opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ok" />
          </span>
          {info.tag} · Milky Way is out
        </motion.a>

        <h1 className="mt-7 text-[clamp(2.75rem,6.3vw,5.6rem)] leading-none font-semibold tracking-[-0.045em]">
          <Words text="The coding agent that" from={0} />
          <br className="hidden sm:block" />
          <Words text="lives on" from={4} />
          <Words text="your machine." from={6} serif />
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.75, ease }}
          className="mt-6 max-w-[600px] text-[19px] leading-relaxed text-mute"
        >
          It reads your project first, asks before it writes, and shows every edit as a diff you can rewind. It runs on
          a model you choose, and keeps working after you close the window.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.9, ease }}
          className="mt-9 flex w-full flex-col items-center gap-4"
        >
          <motion.a
            href={RELEASES}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            className="inline-flex h-[52px] items-center gap-2.5 rounded-full bg-ink px-7 text-base font-semibold text-space shadow-[0_0_0_1px_rgba(255,255,255,0.3),0_10px_40px_-8px_rgba(169,196,255,0.55)] transition-colors hover:bg-white"
          >
            <Download size={18} strokeWidth={2.2} />
            {os ? `Download for ${os}` : "Download Demesne"}
          </motion.a>
          <InstallCommand className="w-full max-w-[600px]" />
          <p className="font-mono text-xs text-dim">
            Apple silicon and Linux x86_64 · running it again updates · open source, MIT
          </p>
        </motion.div>
      </div>

      {/* The real app, rising over the planet's limb */}
      <div ref={stage} className="relative -mt-16 overflow-hidden px-4 pt-60 sm:px-6">
        <motion.div
          aria-hidden
          style={{ y: horizonY }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.8, delay: 0.5, ease }}
          className="fade-sides absolute inset-0 overflow-hidden"
        >
          <div className="horizon top-[150px]" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 1.0, ease }}
          className="relative mx-auto max-w-[1200px] [perspective:1800px]"
        >
          <motion.div style={{ rotateX, scale, transformOrigin: "50% 0%" }}>
            <Shot>
              <img
                src={asset("demesne-home.webp")}
                alt="Demesne’s home in the Milky Way theme: a spiral galaxy and the flagship on the black of space, over “What are we building?” and the composer"
                width={2560}
                height={1600}
                fetchPriority="high"
                className="block h-auto w-full"
              />
            </Shot>
          </motion.div>
        </motion.div>
        <p className="relative mt-5 text-center font-mono text-xs text-dim">The real app, in the Milky Way theme</p>
      </div>

      <div className="relative mx-auto grid max-w-[1120px] grid-cols-2 gap-x-4 gap-y-8 px-6 pt-20 text-center md:grid-cols-4">
        {facts.map(([t, s], i) => (
          <motion.div
            key={t}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.5, delay: i * 0.08, ease }}
          >
            <div className="text-[17px] font-medium">{t}</div>
            <div className="mt-1.5 text-sm text-dim">{s}</div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
