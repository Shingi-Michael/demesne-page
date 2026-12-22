import Rise from "./Rise";
import { doc } from "../lib";

const tools = [
  ["Its own browser", "Clicks through your web app to check that it works. You can watch.", "docs/browser.md"],
  ["Your apps", "Looks at a Mac or Windows app, presses its buttons and types, with its own pointer.", "docs/computer-use.md"],
  ["GitHub", "Commits, opens the pull request, waits for checks, and fixes what fails.", "docs/github-tools.md"],
  ["A schedule", "“Every weekday at 8:30, list the pull requests waiting on me.”", "docs/desktop.md"],
  ["Memory", "Keeps what it learns about you and the project in files you can read and edit.", "docs/memory.md"],
  ["Other agents", "Finds Claude Code, Codex and Gemini on your machine and opens them as chats.", "docs/agents.md"],
];

export default function Reach() {
  return (
    <section className="wrap py-24 sm:py-36">
      <Rise>
        <h2 className="h2 max-w-[12em]">And what it can reach.</h2>
      </Rise>
      <Rise className="mt-12 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {tools.map(([name, text, href]) => (
          <a key={name} href={doc(href)} className="group block border-t-2 border-ink pt-5">
            <span className="text-xl font-semibold tracking-[-0.02em] underline-offset-4 group-hover:underline">{name}</span>
            <span className="mt-1.5 block max-w-[24em] text-mute">{text}</span>
          </a>
        ))}
      </Rise>
    </section>
  );
}
