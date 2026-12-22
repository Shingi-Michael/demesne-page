import Rise from "./Rise";
import { asset, doc } from "../lib";

export default function Foundry() {
  return (
    <section id="foundry" className="bg-[#d5deea]">
      <div className="wrap grid items-center gap-x-16 gap-y-12 py-24 sm:py-32 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <Rise>
          <h2 className="h2">See it before it’s built.</h2>
          <p className="mt-6 text-[19px] leading-[1.5] text-mute">
            Ask what something could look like and Foundry makes the page: a mockup, a prototype, a chart, a deck. Say
            what to change in the chat and the next version is drawn beside it.
          </p>
          <a href={doc("docs/foundry.md")} className="mt-6 inline-block font-medium text-link underline-offset-4 hover:underline">
            Read about Foundry
          </a>
        </Rise>
        <Rise delay={0.08}>
          <div className="shot shadow-[0_40px_80px_-36px_rgba(11,15,23,0.6)]">
            <img
              src={asset("foundry.webp")}
              alt="Foundry in Demesne showing a payment reminder email it made: Invoice 1042 was due on Feb 28, with the amount and one Pay button"
              width={2560}
              height={1600}
              loading="lazy"
            />
          </div>
          <p className="mt-4 text-[15px] text-mute">Asked for with “Show me what the overdue reminder email could look like.”</p>
        </Rise>
      </div>
    </section>
  );
}
