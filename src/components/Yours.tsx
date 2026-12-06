import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Cloud, Cpu, MessagesSquare, Palette, Route } from "lucide-react";
import Reveal, { Eyebrow } from "./Reveal";
import { doc, spot } from "../lib";

const providers = [
  { key: "local", icon: Cpu, label: "On this machine", model: "Qwen3.6 27B", note: "A local model on your own hardware. Nothing leaves your machine." },
  { key: "codex", icon: Cloud, label: "Your Codex plan", model: "GPT-6.1", note: "Sign in once with the plan you already pay for." },
  { key: "or", icon: Route, label: "OpenRouter", model: "Any model", note: "One account, every hosted model." },
] as const;

const asks = ["everything", "files and commands", "nothing"] as const;
const drives = ["when I'm away", "when I ask", "never"] as const;

export default function Yours() {
  const [p, setP] = useState(0);
  const [a, setA] = useState(1);
  const [d, setD] = useState(0);
  const prov = providers[p];

  return (
    <section id="yours" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-32">
      <Reveal className="max-w-2xl">
        <Eyebrow>Yours</Eyebrow>
        <h2 className="text-4xl leading-[1.08] font-semibold tracking-[-0.03em] sm:text-5xl">
          Your model. Your rules,
          <span className="text-ink/45"> in one sentence.</span>
        </h2>
      </Reveal>

      <div className="mt-14 grid gap-4 md:grid-cols-6">
        {/* the sentence */}
        <Reveal className="md:col-span-4">
          <div onMouseMove={spot} className="spot h-full rounded-2xl border border-white/10 bg-panel/80 p-7 sm:p-9">
            <div className="text-xs tracking-[0.14em] text-ink/45 uppercase">Settings · Overview</div>
            <p className="mt-6 text-2xl leading-[1.5] font-medium tracking-tight sm:text-[28px]">
              Answers come from{" "}
              <Pill onClick={() => setP((p + 1) % providers.length)} value={prov.model} />, it asks before{" "}
              <Pill onClick={() => setA((a + 1) % asks.length)} value={asks[a]} />, and Drive starts{" "}
              <Pill onClick={() => setD((d + 1) % drives.length)} value={drives[d]} />.
            </p>
            <p className="mt-6 text-sm text-ink/50">Click a highlighted word to change it. That's the whole settings page, in a line.</p>
          </div>
        </Reveal>

        {/* providers */}
        <Reveal delay={0.08} className="md:col-span-2">
          <div className="h-full rounded-2xl border border-white/10 bg-panel/80 p-2">
            {providers.map((x, i) => (
              <button
                key={x.key}
                onClick={() => setP(i)}
                className={`flex w-full items-start gap-3 rounded-xl p-3.5 text-left transition-colors ${
                  i === p ? "bg-acc/[0.08]" : "hover:bg-white/[0.03]"
                }`}
              >
                <x.icon size={16} className={`mt-0.5 ${i === p ? "text-acc" : "text-ink/45"}`} />
                <div className="min-w-0">
                  <div className="text-sm font-medium">{x.label}</div>
                  <AnimatePresence initial={false}>
                    {i === p && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden text-xs leading-relaxed text-ink/55"
                      >
                        <div className="pt-1">{x.note}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                {i === p && <span className="ml-auto mt-1.5 h-2 w-2 flex-none rounded-full bg-ok" aria-label="selected" />}
              </button>
            ))}
            <a href={doc("docs/authentication.md")} className="block px-3.5 pt-2 pb-2 text-xs text-acc hover:underline">
              Providers and models →
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.12} className="md:col-span-3">
          <Tile icon={<Palette size={16} />} title="Themes the model makes for you">
            Ask for a look and the model makes the theme. Milky Way ships as the default.
            <div className="mt-5 flex gap-2">
              {["#05060a", "#0b0d13", "#a9c4ff", "#d5dbf0", "#f0b8d8", "#7ee2a8"].map((c) => (
                <span key={c} className="h-7 w-7 rounded-full border border-white/10" style={{ background: c }} />
              ))}
            </div>
          </Tile>
        </Reveal>
        <Reveal delay={0.16} className="md:col-span-3">
          <Tile icon={<MessagesSquare size={16} />} title="Chats other agents can message">
            Other agents can message a Demesne chat, so the tools you already use can hand it work.
            <a href={doc("docs/configuration.md")} className="mt-5 block text-xs text-acc hover:underline">
              Configuration →
            </a>
          </Tile>
        </Reveal>
      </div>
    </section>
  );
}

function Pill({ value, onClick }: { value: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="relative inline-flex overflow-hidden rounded-lg border border-acc/30 bg-acc/10 px-2.5 align-baseline text-acc transition-colors hover:bg-acc/20 focus-visible:outline-2 focus-visible:outline-acc"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "70%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "-70%", opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

function Tile({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div onMouseMove={spot} className="spot h-full rounded-2xl border border-white/10 bg-panel/80 p-7">
      <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-acc">{icon}</div>
      <h3 className="mt-5 text-lg font-medium">{title}</h3>
      <div className="mt-2 text-sm leading-relaxed text-ink/55">{children}</div>
    </div>
  );
}
