import { motion, useScroll, useTransform } from "motion/react";
import InstallCommand from "./InstallCommand";
import AppWindow from "./AppWindow";
import { asset, RELEASES, type RepoInfo } from "../lib";

export default function Hero({ info }: { info: RepoInfo }) {
  const { scrollY } = useScroll();
  const planetY = useTransform(scrollY, [0, 900], [0, 140]);
  const planetR = useTransform(scrollY, [0, 900], [0, 4]);

  return (
    <section id="top" className="relative overflow-hidden">
      {/* the ringed planet: the same one that is the full stop in the d. mark */}
      <motion.img
        src={asset("milky-way-planet.webp")}
        alt=""
        aria-hidden
        width={1299}
        height={716}
        style={{ y: planetY, rotate: planetR }}
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.4, ease: [0.2, 0.7, 0.2, 1] }}
        className="pointer-events-none absolute top-[-40px] right-[-280px] -z-0 w-[1150px] max-w-none select-none [mask-image:radial-gradient(75%_75%_at_55%_40%,#000_55%,transparent_100%)] sm:right-[-200px] lg:right-[-120px]"
      />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-space via-space/80 to-transparent" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-b from-transparent to-space" />

      <div className="relative mx-auto max-w-[1200px] px-6 pt-40 pb-16 sm:pt-48">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="font-mono text-xs text-ink/55"
        >
          <a href={RELEASES} className="text-ring transition-colors hover:text-ink">
            {info.tag}
          </a>{" "}
          · Milky Way · macOS and Linux
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.2, 0.7, 0.2, 1] }}
          className="mt-5 max-w-[11ch] text-[clamp(3rem,7.4vw,6.4rem)] leading-[0.95] font-semibold tracking-[-0.045em]"
        >
          The coding agent that lives on your machine.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-7 max-w-[34rem] text-lg leading-relaxed text-ink/65"
        >
          Demesne starts by reading your project, asks before it writes, and shows every edit as a diff you can
          rewind. It runs on a model you choose, and keeps working after you close the window.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.42 }}
          className="mt-10 max-w-[38rem]"
        >
          <InstallCommand />
          <p className="mt-3 font-mono text-[11px] text-ink/45">
            Apple silicon and Linux x86_64 · running it again updates · MIT licensed
          </p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.55, ease: [0.2, 0.7, 0.2, 1] }}
        className="relative mx-auto max-w-[1200px] px-6 pb-10"
      >
        <AppWindow />
        <p className="mt-4 text-center font-mono text-[11px] text-ink/40">
          A working replica of Demesne’s chat. Type in the composer, or switch the diff view.
        </p>
      </motion.div>
    </section>
  );
}
