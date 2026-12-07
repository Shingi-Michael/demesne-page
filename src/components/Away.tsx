import { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight, Clock, MessagesSquare, Palette, PanelsTopLeft, type LucideIcon } from "lucide-react";
import Reveal, { SectionHead } from "./Reveal";
import { asset, doc, spot } from "../lib";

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
  const sheetY = useTransform(p, [0, 1], [34, -34]);

  return (
    <section id="away" className="relative scroll-mt-10">
      <div aria-hidden className="rule absolute inset-x-0 top-0" />
      <div className="mx-auto max-w-[1120px] px-4 py-32 sm:px-6">
        <SectionHead eyebrow="While you’re away" wide>
          It keeps working <span className="serif">after you close the window.</span>
        </SectionHead>

        <Reveal delay={0.08} className="mt-16">
          <div
            ref={card}
            onMouseMove={spot}
            className="card spot grid items-center gap-10 overflow-hidden p-7 sm:p-11 lg:grid-cols-[1fr_1.05fr]"
          >
            <div aria-hidden className="absolute -top-40 -right-24 h-[420px] w-[420px] rounded-full bg-acc/[0.09] blur-3xl" />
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
                className="block h-auto w-full max-w-[500px] rounded-2xl shadow-[0_40px_90px_-30px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.1)]"
              />
            </motion.figure>
          </div>
        </Reveal>

        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {more.map(({ icon: Icon, title, text, href }, n) => (
            <motion.a
              key={title}
              href={href}
              onMouseMove={spot}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: n * 0.08, ease }}
              whileHover={{ y: -4 }}
              className="card spot group block p-7"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-acc/[0.12] text-acc transition-colors group-hover:bg-acc/20">
                <Icon size={20} strokeWidth={1.8} />
              </span>
              <h3 className="mt-5 flex items-center text-[19px] font-semibold tracking-[-0.015em]">
                {title}
                <ArrowUpRight
                  size={16}
                  className="ml-auto text-dim opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-acc group-hover:opacity-100"
                />
              </h3>
              <p className="mt-2 text-[15px] leading-relaxed text-mute">{text}</p>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
