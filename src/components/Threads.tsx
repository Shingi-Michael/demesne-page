import { useState } from "react";
import { motion } from "motion/react";
import Pic from "./Pic";
import Rise from "./Rise";
import { doc } from "../lib";
import { useStage } from "../three/stage";

/** `at` is the thread's place in the flat picture: left, top, width, height in percent. In 3D its own window comes forward. */
const lights = [
  { tone: "#8badff", name: "Blue is working", text: "It has its own branch and its own copy of the files. Yours stay as they are.", at: [29.3, 21.1, 42.7, 4.5] },
  { tone: "#ffc21a", name: "Amber asks you", text: "It hit a choice that is yours. The question comes to the chat you are already in.", at: [28.8, 55.7, 43.7, 27.8] },
  { tone: "#5bd88f", name: "Green is ready", text: "Its work is finished. Read the diff, then merge it. Only you can.", at: [29.3, 16.5, 42.7, 4.5] },
];

export default function Threads() {
  const [on, setOn] = useState<number | null>(null);
  const at = on === null ? null : lights[on].at;
  const stage = useStage("threads", { on });
  const tone = lights[on ?? 1].tone;

  return (
    <section id="threads" data-field={tone} className="transition-colors duration-500" style={{ backgroundColor: tone }}>
      <div className="wrap py-24 sm:py-32">
        <Rise className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:items-end">
          <h2 className="h2 max-w-[11em]">Three jobs at once. One place to answer.</h2>
          <p className="text-[19px] leading-[1.5]">
            Split work that doesn’t depend on itself into threads, up to six side by side. Each one shows a light, and
            you only step in when one turns amber.
          </p>
        </Rise>

        <Rise className="mt-12 grid gap-x-12 gap-y-8 sm:mt-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]">
          <div className="order-2 flex flex-col lg:order-1">
            {lights.map((l, n) => (
              <button
                key={l.name}
                aria-pressed={on === n}
                onClick={() => setOn(on === n ? null : n)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setOn(n)}
                onPointerLeave={(e) => e.pointerType === "mouse" && setOn(null)}
                className="flex gap-4 border-t-2 border-ink py-5 text-left"
              >
                <span className="mt-1 h-[18px] w-[18px] flex-none rounded-full border-[3px] border-ink" style={{ background: l.tone }} />
                <span>
                  <span className="block text-xl font-semibold tracking-[-0.02em]">{l.name}</span>
                  <span className="mt-1 block text-[16px] leading-normal">{l.text}</span>
                </span>
              </button>
            ))}
            <a href={doc("docs/threads.md")} className="link mt-3 self-start lg:mt-auto">
              Read about threads
            </a>
          </div>
          <div ref={stage} className="shot chat window order-1 lg:order-2">
            <div className="film">
              <Pic name="threads" w={2400} h={1500} sizes="(max-width: 700px) 176vw, (max-width: 1024px) 92vw, 920px" alt="A Demesne chat in the light theme running three threads: Stall map asks which way the map should face, Spanish version is ready to merge, Opening hours is still running. Each thread has its own window with the page it is building" />
              <motion.div
                aria-hidden
                initial={false}
                animate={at ? { left: `${at[0]}%`, top: `${at[1]}%`, width: `${at[2]}%`, height: `${at[3]}%`, opacity: 1 } : { opacity: 0 }}
                transition={{ duration: 0.45, ease: [0.2, 0.7, 0.2, 1] }}
                className="absolute rounded-[10px] shadow-[0_0_0_3000px_rgba(12,15,26,0.5)]"
              />
            </div>
          </div>
        </Rise>
      </div>
    </section>
  );
}
