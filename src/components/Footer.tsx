import { AnimatePresence, motion } from "motion/react";
import { Check, Copy, Download } from "lucide-react";
import Logo from "./Logo";
import Sky from "./Sky";
import { doc, INSTALL, RELEASES, REPO, useCopy, usePlatform } from "../lib";

const ease = [0.2, 0.7, 0.2, 1] as const;

const links: [string, string][] = [
  ["Docs", doc("docs/README.md")],
  ["Providers", doc("docs/authentication.md")],
  ["Configuration", doc("docs/configuration.md")],
  ["Architecture", doc("docs/architecture.md")],
  ["Troubleshooting", doc("docs/troubleshooting.md")],
  ["Changelog", doc("CHANGELOG.md")],
  ["GitHub", REPO],
];


export default function Footer() {
  const os = usePlatform();
  const { copied, copy } = useCopy(INSTALL);

  return (
    <>
      {/* Closing: the app's own question, over the planet's limb */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="rule absolute inset-x-0 top-0" />
        <Sky fade="up" className="top-0 h-[480px]" />
        <motion.div
          aria-hidden
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1, ease }}
          className="fade-sides absolute inset-0 overflow-hidden"
        >
          <div className="horizon top-[calc(100%-190px)]" />
        </motion.div>

        <div className="relative mx-auto flex max-w-[1120px] flex-col items-center px-6 pt-32 pb-[260px] text-center">
          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 0.5, ease }}
            className="text-[clamp(2.4rem,5.4vw,4.5rem)] leading-none font-semibold tracking-[-0.04em] text-ink"
          >
            What are we building?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.35, ease }}
            className="mt-6 text-[19px] text-mute"
          >
            Install it, open a project, and ask.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.5, ease }}
            className="mt-9 flex flex-wrap justify-center gap-3"
          >
            <motion.a
              href={RELEASES}
              className="inline-flex h-11 items-center gap-2 rounded-md bg-ink px-5 text-[15px] font-medium text-space transition-colors hover:bg-white"
            >
              <Download size={18} strokeWidth={2.2} />
              {os ? `Download for ${os}` : "Download Demesne"}
            </motion.a>
            <motion.button
              onClick={copy}
              className={`inline-flex h-11 items-center gap-2 rounded-md border px-5 font-mono text-[13px] backdrop-blur transition-colors ${
                copied
                  ? "border-ok/40 bg-ok/10 text-ok"
                  : "border-white/18 bg-[#0a0c12]/70 text-ink hover:border-white/40"
              }`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={copied ? "y" : "n"}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="flex"
                >
                  {copied ? <Check size={15} /> : <Copy size={15} />}
                </motion.span>
              </AnimatePresence>
              {copied ? "Copied. Paste it in a terminal" : "Copy the install command"}
            </motion.button>
          </motion.div>
          <p className="mt-5 font-mono text-xs text-dim">
            Remove it any time: <span className="text-mute">sh -s -- --uninstall</span>
          </p>
        </div>
      </section>

      <footer className="relative bg-space">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-5 px-6 pt-7 pb-9 text-sm text-dim md:flex-row md:items-center">
          <div className="flex items-center gap-2.5">
            <Logo size={14} />
            <span>
              Made by{" "}
              <a href="https://github.com/Shingi-Michael" className="text-mute transition-colors hover:text-ink">
                Shingirayi Kamucheka
              </a>{" "}
              · MIT licensed
            </span>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2 md:ml-auto">
            {links.map(([l, h]) => (
              <a key={l} href={h} className="transition-colors hover:text-ink">
                {l}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </>
  );
}
