import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import GithubIcon from "./GithubIcon";
import Logo from "./Logo";
import { doc, RELEASES, REPO, type RepoInfo } from "../lib";

const links = [
  ["#run", "How it works"],
  ["#foundry", "Foundry"],
  ["#threads", "Threads"],
  ["#models", "Models"],
  [doc("docs/README.md"), "Docs"],
];

export default function Nav({ info }: { info: RepoInfo }) {
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(false);
  useEffect(() => {
    const read = () => setAway(scrollY > innerHeight * 1.9);
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${open ? "bg-space" : away ? "bg-space/80 backdrop-blur-xl" : ""}`}>
      <nav aria-label="Main" className="wrap flex h-16 items-center gap-8 text-[15px] font-medium">
        <a href="#top" className="flex items-center gap-2 text-[19px] font-semibold tracking-[-0.035em]">
          <Logo size={21} />
          Demesne
        </a>
        <div className="ml-auto hidden items-center gap-7 lg:flex">
          {links.map(([href, label]) => (
            <a key={label} href={href} className="text-paper/80 transition-colors hover:text-paper">
              {label}
            </a>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <a href={REPO} aria-label="Demesne on GitHub" className="flex h-11 items-center gap-2 px-2 underline-offset-[6px] hover:underline">
            <GithubIcon size={18} />
            {!!info.stars && <span className="text-sm">{info.stars}</span>}
          </a>
          <a href={RELEASES} className="hidden h-10 items-center rounded-[10px] bg-paper px-4 font-semibold text-space transition-colors hover:bg-white sm:flex">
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
