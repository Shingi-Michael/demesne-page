import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight, Clock, MessagesSquare, Palette, PanelsTopLeft, type LucideIcon } from "lucide-react";
import Reveal, { SectionHead } from "./Reveal";
import { asset, doc } from "../lib";

const ease = [0.2, 0.7, 0.2, 1] as const;

const more: { icon: LucideIcon; title: string; text: string; href: string }[] = [
  {
    icon: Clock,
    title: "Scheduled",
    text: "Chats that start on their own: every weekday at 9, list the PRs waiting on me.",
    href: doc("docs/desktop.md"),
  },
  {
    icon: PanelsTopLeft,
    title: "Foundry",
    text: "Make a page, a deck or a document beside the chat, and change it by talking.",
    href: doc("docs/foundry.md"),
  },
  {
    icon: Palette,
    title: "Themes",
    text: "Ask for a look and the model makes the theme. Milky Way ships as the default.",
    href: doc("docs/themes.md"),
  },
  {
    icon: MessagesSquare,
    title: "Agents",
    text: "Other agents on your machine can message a Demesne chat and hand it work.",
    href: doc("docs/heartbeat.md"),
  },
];

export default function Away() {
  const card = useRef<HTMLDivElement>(null);

  // Drive's sheet drifts up a little as its card crosses the screen.
  const { scrollYProgress } = useScroll({ target: card, offset: ["start end", "end start"] });
  const p = useSpring(scrollYProgress, { stiffness: 120, damping: 26, mass: 0.5 });
  const sheetY = useTransform(p, [0, 1], [14, -14]);

  return (
    <section id="away" className="relative scroll-mt-10">
      <div aria-hidden className="rule absolute inset-x-0 top-0" />
      <div className="mx-auto max-w-[1120px] px-4 py-32 sm:px-6">
        <SectionHead eyebrow="While you’re away" wide>
          It keeps working after you close the window.
        </SectionHead>

        <Reveal delay={0.08} className="mt-16">
          <div
            ref={card}
            className="card grid items-center gap-10 overflow-hidden p-7 sm:p-11 lg:grid-cols-[1fr_1.05fr]"
          >
            <div className="relative">
              <p className="font-mono text-xs text-acc">Drive</p>
              <h3 className="mt-3 text-[clamp(1.65rem,3vw,2.25rem)] leading-[1.12] font-semibold tracking-[-0.03em]">
                It finds the next thing worth doing.
              </h3>
              <p className="mt-4 max-w-[420px] text-[17px] leading-relaxed text-mute">
                Drive reads failing checks, open PRs and unfinished work, suggests what to do next, and runs it in its
                own branch while you are away. You apply, open a PR or discard.
              </p>
              <a
                href={doc("docs/agent-drive.md")}
                className="group mt-6 inline-flex items-center gap-1.5 text-sm text-acc hover:text-white"
              >
                How Drive works
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </a>
            </div>
            <motion.figure style={{ y: sheetY }} className="relative flex justify-center">
              <img
                src={asset("demesne-drive-sheet.webp")}
                alt="Drive’s sheet in the app: three things it could do next, each with the check that proves it"
                width={682}
                height={548}
                loading="lazy"
                className="block h-auto w-full max-w-[500px] rounded-lg shadow-[0_30px_70px_-30px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.1)]"
              />
            </motion.figure>
          </div>
        </Reveal>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {more.map(({ icon: Icon, title, text, href }, n) => (
            <motion.a
              key={title}
              href={href}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.5, delay: n * 0.05, ease }}
              className="card group block p-6"
            >
              <Icon size={18} strokeWidth={1.7} className="text-mute" />
              <h3 className="mt-4 flex items-center text-base font-semibold">
                {title}
                <ArrowUpRight
                  size={16}
                  className="ml-auto text-dim opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-acc group-hover:opacity-100"
                />
              </h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-mute">{text}</p>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
