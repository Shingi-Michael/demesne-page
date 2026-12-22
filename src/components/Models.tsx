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
    <section id="models" className="bg-forest text-white">
      <div className="wrap py-24 sm:py-36">
      <Rise className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:items-end">
        <h2 className="h2 max-w-[10em]">Bring the model you already have.</h2>
        <p className="text-[19px] leading-[1.5] text-white/80">Pick one for each chat, and switch in the middle if it isn’t up to the job.</p>
      </Rise>
      <Rise className="mt-14">
        <ul>
          {sources.map(([name, text, pays]) => (
            <li key={name} className="grid gap-x-10 gap-y-1 border-t border-white/25 py-6 first:border-white md:grid-cols-[minmax(0,4fr)_minmax(0,5fr)_minmax(0,3fr)] md:items-baseline">
              <span className="text-[clamp(1.4rem,2.3vw,1.9rem)] leading-tight font-semibold tracking-[-0.03em]">{name}</span>
              <span className="text-white/80">{text}</span>
              <span className="text-[15px] font-semibold text-asks md:text-right">{pays}</span>
            </li>
          ))}
        </ul>
        <a href={doc("docs/authentication.md")} className="mt-4 inline-block font-semibold underline underline-offset-4">
          Set up a model
        </a>
      </Rise>
      </div>
    </section>
  );
}
