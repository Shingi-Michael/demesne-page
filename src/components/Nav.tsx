import { useState } from "react";
import { Menu, X } from "lucide-react";
import GithubIcon from "./GithubIcon";
import Logo from "./Logo";
import { doc, RELEASES, REPO, useField, type RepoInfo } from "../lib";

const links = [
  ["#threads", "Threads"],
  ["#permissions", "Permissions"],
  ["#foundry", "Foundry"],
  ["#themes", "Themes"],
  ["#models", "Models"],
  [doc("docs/README.md"), "Docs"],
];

export default function Nav({ info }: { info: RepoInfo }) {
  const { field, dark } = useField();
  const [open, setOpen] = useState(false);
  return (
    <header
      /* The bar takes the colour of whatever it is over. */
      style={{ backgroundColor: field }}
      className={`sticky top-0 z-50 transition-colors duration-500 ${dark ? "text-white" : "text-ink"}`}
    >
      <nav aria-label="Main" className="wrap flex h-16 items-center gap-8 text-[15px] font-medium">
        <a href="#top" className="flex items-center gap-2 text-[19px] font-bold tracking-[-0.03em]">
          <Logo size={21} dark={dark} />
          Demesne
        </a>
        <div className="ml-auto hidden items-center gap-7 lg:flex">
          {links.map(([href, label]) => (
            <a key={label} href={href} className="underline-offset-[6px] hover:underline">
              {label}
            </a>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <a href={REPO} aria-label="Demesne on GitHub" className="flex h-11 items-center gap-2 px-2 underline-offset-[6px] hover:underline">
            <GithubIcon size={18} />
            {!!info.stars && <span className="text-sm">{info.stars}</span>}
          </a>
          <a href={RELEASES} className={`hidden h-10 items-center rounded-lg px-4 font-semibold transition-colors duration-500 sm:flex ${dark ? "bg-white text-ink" : "bg-ink text-white"}`}>
            Download
          </a>
          <button
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-11 w-11 items-center justify-center lg:hidden"
          >
            {open ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </nav>
      {open && (
        <div className="wrap flex flex-col border-t border-current/20 py-2 text-lg font-medium lg:hidden">
          {links.map(([href, label]) => (
            <a key={label} href={href} onClick={() => setOpen(false)} className="border-b border-current/20 py-3.5 last:border-0">
              {label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
