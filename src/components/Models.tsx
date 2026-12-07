import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import Reveal, { Eyebrow } from "./Reveal";
import Shot from "./Shot";
import { asset, doc, spot } from "../lib";

const ease = [0.2, 0.7, 0.2, 1] as const;

const sources = [
  {
    key: "local",
    name: "On this machine",
    model: "Qwen3.8 27B",
    where: "localhost",
    line: "A local model on your own hardware. Nothing leaves the computer, and it works offline.",
  },
  {
    key: "codex",
    name: "Your Codex plan",
    model: "GPT-6.1",
    where: "chatgpt.com",
    line: "Sign in once with the plan you already pay for. No API key to paste.",
  },
  {
    key: "or",
    name: "OpenRouter",
    model: "any hosted model",
    where: "openrouter.ai",
    line: "One account, every hosted model. Switch per chat from the composer.",
  },
];

const asks = ["everything", "files and commands", "nothing"];

export default function Models() {
  const [s, setS] = useState(0);
  const [a, setA] = useState(1);

  return (
    <section id="models" className="relative scroll-mt-10">
      <div aria-hidden className="rule absolute inset-x-0 top-0" />
      <div className="mx-auto max-w-[1120px] px-4 py-32 sm:px-6">
        {/* The settings sentence, the way the app's own Settings page reads */}
        <Reveal className="flex flex-col items-center text-center">
          <Eyebrow>Your model, your rules</Eyebrow>
          <h2 className="mt-6 max-w-[900px] text-[clamp(1.75rem,4vw,3.4rem)] leading-[1.25] font-semibold tracking-[-0.04em] text-[#7d8696]">
            Answers come from{" "}
            <span className="whitespace-nowrap">
              <Swap
                value={sources[s].model}
                label="Change the model"
                tone="acc"
                onClick={() => setS((s + 1) % sources.length)}
              />
              ,
            </span>{" "}
            and it asks before{" "}
            <span className="whitespace-nowrap">
              <Swap
                value={asks[a]}
                label="Change what it asks about"
                tone="warm"
                onClick={() => setA((a + 1) % asks.length)}
              />
              .
            </span>
          </h2>
          <p className="mt-6 font-mono text-xs text-dim">
            Click the highlighted words. That’s the Settings page, read as one line.
          </p>
        </Reveal>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {sources.map((x, n) => {
            const on = n === s;
            return (
              <motion.button
                key={x.key}
                onClick={() => setS(n)}
                onMouseMove={spot}
                aria-pressed={on}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: n * 0.08, ease }}
                whileTap={{ scale: 0.985 }}
                className="card spot flex flex-col items-stretch p-7 text-left"
              >
                {on && (
                  <motion.span
                    layoutId="source-on"
                    transition={{ type: "spring", stiffness: 300, damping: 32 }}
                    className="absolute -inset-px rounded-[20px] border border-acc/50 bg-gradient-to-b from-acc/[0.13] to-acc/[0.03] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_20px_60px_-30px_rgba(169,196,255,0.5)]"
                  />
                )}
                <span className={`relative font-mono text-xs transition-colors ${on ? "text-acc" : "text-dim"}`}>
                  {x.where}
                </span>
                <span className="relative mt-3.5 text-[22px] font-semibold tracking-[-0.02em]">{x.name}</span>
                <span className="relative mt-2.5 text-[15px] leading-relaxed text-mute">{x.line}</span>
              </motion.button>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.9, ease }}
          className="mt-12"
        >
          <Shot glow={false}>
            <img
              src={asset("demesne-settings.webp")}
              alt="Demesne’s Settings overview, read as one sentence: the model, what it asks about, when Drive starts"
              width={2560}
              height={1600}
              loading="lazy"
              className="block h-auto w-full"
            />
          </Shot>
        </motion.div>
        <p className="mt-4 text-center font-mono text-xs text-dim">Settings › Overview, in the real app</p>
        <p className="mt-7 text-center text-sm">
          <a
            href={doc("docs/authentication.md")}
            className="group inline-flex items-center gap-1.5 text-acc hover:text-white"
          >
            Providers and models
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </a>
        </p>
      </div>
    </section>
  );
}

/** A word in the sentence you can click to change, the way the app's Settings page works. */
function Swap({
  value,
  label,
  tone,
  onClick,
}: {
  value: string;
  label: string;
  tone: "acc" | "warm";
  onClick: () => void;
}) {
  return (
    <motion.button
      layout
      onClick={onClick}
      aria-label={`${label}. Now: ${value}`}
      transition={{ duration: 0.3, ease }}
      className={`relative inline-block overflow-clip border-b-[3px] align-baseline leading-[1.12] font-semibold text-white transition-colors [overflow-clip-margin:0.12em] ${
        tone === "acc" ? "border-acc hover:text-acc" : "border-warm hover:text-warm"
      }`}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          layout="position"
          initial={{ y: "70%", opacity: 0, filter: "blur(6px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-70%", opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.3, ease }}
          className="inline-block"
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
