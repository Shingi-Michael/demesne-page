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
    <section id="permissions" data-field="#ffffff" className="wrap py-24 sm:py-36">
      <div className="grid gap-x-16 gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Rise>
          <h2 className="h2">You set how far it goes.</h2>
          <p className="mt-6 max-w-[27em] text-[19px] leading-[1.5] text-mute">
            One word in the composer decides what needs your OK. Change it in the middle of a chat with a click.
          </p>
          <Pic
            name="approve"
            w={1080}
            h={720}
            sizes="(max-width: 1024px) 92vw, 500px"
            alt="The approval bar in Demesne: Edit index.html, with Allow, Always and Deny, and the diff underneath"
            className="mt-10 w-full rounded-[14px]"
          />
        </Rise>
        <Rise delay={0.08}>
          <dl>
            {modes.map(([name, text]) => (
              <div key={name} className="grid gap-x-8 gap-y-1 border-t border-hair py-5 first:border-ink sm:grid-cols-[180px_1fr]">
                <dt className="text-xl font-semibold tracking-[-0.02em]">{name}</dt>
                <dd className="text-mute sm:pt-0.5">{text}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 rounded-xl bg-asks p-6 sm:p-7">
            <p className="font-semibold">Know this before a big job</p>
            <p className="mt-1.5">
              Commands run as your user, not in a sandbox. Threads and scheduled chats work without asking. Pushing,
              opening pull requests and publishing still need your OK.{" "}
              <a href={doc("SECURITY.md")} className="link">
                Security details
              </a>
            </p>
          </div>
        </Rise>
      </div>
    </section>
  );
}
