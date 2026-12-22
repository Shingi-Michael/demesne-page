import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import Rise from "./Rise";
import { asset, doc } from "../lib";

/** `at` is the thread's line in the picture: left, top, width, height in percent. */
const lights = [
  { tone: "bg-work", name: "Blue is working", text: "It has its own branch and its own copy of the files. Yours stay as they are.", at: [27.4, 19.6, 46.6, 4.5] },
  { tone: "bg-asks", name: "Amber asks you", text: "It hit a choice that is yours. The question comes to the chat you are already in.", at: [27.05, 54.3, 47.2, 26] },
  { tone: "bg-ready", name: "Green is ready", text: "Its work was checked against the brief. Read the diff, then merge it. Only you can.", at: [27.4, 15.4, 46.6, 4.4] },
];

export default function Threads() {
  const [on, setOn] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "start 0.25"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const at = on === null ? null : lights[on].at;

  return (
    <section id="threads" className="bg-night text-star">
      <div className="wrap py-24 sm:py-36">
        <Rise className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)] lg:items-end">
          <h2 className="h2 max-w-[11em]">Three jobs at once. One place to answer.</h2>
          <p className="text-[19px] leading-[1.5] text-dust">
            Split work that doesn’t depend on itself into threads, up to six side by side. Each one shows a light, and
            you only step in when one turns amber.
          </p>
        </Rise>

        <motion.div ref={box} style={{ scale }} className="mt-14 sm:mt-20">
          <div className="shot chat ring-1 ring-seam">
            <div className="film">
              <img
                src={asset("threads.webp")}
                alt="A Demesne chat running three threads: Write the changelog asks a question, Test leap years is ready to merge, Export invoices as CSV is still running"
                width={2560}
                height={1600}
                loading="lazy"
              />
              <motion.div
                aria-hidden
                initial={false}
                animate={at ? { left: `${at[0]}%`, top: `${at[1]}%`, width: `${at[2]}%`, height: `${at[3]}%`, opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
                className="absolute rounded-[10px] shadow-[0_0_0_3000px_rgba(7,8,12,0.72)]"
              />
            </div>
          </div>
        </motion.div>

        <div className="mt-8 grid md:grid-cols-3 md:gap-x-10">
          {lights.map((l, n) => (
            <button
              key={l.name}
              aria-pressed={on === n}
              onClick={() => setOn(on === n ? null : n)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setOn(n)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setOn(null)}
              className="flex gap-4 border-t border-seam py-5 text-left md:border-0 md:py-2"
            >
              <span className={`mt-[7px] h-3 w-3 flex-none rounded-full ${l.tone}`} />
              <span>
                <span className="block text-lg font-semibold">{l.name}</span>
                <span className="mt-1 block text-[16px] leading-normal text-dust">{l.text}</span>
              </span>
            </button>
          ))}
        </div>
        <a href={doc("docs/threads.md")} className="mt-8 inline-block font-medium text-work underline-offset-4 hover:underline">
          Read about threads
        </a>
      </div>
    </section>
  );
}
