import { Check, Copy } from "lucide-react";
import { INSTALL, RELEASES, useCopy, usePlatform } from "../lib";

/** The two ways in: the download, and the command to copy. */
export default function Install() {
  const os = usePlatform();
  const { copied, copy } = useCopy(INSTALL);
  return (
    <div className="flex w-full max-w-[620px] flex-col gap-3 sm:flex-row">
      <a href={RELEASES} className="flex h-[52px] flex-none items-center justify-center rounded-[12px] bg-paper px-6 font-semibold text-space transition hover:bg-white active:scale-[0.98]">
        {os ? `Download for ${os}` : "Download Demesne"}
      </a>
      <button
        onClick={copy}
        aria-label={copied ? "Install command copied" : "Copy the install command"}
        className="flex h-[52px] min-w-0 flex-none items-center gap-3 rounded-[12px] border border-white/20 bg-space/60 px-4 text-left font-mono text-[13px] text-mute backdrop-blur-md transition hover:border-white/50 active:scale-[0.99] sm:flex-1"
      >
        <span className="min-w-0 flex-1 truncate">{INSTALL}</span>
        <span className="flex flex-none items-center gap-1.5 font-sans text-sm font-medium text-paper" aria-live="polite">
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Copied" : "Copy"}
        </span>
      </button>
    </div>
  );
}
