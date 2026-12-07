import { motion } from "motion/react";
import { ArrowRight, ArrowUp, Check, GitBranch, TriangleAlert, type LucideIcon } from "lucide-react";
import { SectionHead } from "./Reveal";
import { doc, spot } from "../lib";

const ease = [0.2, 0.7, 0.2, 1] as const;

const rules: { icon: LucideIcon; title: string; text: string; warn?: boolean }[] = [
  {
    icon: Check,
    title: "Asks first",
    text: "When you’re asking, it checks with you before it writes a file or runs a command.",
  },
  {
    icon: GitBranch,
    title: "Works apart",
    text: "Background runs work in a separate git worktree, never your checkout.",
  },
  {
    icon: ArrowUp,
    title: "You publish",
    text: "Pushing, pull requests, releases and publishing always need your OK.",
  },
  {
    icon: TriangleAlert,
    title: "Runs as you",
    text: "Commands run as your user, not in a sandbox. Know this before a big job.",
    warn: true,
  },
];

export default function Safety() {
  return (
    <section id="safety" className="relative scroll-mt-10">
      <div aria-hidden className="rule absolute inset-x-0 top-0" />
      <div className="mx-auto max-w-[1120px] px-4 py-32 sm:px-6">
        <SectionHead eyebrow="A note on safety">
          <span className="serif">Plain</span> about what it can do.
        </SectionHead>

        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {rules.map(({ icon: Icon, title, text, warn }, n) => (
            <motion.div
              key={title}
              onMouseMove={spot}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: n * 0.08, ease }}
              className={`card spot p-7 ${warn ? "warn" : ""}`}
            >
              <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.25 + n * 0.08 }}
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  warn ? "bg-amber/[0.14] text-amber" : "bg-ok/[0.12] text-ok"
                }`}
              >
                <Icon size={20} strokeWidth={2} />
              </motion.span>
              <h3 className="mt-5 text-[19px] font-semibold tracking-[-0.015em]">{title}</h3>
              <p className={`mt-2 text-[15px] leading-relaxed ${warn ? "text-[#c9ccd4]" : "text-mute"}`}>{text}</p>
            </motion.div>
          ))}
        </div>

        <p className="mt-8 text-center text-sm">
          <a href={doc("SECURITY.md")} className="group inline-flex items-center gap-1.5 text-acc hover:text-white">
            Security details
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </a>
        </p>
      </div>
    </section>
  );
}
