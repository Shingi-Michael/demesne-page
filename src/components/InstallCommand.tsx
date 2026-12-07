import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { useCopy, RELEASES } from "../lib";

const ways = [
  {
    key: "curl",
    label: "curl",
    cmd: "curl -fsSL https://raw.githubusercontent.com/shingi-michael/demesne-cli/main/install.sh | sh",
  },
  {
    key: "gh",
    label: "GitHub CLI",
    cmd: "gh api repos/shingi-michael/demesne-cli/contents/install.sh -H 'Accept: application/vnd.github.raw' | sh",
  },
] as const;

/** Install box in the app's own language: mono, hairline, one row of tabs. */
export default function InstallCommand({ className = "" }: { className?: string }) {
  const [i, setI] = useState(0);
  const { cmd } = ways[i];
  const { copied, copy } = useCopy(cmd);

  return (
    <div
      className={`overflow-hidden rounded-2xl border border-white/12 bg-[#0a0c12]/85 text-left font-mono text-[13px] backdrop-blur ${className}`}
    >
      <div className="flex items-center border-b border-white/8 text-xs" role="tablist" aria-label="Install with">
        {ways.map((w, n) => (
          <button
            key={w.key}
            role="tab"
            aria-selected={n === i}
            onClick={() => setI(n)}
            className={`relative px-4 py-3 transition-colors ${n === i ? "text-ink" : "text-dim hover:text-ink"}`}
          >
            {w.label}
            {n === i && <motion.span layoutId={`tab-${className}`} className="absolute inset-x-4 -bottom-px h-px bg-acc" />}
          </button>
        ))}
        <a href={RELEASES} className="ml-auto px-4 py-3 text-dim transition-colors hover:text-ink">
          .dmg / .AppImage ↗
        </a>
      </div>
      <div className="flex items-center gap-3 py-2 pr-2 pl-4">
        <span className="text-acc select-none">$</span>
        <code className="min-w-0 flex-1 overflow-x-auto py-1.5 whitespace-nowrap text-lav [scrollbar-width:none]">{cmd}</code>
        <button
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy install command"}
          className={`relative flex h-10 w-10 flex-none items-center justify-center rounded-xl transition-colors ${
            copied ? "bg-ok/10 text-ok" : "bg-white/6 text-ink hover:bg-white/12"
          }`}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={copied ? "y" : "n"}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              {copied ? <Check size={15} /> : <Copy size={15} />}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
    </div>
  );
}
