import { useState } from "react";
import Pic from "./Pic";
import Rise from "./Rise";
import { doc } from "../lib";
import { useStage } from "../three/stage";

/** Three real options from one Foundry answer, each with the field it sits on. */
const options = [
  { name: "The eye", img: "foundry-1", field: "#ff8272", alt: "a poster of the red storm at Saturn’s north pole with the words Other Weather across it" },
  { name: "Six skies", img: "foundry-2", field: "#a3dcc6", alt: "a cream poster with one disc cut from the skies of six worlds" },
  { name: "Two thousand", img: "foundry-3", field: "#ffcf5c", alt: "a deep blue poster of Neptune’s clouds with a huge number, 2,000, the speed of its wind" },
];

export default function Foundry() {
  const [i, setI] = useState(0);
  const stage = useStage("foundry", { pick: i });
  return (
    <section id="foundry" data-field={options[i].field} className="transition-colors duration-500" style={{ backgroundColor: options[i].field }}>
      <div className="wrap grid items-center gap-x-16 gap-y-12 py-24 sm:py-32 lg:grid-cols-[minmax(0,3.6fr)_minmax(0,8.4fr)]">
        <Rise>
          <h2 className="h2">See it before it’s built.</h2>
          <p className="mt-6 text-[19px] leading-[1.5]">
            Ask what something could look like and Foundry makes it: a mockup, a prototype, a chart, a deck. You get a few
            directions and a pick. Say what to change in the chat.
          </p>
          <p className="mt-8 font-semibold">“Draw me a poster for the exhibition.”</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {options.map((o, n) => (
              <button
                key={o.name}
                aria-pressed={n === i}
                onClick={() => setI(n)}
                className={`h-11 rounded-[10px] border-2 border-ink px-4 font-semibold transition ${n === i ? "bg-ink text-white" : "hover:bg-ink/10 active:scale-[0.97]"}`}
              >
                {o.name}
              </button>
            ))}
          </div>
          <a href={doc("docs/foundry.md")} className="link mt-8 inline-block">
            Read about Foundry
          </a>
        </Rise>
        <Rise delay={0.08} className="bleed">
          <div ref={stage} className="shot window">
            {options.map((o, n) => (
              <Pic
                key={o.img}
                name={o.img}
                w={2880}
                h={1800}
                sizes="(max-width: 1024px) 92vw, 66vw"
                alt={n === i ? `Foundry in Demesne showing ${o.alt}` : ""}
                aria-hidden={n !== i}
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
