import Pic from "./Pic";
import Rise from "./Rise";
import { doc } from "../lib";

/** The composer's five modes, in the app's own words. */
const modes = [
  ["Ask", "Every edit and command asks first."],
  ["Accept edits", "File edits run without asking. Commands and deletes still ask."],
  ["Plan", "Reads and proposes a plan. Changes nothing."],
  ["Auto", "Edits and commands run without asking."],
  ["Orchestrate", "Plans and runs threads. The threads do the work, this chat never edits."],
];

export default function Permissions() {
  return (
    <section id="permissions" className="wrap py-28 sm:py-44">
      <Rise>
        <h2 className="h2 max-w-[10em]">You set how far it goes.</h2>
      </Rise>
      <div className="mt-12 grid gap-x-16 gap-y-12 sm:mt-16 lg:grid-cols-2 lg:items-start">
        <Rise>
          <Pic
            name="allow" w={2200} h={1300} sizes="(max-width: 1024px) 92vw, 640px"
            alt="A change waiting in Demesne: Edit index.html, with Allow, Always and Deny, and the lines it adds and removes underneath"
            className="h-auto w-full rounded-[14px] ring-1 ring-white/12"
          />
          <p className="mt-6 text-[15px] text-mute">
            Commands run as your user, not in a sandbox. Threads and scheduled chats work without asking. Pushing, opening
            pull requests and publishing still need your OK.{" "}
            <a href={doc("SECURITY.md")} className="link">
              Security details
            </a>
          </p>
        </Rise>
        <Rise delay={0.08}>
          <dl>
            {modes.map(([name, text]) => (
              <div key={name} className="grid gap-x-8 gap-y-1 border-t border-hair py-5 sm:grid-cols-[170px_1fr] sm:items-baseline">
                <dt className="text-xl font-semibold tracking-[-0.025em]">{name}</dt>
                <dd className="text-mute">{text}</dd>
              </div>
            ))}
          </dl>
        </Rise>
      </div>
    </section>
  );
}
