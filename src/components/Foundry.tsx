import Phone from "./Phone";
import Pic from "./Pic";
import Rise from "./Rise";
import { doc } from "../lib";

const posters = [
  ["poster-1", "A poster of the red storm at Saturn’s north pole with the words Other Weather across it"],
  ["poster-2", "A cream poster with one disc cut from the skies of six worlds"],
  ["poster-3", "A deep blue poster of Neptune’s clouds with a huge number, 2,000, the speed of its wind"],
];

/** What Foundry makes in the film from one sentence. The phones work here too, and so does the storm that follows. */
export default function Foundry() {
  return (
    <section id="foundry" className="wrap pt-8 pb-24 sm:pb-36">
      <Rise className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,430px)] lg:items-end">
        <h2 className="h2 max-w-[9em]">See it before it’s built.</h2>
        <p className="lead">
          Ask what something could look like and Foundry makes it, so you can open it, use it and say what to change.{" "}
          <a href={doc("docs/foundry.md")} className="link">
            Read about Foundry
          </a>
        </p>
      </Rise>
      <Rise className="mt-20 sm:mt-32">
        <p className="max-w-[23em] text-[clamp(1.35rem,2.5vw,2.3rem)] leading-[1.25] font-medium tracking-[-0.03em]">
          “Make a poster, an app for visitors, and something they can play with.”
        </p>
      </Rise>

      <Rise className="mt-12 sm:mt-16">
        <div className="row">
          {posters.map(([name, alt]) => (
            <Pic key={name} name={name} w={1440} h={1560} sizes="(max-width: 760px) 74vw, 420px" alt={alt} className="h-auto w-full" />
          ))}
        </div>
        <p className="mt-5 text-mute">
          <span className="text-paper">A poster.</span> Three directions, so you can pick one.
        </p>
      </Rise>

      <Rise className="mt-20 sm:mt-32">
        <div className="row mx-auto max-w-[1080px] sm:gap-12!">
          {[2, 3, 5].map((n) => (
            <Phone key={n} start={n} />
          ))}
        </div>
        <p className="mt-7 text-mute sm:text-center">
          <span className="text-paper">An app for visitors.</span> Tap a phone for the next world.
        </p>
      </Rise>
    </section>
  );
}
