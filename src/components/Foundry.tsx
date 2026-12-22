import { useState } from "react";
import Rise from "./Rise";
import { asset, doc } from "../lib";

/** Three real options from one Foundry answer, each with the field it sits on. */
const options = [
  { name: "Big bowl", img: "foundry-1", field: "bg-pink", alt: "a red poster with a big yellow bowl of noodles under the words Night Market" },
  { name: "Nine stalls", img: "foundry-2", field: "bg-mint", alt: "a poster of nine colour tiles, one drawing for each stall" },
  { name: "One popsicle", img: "foundry-3", field: "bg-tomato", alt: "a sky blue poster with one huge pink popsicle" },
];

export default function Foundry() {
  const [i, setI] = useState(0);
  return (
    <section id="foundry" className={`transition-colors duration-500 ${options[i].field}`}>
      <div className="wrap grid items-center gap-x-16 gap-y-12 py-24 sm:py-32 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
        <Rise>
          <h2 className="h2">See it before it’s built.</h2>
          <p className="mt-6 text-[19px] leading-[1.5]">
            Ask what something could look like and Foundry makes it: a mockup, a prototype, a chart, a deck. You get a few
            directions and a pick. Say what to change in the chat.
          </p>
          <p className="mt-8 font-semibold">“Draw me a poster for the market.”</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {options.map((o, n) => (
              <button
                key={o.name}
                aria-pressed={n === i}
                onClick={() => setI(n)}
                className={`h-11 rounded-[10px] border-2 border-ink px-4 font-semibold transition-colors ${n === i ? "bg-ink text-white" : "hover:bg-ink/10"}`}
              >
                {o.name}
              </button>
            ))}
          </div>
          <a href={doc("docs/foundry.md")} className="mt-8 inline-block font-semibold underline underline-offset-4">
            Read about Foundry
          </a>
        </Rise>
        <Rise delay={0.08}>
          <div className="shot shadow-[0_40px_80px_-36px_rgba(12,15,26,0.6)]">
            {options.map((o, n) => (
              <img
                key={o.img}
                src={asset(`${o.img}.webp`)}
                alt={n === i ? `Foundry in Demesne showing ${o.alt}` : ""}
                aria-hidden={n !== i}
                width={2880}
                height={1800}
                loading="lazy"
                className="transition-opacity duration-500"
                style={{ opacity: n === i ? 1 : 0, zIndex: n === i ? 1 : 0 }}
              />
            ))}
          </div>
        </Rise>
      </div>
    </section>
  );
}
