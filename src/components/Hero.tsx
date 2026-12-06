import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowRight, Download } from "lucide-react";
import InstallCommand from "./InstallCommand";
import { INSTALL, RELEASES, asset, doc, type RepoInfo } from "../lib";

const words = ["A", "coding", "agent", "that", "keeps", "working", "after", "you", "close", "the", "window."];
const accent = new Set([4, 5]);

export default function Hero({ info }: { info: RepoInfo }) {
  const stage = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "start 0.25"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.4 });
  const rotateX = useTransform(p, [0, 1], [24, 0]);
  const scale = useTransform(p, [0, 1], [0.88, 1]);
  const y = useTransform(p, [0, 1], [40, 0]);
  const glow = useTransform(p, [0, 1], [0.25, 0.7]);

  const released = info.date
    ? new Date(info.date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })
    : null;

  return (
    <section id="top" className="relative overflow-hidden pt-36">
      {/* nebula */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[900px]">
        <div className="absolute left-1/2 top-10 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-acc/12 blur-[120px]" />
        <div className="absolute left-[18%] top-48 h-72 w-72 rounded-full bg-pink/8 blur-[100px]" />
        <div className="absolute right-[14%] top-24 h-80 w-80 rounded-full bg-[#6f8dff]/10 blur-[110px]" />
      </div>

      <div className="mx-auto max-w-6xl px-6 text-center">
        <motion.a
          href={RELEASES}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="group mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] py-1 pr-3 pl-1 text-xs text-ink/70 backdrop-blur transition-colors hover:border-acc/40 hover:text-ink"
        >
          <span className="rounded-full bg-acc/15 px-2 py-0.5 font-medium text-acc">{info.tag}</span>
          <span>{released ? `Released ${released}` : "Latest release"} · macOS and Linux</span>
          <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
        </motion.a>

        <h1 className="mx-auto max-w-4xl text-[clamp(2.6rem,6.6vw,5.25rem)] leading-[1.02] font-semibold tracking-[-0.04em]">
          {words.map((w, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.55, delay: 0.08 + i * 0.045, ease: [0.2, 0.7, 0.2, 1] }}
              className={`inline-block ${
                accent.has(i) ? "bg-gradient-to-b from-[#d9e4ff] to-acc bg-clip-text text-transparent" : ""
              }`}
            >
              {w}
              {i < words.length - 1 && "\u00a0"}
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-ink/65"
        >
          It lives on your Mac, starts by reading your project, and runs on a model you choose. Ask for a
          change and watch it read, edit and check. Let Drive find the next thing worth doing.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.75 }}
          className="mx-auto mt-9 max-w-2xl"
        >
          <InstallCommand cmd={INSTALL} />
          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <a
              href={RELEASES}
              className="inline-flex items-center gap-2 rounded-lg bg-acc px-4 py-2.5 text-sm font-medium text-[#0a0d18] shadow-[0_8px_30px_-8px_rgba(169,196,255,0.6)] transition hover:bg-[#c3d5ff] active:translate-y-px"
            >
              <Download size={15} /> Download {info.tag}
            </a>
            <a
              href={doc("docs/desktop.md")}
              className="inline-flex items-center gap-2 rounded-lg border border-white/12 px-4 py-2.5 text-sm transition hover:border-white/30 hover:bg-white/[0.04]"
            >
              Read the desktop guide <ArrowRight size={14} />
            </a>
          </div>
          <p className="mt-4 text-xs text-ink/50">Apple silicon and Linux x86_64, any distribution · MIT licensed</p>
        </motion.div>
      </div>

      <div ref={stage} className="mx-auto mt-20 max-w-6xl px-6 [perspective:1600px]">
        <motion.div style={{ rotateX, scale, y, transformOrigin: "50% 0%" }} className="relative">
          <motion.div
            aria-hidden
            style={{ opacity: glow }}
            className="absolute -inset-x-10 -inset-y-6 -z-10 rounded-[40px] bg-acc/25 blur-[80px]"
          />
          <div className="overflow-hidden rounded-2xl border border-white/12 bg-panel shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9)]">
            <img
              src={asset("demesne-home.png")}
              alt="Demesne’s home in the Milky Way theme: a spiral galaxy and the flagship Demesne over “What are we building?” and the composer"
              width={2560}
              height={1600}
              className="block w-full"
              fetchPriority="high"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
