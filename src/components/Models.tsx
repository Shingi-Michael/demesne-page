import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Reveal from "./Reveal";
import { asset, doc } from "../lib";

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
    model: "Any hosted model",
    where: "openrouter.ai",
    line: "One account, every hosted model. Switch per chat from the composer.",
  },
];

const asks = ["everything", "files and commands", "nothing"];

export default function Models() {
  const [s, setS] = useState(0);
  const [a, setA] = useState(1);
  const src = sources[s];

  return (
    <section id="models" className="relative scroll-mt-12 border-y border-white/8 bg-panel/40">
      <div className="mx-auto max-w-[1200px] px-6 py-32">
        <Reveal>
          <p className="font-mono text-xs text-ring">Models and permissions</p>
          <h2 className="mt-5 max-w-[18ch] text-[clamp(2.25rem,4.4vw,3.75rem)] leading-[1.02] font-semibold tracking-[-0.035em]">
            Your model. Your rules, in one sentence.
          </h2>
        </Reveal>

        {/* The settings sentence, the way the app's Settings reads */}
        <Reveal delay={0.08}>
          <p className="mt-16 max-w-4xl text-[clamp(1.5rem,3vw,2.35rem)] leading-[1.45] font-medium tracking-tight text-ink/50">
            Answers come from{" "}
            <Swap value={src.model} onClick={() => setS((s + 1) % sources.length)} />, and it asks before{" "}
            <Swap value={asks[a]} onClick={() => setA((a + 1) % asks.length)} />.
          </p>
          <p className="mt-4 font-mono text-xs text-ink/40">Click the underlined words. That’s the Settings page, read as a line.</p>
        </Reveal>

        <div className="mt-20 grid gap-12 lg:grid-cols-[1fr_1.15fr]">
          <Reveal>
            <div className="border-t border-white/10">
              {sources.map((x, i) => (
                <button
                  key={x.key}
                  onClick={() => setS(i)}
                  aria-pressed={i === s}
                  className="group grid w-full grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-b border-white/10 py-5 text-left"
                >
                  <span className={`text-lg font-medium transition-colors ${i === s ? "text-ink" : "text-ink/45 group-hover:text-ink/80"}`}>
                    {x.name}
                  </span>
                  <span className={`font-mono text-xs ${i === s ? "text-acc" : "text-ink/30"}`}>{x.where}</span>
                  <AnimatePresence initial={false}>
                    {i === s && (
                      <motion.span
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="col-span-2 overflow-hidden text-sm leading-relaxed text-ink/55"
                      >
                        <span className="block pt-1">{x.line}</span>
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              ))}
            </div>
            <a href={doc("docs/authentication.md")} className="mt-6 inline-block font-mono text-xs text-acc hover:underline">
              Providers and models →
            </a>
          </Reveal>

          <Reveal delay={0.1}>
            <figure>
              <div className="overflow-hidden rounded-lg border border-white/10">
                <img
                  src={asset("demesne-settings.png")}
                  alt="Demesne’s Settings, read as one sentence: the model, what it asks about, when Drive starts"
                  width={2560}
                  height={1600}
                  loading="lazy"
                  className="block w-full"
                />
              </div>
              <figcaption className="mt-3 font-mono text-[11px] text-ink/40">Settings › Overview, in the real app</figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function Swap({ value, onClick }: { value: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="relative inline-flex overflow-hidden align-baseline text-ink underline decoration-acc/60 decoration-2 underline-offset-[0.2em] transition-colors hover:decoration-acc"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "60%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-60%", opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}
