import { useState } from "react";
import { Menu, X } from "lucide-react";
import GithubIcon from "./GithubIcon";
import Logo from "./Logo";
import { doc, RELEASES, REPO, useScrolled, type RepoInfo } from "../lib";

const links = [
  ["#threads", "Threads"],
  ["#permissions", "Permissions"],
  ["#foundry", "Foundry"],
  ["#themes", "Themes"],
  ["#models", "Models"],
  [doc("docs/README.md"), "Docs"],
];

export default function Nav({ info }: { info: RepoInfo }) {
  const scrolled = useScrolled(8);
  const [open, setOpen] = useState(false);
  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors duration-300 ${
        scrolled || open ? "border-hair bg-paper" : "border-transparent bg-paper"
      }`}
    >
      <nav aria-label="Main" className="wrap flex h-16 items-center gap-8 text-[15px] font-medium">
        <a href="#top" className="flex items-center gap-2 text-[19px] font-bold tracking-[-0.03em]">
          <Logo size={21} />
          Demesne
        </a>
        <div className="ml-auto hidden items-center gap-7 md:flex">
          {links.map(([href, label]) => (
            <a key={label} href={href} className="text-mute transition-colors hover:text-ink">
              {label}
            </a>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2 md:ml-0">
          <a href={REPO} aria-label="Demesne on GitHub" className="flex h-11 items-center gap-2 px-2 text-mute transition-colors hover:text-ink">
            <GithubIcon size={18} />
            {!!info.stars && <span className="text-sm">{info.stars}</span>}
          </a>
          <a href={RELEASES} className="hidden h-10 items-center rounded-lg bg-ink px-4 font-semibold text-white transition-colors hover:bg-[#232b3a] sm:flex">
            Download
          </a>
          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 items-center justify-center md:hidden"
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="wrap flex flex-col border-t border-hair py-2 text-lg font-medium md:hidden">
          {links.map(([href, label]) => (
            <a key={label} href={href} onClick={() => setOpen(false)} className="border-b border-hair py-3.5 last:border-0">
              {label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
