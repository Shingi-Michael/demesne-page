import { AnimatePresence, motion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { useCopy } from "../lib";

export default function InstallCommand({ cmd, className = "" }: { cmd: string; className?: string }) {
  const { copied, copy } = useCopy(cmd);
  return (
    <div
      className={`group flex items-center gap-3 rounded-xl border border-white/10 bg-panel/80 py-2 pr-2 pl-4 font-mono text-[13px] text-lav shadow-[0_0_0_1px_rgba(169,196,255,0.03),0_20px_40px_-20px_rgba(0,0,0,0.8)] backdrop-blur ${className}`}
    >
      <span className="text-acc select-none">$</span>
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap [scrollbar-width:none]">{cmd}</code>
      <button
        onClick={copy}
        aria-label={copied ? "Copied" : "Copy install command"}
        className={`relative flex h-8 w-20 flex-none items-center justify-center gap-1.5 overflow-hidden rounded-lg border font-sans text-xs transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc active:scale-95 ${
          copied
            ? "border-ok/40 bg-ok/15 text-ok"
            : "border-acc/30 bg-acc/10 text-acc hover:bg-acc/20"
        }`}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={copied ? "y" : "n"}
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -14, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="flex items-center gap-1.5"
          >
            {copied ? <Check size={13} /> : <Copy size={13} />}
            {copied ? "Copied" : "Copy"}
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  );
}
