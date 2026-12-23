import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import Pic from "./Pic";
import Rise from "./Rise";
import { doc, prefersReducedMotion } from "../lib";

const lights = [
  { name: "Blue is working", text: "It has its own branch and its own copy of the files. Yours stay as they are.", dot: "bg-work", alt: "Three threads working: Mars room, Japanese edition and Jupiter room" },
  { name: "Green is ready", text: "Its work is finished. Read the diff, then merge it. Only you can.", dot: "bg-ready", alt: "Two threads working. Japanese edition is ready, with a Merge button" },
  { name: "Amber asks you", text: "It hit a choice that is yours. The question comes to the chat you are already in.", dot: "bg-asks", alt: "Jupiter room asks you, with an Answer button" },
];
const pages = [
  ["page-1", "The Mars page: the word Mars standing on orange dunes"],
  ["page-2", "The Japanese edition, with six worlds as upright bands"],
  ["page-3", "The Jupiter page, with the Earth drawn to scale inside the Great Red Spot"],
];

export default function Threads() {
  const [i, setI] = useState(0), [mine, setMine] = useState(false);
  const box = useRef<HTMLDivElement>(null), seen = useInView(box, { amount: 0.6 });
  /* The lights change by themselves until you choose one. */
  useEffect(() => {
    if (!seen || mine || prefersReducedMotion()) return;
    const id = setTimeout(() => setI((i + 1) % 3), i === 2 ? 4200 : 2600);
    return () => clearTimeout(id);
  }, [seen, mine, i]);
  return (
    <section id="threads" className="wrap py-28 sm:py-44">
      <Rise className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,430px)] lg:items-end">
        <h2 className="h2">Three jobs at once. One place to answer.</h2>
        <p className="lead">
          Split work that doesn’t depend on itself into threads, up to six side by side.{" "}
          <a href={doc("docs/threads.md")} className="link">
            Read about threads
          </a>
        </p>
      </Rise>
      <Rise className="mt-14 sm:mt-20">
        <div ref={box} className="relative mx-auto aspect-[4180/1158] max-w-[1080px]">
          {lights.map((l, n) => (
            <Pic
              key={l.name} name={`jobs-${n + 1}`} w={2090} h={579} sizes="(max-width: 1100px) 92vw, 1080px" alt={n === i ? l.alt : ""} aria-hidden={n !== i}
              className="absolute inset-0 h-full w-full rounded-[clamp(12px,3.2vw,35px)] ring-1 ring-white/12 transition-opacity duration-300" style={{ opacity: n === i ? 1 : 0 }}
            />
          ))}
        </div>
        <div className="mx-auto mt-8 grid max-w-[1080px] gap-x-8 gap-y-2 sm:grid-cols-3">
          {lights.map((l, n) => (
            <button key={l.name} aria-pressed={n === i} onClick={() => (setI(n), setMine(true))} className={`rounded-lg py-2 text-left transition-opacity ${n === i ? "" : "opacity-60 hover:opacity-100"}`}>
              <span className="flex items-center gap-2.5 font-semibold">
                <span className={`h-2.5 w-2.5 rounded-full ${l.dot}`} />
                {l.name}
              </span>
              <span className="mt-1.5 block text-[15.5px] leading-snug text-mute">{l.text}</span>
            </button>
          ))}
        </div>
      </Rise>
      <Rise className="mt-20 sm:mt-28">
        <div className="row">
          {pages.map(([name, alt]) => (
            <Pic key={name} name={name} w={1200} h={1634} sizes="(max-width: 760px) 74vw, 420px" alt={alt} className="h-auto w-full rounded-[10px]" />
          ))}
        </div>
        <p className="mt-5 text-mute">
          <span className="text-paper">Three pages come back.</span> You read each one and decide what to merge.
        </p>
      </Rise>
    </section>
  );
}
