import { GitBranch, Hand, Rocket, TriangleAlert } from "lucide-react";
import Reveal, { Eyebrow } from "./Reveal";
import { doc } from "../lib";

const rows = [
  { icon: Hand, title: "It asks first", text: "When you're the one asking, it checks with you before it writes a file or runs a command.", state: "Default", tone: "ok" },
  { icon: GitBranch, title: "Drive works apart", text: "Drive's runs don't ask, but they work in a separate git worktree, never your checkout.", state: "Always", tone: "ok" },
  { icon: Rocket, title: "You publish", text: "Pushing, opening pull requests, releases and publishing still need your OK.", state: "Always", tone: "ok" },
  { icon: TriangleAlert, title: "Runs as you", text: "Commands run as your user, not in a sandbox. Worth knowing before you give it a big job.", state: "Know this", tone: "amber" },
] as const;

export default function Safety() {
  return (
    <section id="safety" className="mx-auto max-w-4xl scroll-mt-24 px-6 py-28">
      <Reveal className="text-center">
        <Eyebrow>A note on safety</Eyebrow>
        <h2 className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">Plain about what it can do.</h2>
      </Reveal>
      <Reveal delay={0.1}>
        <div className="mt-12 divide-y divide-white/8 overflow-hidden rounded-2xl border border-white/10 bg-panel/70">
          {rows.map(({ icon: Icon, title, text, state, tone }) => (
            <div key={title} className="flex items-center gap-5 px-6 py-5 transition-colors hover:bg-white/[0.02]">
              <Icon size={18} className={tone === "amber" ? "text-amber" : "text-acc"} />
              <div className="min-w-0 flex-1">
                <div className="font-medium">{title}</div>
                <div className="mt-0.5 text-sm text-ink/55">{text}</div>
              </div>
              <span
                className={`hidden flex-none items-center gap-1.5 text-xs sm:flex ${tone === "amber" ? "text-amber" : "text-ok"}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${tone === "amber" ? "bg-amber" : "bg-ok"}`} />
                {state}
              </span>
            </div>
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.15} className="mt-6 text-center">
        <a href={doc("SECURITY.md")} className="text-sm text-acc hover:underline">
          Security details →
        </a>
      </Reveal>
    </section>
  );
}
