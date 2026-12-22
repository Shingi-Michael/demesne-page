import { Check, Copy } from "lucide-react";
import { INSTALL, RELEASES, useCopy, usePlatform } from "../lib";

/** The two ways in: the download, and the command to copy. */
export default function Install({ dark = false }: { dark?: boolean }) {
  const os = usePlatform();
  const { copied, copy } = useCopy(INSTALL);
  return (
    <div className="flex w-full max-w-[640px] flex-col gap-3 sm:flex-row">
      <a
        href={RELEASES}
        className={`flex h-[52px] flex-none items-center justify-center rounded-[10px] px-6 font-semibold transition active:scale-[0.98] ${
          dark ? "bg-asks text-ink hover:bg-white" : "bg-ink text-white hover:bg-[#232b3a]"
        }`}
      >
        {os ? `Download for ${os}` : "Download Demesne"}
      </a>
      <button
        onClick={copy}
        aria-label={copied ? "Install command copied" : "Copy the install command"}
        className={`group flex h-[52px] min-w-0 flex-none items-center sm:flex-1 gap-3 rounded-[10px] border px-4 text-left font-mono text-[13px] transition active:scale-[0.99] ${
          dark ? "border-white/40 text-white/85 hover:border-white" : "border-transparent bg-white text-mute hover:border-ink"
        }`}
      >
        <span className="min-w-0 flex-1 truncate">{INSTALL}</span>
        <span className={`flex flex-none items-center gap-1.5 font-sans text-sm font-semibold ${dark ? "text-white" : "text-ink"}`} aria-live="polite">
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Copied" : "Copy"}
        </span>
      </button>
    </div>
  );
}
