import { Eye, GitCompare, History } from "lucide-react";
import AskDemo from "./AskDemo";
import Reveal, { Eyebrow } from "./Reveal";
import { doc } from "../lib";

const points = [
  { icon: Eye, title: "Starts by reading", text: "It reads your project before it touches it, so the first change already fits." },
  { icon: GitCompare, title: "Every edit, in place", text: "Steps fold into one line while it works. Each edit opens its diff right there." },
  { icon: History, title: "Rewind any step", text: "Changed your mind? Go back to any point in the turn and take it another way." },
];

export default function AskSection() {
  return (
    <section id="ask" className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-32">
      <div className="grid items-center gap-14 lg:grid-cols-[5fr_7fr]">
        <div className="min-w-0">
          <Reveal>
            <Eyebrow>Ask</Eyebrow>
            <h2 className="text-4xl leading-[1.08] font-semibold tracking-[-0.03em] sm:text-5xl">
              Ask for a change.
              <br />
              <span className="text-ink/45">Watch it read, edit and check.</span>
            </h2>
            <p className="mt-5 text-ink/60 leading-relaxed">
              Demesne checks with you before it writes a file or runs a command. Try it: this turn is
              waiting for your answer.
            </p>
          </Reveal>
          <div className="mt-10 space-y-6">
            {points.map(({ icon: Icon, title, text }, i) => (
              <Reveal key={title} delay={0.1 + i * 0.08}>
                <div className="flex gap-4">
                  <div className="flex h-9 w-9 flex-none items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-acc">
                    <Icon size={16} />
                  </div>
                  <div>
                    <h3 className="font-medium">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink/55">{text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.35}>
            <a href={doc("docs/commands.md")} className="mt-10 inline-block text-sm text-acc hover:underline">
              See every command →
            </a>
          </Reveal>
        </div>
        <Reveal delay={0.1} className="min-w-0">
          <AskDemo />
        </Reveal>
      </div>
    </section>
  );
}
