import { motion } from "motion/react";
import { ArrowUpRight, Clock, MessagesSquare, Palette, PanelsTopLeft, type LucideIcon } from "lucide-react";
import { SectionHead } from "./Reveal";
import { doc } from "../lib";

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

export default function More() {
  return (
    <section id="more" className="relative scroll-mt-10">
      <div aria-hidden className="rule absolute inset-x-0 top-0" />
      <div className="mx-auto max-w-[1120px] px-4 py-32 sm:px-6">
        <SectionHead eyebrow="Beyond the chat">More than a chat window.</SectionHead>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
