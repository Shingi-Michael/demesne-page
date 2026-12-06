import { useState } from "react";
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
    <div className={`overflow-hidden rounded-lg border border-white/12 bg-panel/90 font-mono text-[13px] ${className}`}>
      <div className="flex items-center border-b border-white/8 text-xs" role="tablist" aria-label="Install with">
        {ways.map((w, n) => (
          <button
            key={w.key}
            role="tab"
            aria-selected={n === i}
            onClick={() => setI(n)}
            className={`relative px-4 py-2.5 transition-colors ${
              n === i ? "text-ink" : "text-ink/45 hover:text-ink/75"
            }`}
          >
            {w.label}
            {n === i && <span className="absolute inset-x-4 -bottom-px h-px bg-acc" />}
          </button>
        ))}
        <a href={RELEASES} className="ml-auto px-4 py-2.5 text-ink/45 transition-colors hover:text-ink/80">
          .dmg / .AppImage ↗
        </a>
      </div>
      <div className="flex items-center gap-3 py-3 pr-2 pl-4">
        <span className="text-acc select-none">$</span>
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-lav [scrollbar-width:none]">{cmd}</code>
        <button
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy install command"}
          className={`flex h-8 w-8 flex-none items-center justify-center rounded-md transition-colors ${
            copied ? "text-ok" : "text-ink/50 hover:bg-white/6 hover:text-ink"
          }`}
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
        </button>
      </div>
    </div>
  );
}
