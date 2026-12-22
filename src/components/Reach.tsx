import Pic from "./Pic";
import Rise from "./Rise";
import { doc } from "../lib";

const shown = [
  { name: "A schedule", text: "Say when and what. At its time, the job opens as a chat, even with the window closed.", href: "docs/desktop.md", img: "scheduled", tone: "bg-[#c8b6ff]", alt: "Demesne’s Scheduled page with three routines, such as listing the pull requests waiting on me every weekday at 8:30" },
  { name: "Memory", text: "What it learned about you and this project, line by line. Change a line, or take it away.", href: "docs/memory.md", img: "memory", tone: "bg-[#ffb48a]", alt: "Demesne’s Memory page listing what it learned, such as ask before pushing to any branch" },
];
const more = [
  ["Its own browser", "Clicks through your web app to check that it works. You can watch.", "docs/browser.md"],
  ["Your apps", "Looks at a Mac or Windows app, presses its buttons and types, with its own pointer.", "docs/computer-use.md"],
  ["GitHub", "Commits, opens the pull request, waits for checks, and fixes what fails.", "docs/github-tools.md"],
  ["Other agents", "Finds Claude Code, Codex and Gemini on your machine and opens them as chats.", "docs/agents.md"],
];

export default function Reach() {
  return (
    <section data-field="#ffffff" className="wrap py-24 sm:py-32">
      <Rise>
        <h2 className="h2 max-w-[12em]">It keeps going when you step away.</h2>
      </Rise>
      <div className="mt-12 grid gap-5 lg:grid-cols-2">
        {shown.map((s, n) => (
          <Rise key={s.name} delay={n * 0.08}>
            <a href={doc(s.href)} className={`group flex h-full flex-col overflow-hidden rounded-[20px] ${s.tone}`}>
              <span className="block p-7 pb-0 sm:p-9 sm:pb-0">
                <span className="block text-[1.7rem] leading-tight font-semibold tracking-[-0.03em] decoration-2 underline-offset-[5px] group-hover:underline">{s.name}</span>
                <span className="mt-2 block max-w-[27em]">{s.text}</span>
              </span>
              <span className="mt-8 ml-7 block overflow-hidden rounded-tl-[14px] sm:ml-9">
                <Pic name={s.img} w={1300} h={740} sizes="(max-width: 1024px) 92vw, 600px" alt={s.alt} className="block w-full origin-top-left transition-transform duration-500 ease-out group-hover:scale-[1.025]" />
              </span>
            </a>
          </Rise>
        ))}
      </div>
      <Rise className="mt-14 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {more.map(([name, text, href]) => (
          <a key={name} href={doc(href)} className="group block border-t-2 border-ink pt-5">
            <span className="text-xl font-semibold tracking-[-0.02em] underline-offset-4 group-hover:underline">{name}</span>
            <span className="mt-1.5 block text-[16px] text-mute">{text}</span>
          </a>
        ))}
      </Rise>
    </section>
  );
}
