import Reveal from "./Reveal";
import { doc } from "../lib";

const rows = [
  ["Foundry", "Make a page, a deck or a document beside the chat, and change it by talking.", "docs/README.md"],
  ["Scheduled", "Chats that start on their own: every weekday at 9, list the PRs waiting on me.", "docs/configuration.md"],
  ["Drive", "When you’re away, it can pick up unfinished work in its own branch for you to review.", "docs/agent-drive.md"],
  ["Themes", "Ask for a look and the model makes the theme. Milky Way ships as the default.", "docs/configuration.md"],
  ["Agents", "Other agents on your machine can message a Demesne chat and hand it work.", "docs/architecture.md"],
] as const;

export default function More() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-32">
      <div className="grid gap-12 lg:grid-cols-[5fr_7fr]">
        <Reveal>
          <p className="font-mono text-xs text-ring">Also in the app</p>
          <h2 className="mt-5 max-w-[12ch] text-[clamp(2rem,3.6vw,3rem)] leading-[1.05] font-semibold tracking-[-0.03em]">
            One window for the work around the code.
          </h2>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="border-t border-white/10">
            {rows.map(([name, text, href]) => (
              <a
                key={name}
                href={doc(href)}
                className="group grid grid-cols-[7.5rem_1fr_auto] items-baseline gap-6 border-b border-white/10 py-5 transition-colors hover:bg-white/[0.02]"
              >
                <span className="font-medium">{name}</span>
                <span className="text-sm leading-relaxed text-ink/55 group-hover:text-ink/75">{text}</span>
                <span className="font-mono text-xs text-ink/25 transition-colors group-hover:text-acc">↗</span>
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
