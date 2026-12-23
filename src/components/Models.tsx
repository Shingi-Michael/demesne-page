import Rise from "./Rise";
import { doc } from "../lib";

const sources = [
  ["Your own hardware", "A local model server on this computer or your network.", "Nothing to pay, works offline"],
  ["Codex", "Sign in once. It uses your plan’s limits and never spends credits.", "Your Codex plan"],
  ["Claude and Gemini", "On your plans, through Claude Code and Antigravity.", "Your Claude or Google plan"],
  ["OpenRouter", "One account for every model it hosts.", "Pay per use"],
  ["An API key", "Claude, Gemini, or any service that speaks OpenAI’s format.", "Pay per use"],
];

export default function Models() {
  return (
    <section id="models" className="wrap pb-28 sm:pb-44">
      <Rise className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,430px)] lg:items-end">
        <h2 className="h2 max-w-[10em]">Bring the model you already have.</h2>
        <p className="lead">
          Pick one for each chat, and switch in the middle if it isn’t up to the job.{" "}
          <a href={doc("docs/authentication.md")} className="link">
            Set up a model
          </a>
        </p>
      </Rise>
      <Rise className="mt-14">
        <ul>
          {sources.map(([name, text, pays]) => (
            <li key={name} className="grid gap-x-10 gap-y-1 border-t border-hair py-6 md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,3fr)] md:items-baseline">
              <span className="text-[clamp(1.35rem,2.1vw,1.8rem)] leading-tight font-semibold tracking-[-0.035em]">{name}</span>
              <span className="text-mute">{text}</span>
              <span className="text-[15px] text-paper/85 md:text-right">{pays}</span>
            </li>
          ))}
        </ul>
      </Rise>
    </section>
  );
}
