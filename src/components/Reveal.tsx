import { motion } from "motion/react";
import type { ReactNode } from "react";

const ease = [0.2, 0.7, 0.2, 1] as const;

export default function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay, ease }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** The small mono label above a section heading. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-mono text-xs text-dim">{children}</p>;
}

/** A centered section heading: eyebrow, display line, optional lead. */
export function SectionHead({
  eyebrow,
  children,
  lead,
  wide = false,
}: {
  eyebrow: string;
  children: ReactNode;
  lead?: string;
  wide?: boolean;
}) {
  return (
    <Reveal className="flex flex-col items-center text-center">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2
        className={`mt-4 text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.08] font-semibold tracking-[-0.035em] text-ink ${
          wide ? "max-w-[860px]" : "max-w-[820px]"
        }`}
      >
        {children}
      </h2>
      {lead && <p className="mt-4 max-w-[560px] text-[17px] leading-relaxed text-mute">{lead}</p>}
    </Reveal>
  );
}
