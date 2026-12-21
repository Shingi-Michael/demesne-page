import { motion } from "motion/react";
import { Download } from "lucide-react";
import InstallCommand from "./InstallCommand";
import Shot from "./Shot";
import { asset, RELEASES, usePlatform, type RepoInfo } from "../lib";

const ease = [0.25, 0.1, 0.25, 1] as const;

const facts = [
  ["Local first", "Works offline on a model on your own hardware."],
  ["Asks before it writes", "You decide what it may do without asking."],
  ["Every step rewinds", "Each edit is a diff, and nothing is lost."],
  ["Open source", "MIT licensed. Read every line on GitHub."],
];

/** Fade in once, a short distance. Nothing bounces. */
const rise = (delay: number) => ({
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease },
});

export default function Hero({ info }: { info: RepoInfo }) {
  const os = usePlatform();

  return (
    <section id="top" className="relative -mt-[61px] overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-[700px] bg-[radial-gradient(60%_55%_at_50%_0%,rgba(169,196,255,0.08),rgba(169,196,255,0)_70%)]"
      />

      <div className="relative mx-auto max-w-[1200px] px-4 pt-36 sm:px-6 sm:pt-40">
        <motion.a
          {...rise(0)}
          href={RELEASES}
          className="inline-flex items-center gap-2 font-mono text-xs text-dim transition-colors hover:text-ink"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-ok" />
          {info.tag} is out
          <span aria-hidden>→</span>
        </motion.a>

        <motion.h1
          {...rise(0.05)}
          className="mt-6 max-w-[900px] text-[clamp(2.6rem,6vw,5rem)] leading-[1.02] font-semibold tracking-[-0.04em] text-ink"
        >
          The coding agent that lives on your machine.
        </motion.h1>

        <div className="mt-8 grid grid-cols-1 items-start gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
          <motion.p {...rise(0.12)} className="max-w-[560px] text-lg leading-relaxed text-mute">
            It reads your project first, asks before it writes, and shows every edit as a diff you can rewind. It runs
            on a model you choose, and keeps working after you close the window.
          </motion.p>

          <motion.div {...rise(0.18)} className="flex w-full min-w-0 flex-col gap-3 lg:w-[520px]">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={RELEASES}
                className="inline-flex h-11 items-center gap-2 rounded-md bg-ink px-5 text-[15px] font-medium text-space transition-colors hover:bg-white"
              >
                <Download size={16} strokeWidth={2} />
                {os ? `Download for ${os}` : "Download Demesne"}
              </a>
              <span className="font-mono text-xs text-dim">Apple silicon and Linux x86_64</span>
            </div>
            <InstallCommand />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease }}
          className="mt-16"
        >
          <Shot>
            <img
              src={asset("demesne-drive.webp")}
              alt="Demesne at work: the edit’s diff open in place, the check passed, the answer with its receipt line, and Drive suggesting what to do next"
              width={2560}
              height={1600}
              fetchPriority="high"
              className="block h-auto w-full"
            />
          </Shot>
        </motion.div>

        <dl className="mt-14 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-white/8 bg-white/8 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(([t, s]) => (
            <div key={t} className="bg-space p-5">
              <dt className="text-[15px] font-medium text-ink">{t}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-dim">{s}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
