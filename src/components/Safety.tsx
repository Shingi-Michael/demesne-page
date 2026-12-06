import Reveal from "./Reveal";
import { doc } from "../lib";

const rules = [
  ["Asks first", "When you’re asking, it checks with you before it writes a file or runs a command.", "ok"],
  ["Works apart", "Background runs work in a separate git worktree, never your checkout.", "ok"],
  ["You publish", "Pushing, pull requests, releases and publishing always need your OK.", "ok"],
  ["Runs as you", "Commands run as your user, not in a sandbox. Know this before a big job.", "amber"],
] as const;

export default function Safety() {
  return (
    <section id="safety" className="scroll-mt-12 border-t border-white/8">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-6 py-32 lg:grid-cols-[5fr_7fr]">
        <Reveal>
          <p className="font-mono text-xs text-ring">A note on safety</p>
          <h2 className="mt-5 max-w-[12ch] text-[clamp(2rem,3.6vw,3rem)] leading-[1.05] font-semibold tracking-[-0.03em]">
            Plain about what it can do.
          </h2>
          <a href={doc("SECURITY.md")} className="mt-8 inline-block font-mono text-xs text-acc hover:underline">
            Security details →
          </a>
        </Reveal>
        <Reveal delay={0.08}>
          <dl className="grid gap-px overflow-hidden rounded-lg border border-white/10 bg-white/10 sm:grid-cols-2">
            {rules.map(([title, text, tone]) => (
              <div key={title} className="bg-space p-6">
                <dt className="flex items-center gap-2 font-medium">
                  <span className={`h-1.5 w-1.5 rounded-full ${tone === "amber" ? "bg-amber" : "bg-ok"}`} />
                  {title}
                </dt>
                <dd className="mt-2 text-sm leading-relaxed text-ink/55">{text}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
