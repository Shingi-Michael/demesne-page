import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import GithubIcon from "./GithubIcon";
import Logo from "./Logo";
import { REPO, doc, type RepoInfo } from "../lib";

const links = [
  ["Ask", "#ask"],
  ["Features", "#features"],
  ["Drive", "#drive"],
  ["Safety", "#safety"],
  ["Docs", doc("docs/README.md")],
] as const;

export default function Nav({ info }: { info: RepoInfo }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(scrollY > 12);
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[background,border-color,backdrop-filter] duration-200 ${
        scrolled ? "border-b border-white/8 bg-space/70 backdrop-blur-xl" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <a href="#top" className="flex items-center gap-2.5 font-semibold tracking-tight" aria-label="Demesne home">
          <Logo size={22} />
          <span className="text-[17px]">Demesne</span>
          <span className="hidden rounded-full border border-white/10 px-2 py-0.5 text-[11px] font-normal text-lav/80 sm:inline">
            Milky Way
          </span>
        </a>
        <div className="hidden items-center gap-7 text-sm text-ink/65 md:flex">
          {links.map(([label, href]) => (
            <a key={label} href={href} className="transition-colors hover:text-ink">
              {label}
            </a>
          ))}
        </div>
        <a
          href={REPO}
          className="group flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm transition-colors hover:border-white/25 hover:bg-white/[0.06]"
        >
          <GithubIcon size={15} />
          <span>GitHub</span>
          {!!info.stars && (
            <span className="flex items-center gap-1 border-l border-white/10 pl-2 text-ink/60 group-hover:text-ink">
              <Star size={12} className="fill-amber text-amber" />
              {info.stars}
            </span>
          )}
        </a>
      </nav>
    </header>
  );
}
