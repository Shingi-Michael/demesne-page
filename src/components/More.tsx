import Rise from "./Rise";
import { doc, REPO } from "../lib";

const more = [
  ["Schedules", "Say when and what. At its time, the job opens as a chat, even with the window closed.", doc("docs/desktop.md")],
  ["Memory", "What it learned about you and this project, line by line. Change a line, or take it away.", doc("docs/memory.md")],
  ["Its own browser", "Clicks through your web app to check that it works. You can watch.", doc("docs/browser.md")],
  ["Your apps", "Looks at a Mac or Windows app, presses its buttons and types, with its own pointer.", doc("docs/computer-use.md")],
  ["GitHub", "Commits, opens the pull request, waits for checks, and fixes what fails.", doc("docs/github-tools.md")],
  ["Other agents", "Finds Claude Code, Codex and Gemini on your machine and opens them as chats.", doc("docs/agents.md")],
  ["Themes", "Pick one, bring a palette file, or describe a mood and the model mixes one for you.", doc("docs/themes.md")],
  ["Open source", "MIT licensed. Every line of it is on GitHub.", REPO],
];

export default function More() {
  return (
    <section className="wrap pb-16 sm:pb-24">
      <Rise>
        <h2 className="text-[clamp(1.6rem,2.6vw,2.4rem)] leading-tight font-semibold tracking-[-0.04em]">And the rest of it</h2>
      </Rise>
      <Rise className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {more.map(([name, text, href]) => (
          <a key={name} href={href} className="group block border-t border-hair pt-5 transition-colors hover:border-paper">
            <span className="block text-lg font-semibold tracking-[-0.025em]">{name}</span>
            <span className="mt-1.5 block text-[15.5px] leading-snug text-mute">{text}</span>
          </a>
        ))}
      </Rise>
    </section>
  );
}
