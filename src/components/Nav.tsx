import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";
import GithubIcon from "./GithubIcon";
import { REPO, RELEASES, doc, useScrolled, type RepoInfo } from "../lib";

const links = [
  { id: "turn", label: "How it works" },
  { id: "away", label: "While you’re away" },
  { id: "models", label: "Models" },
  { id: "safety", label: "Safety" },
];

/** Which section is under the nav right now, so its link can light up. */
function useActive() {
  const [active, setActive] = useState("");
  useEffect(() => {
    const find = () => {
      const mid = window.innerHeight * 0.45;
      let now = "";
      for (const l of links) {
        const r = document.getElementById(l.id)?.getBoundingClientRect();
        if (r && r.top <= mid && r.bottom > mid) now = l.id;
      }
      setActive(now);
    };
    find();
    window.addEventListener("scroll", find, { passive: true });
    window.addEventListener("resize", find);
    return () => {
      window.removeEventListener("scroll", find);
      window.removeEventListener("resize", find);
    };
  }, []);
  return active;
}

export default function Nav({ info }: { info: RepoInfo }) {
  const scrolled = useScrolled();
  const active = useActive();
  const [open, setOpen] = useState(false);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-xl transition-colors duration-300 ${
          scrolled ? "border-white/8 bg-space/85" : "border-transparent bg-space/0"
        }`}
      >
        <nav className="mx-auto flex h-[60px] max-w-[1200px] items-center gap-8 px-4 text-sm sm:px-6">
          <a href="#top" className="flex items-center gap-2" aria-label="Demesne home">
            <Logo size={20} />
            <span className="text-[17px] font-semibold tracking-tight">Demesne</span>
          </a>

          <div className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                className={`px-3 py-2 transition-colors hover:text-ink ${active === l.id ? "text-ink" : "text-mute"}`}
              >
                {l.label}
              </a>
            ))}
            <a className="px-3 py-2 text-mute transition-colors hover:text-ink" href={doc("docs/README.md")}>
              Docs
            </a>
          </div>

          <div className="ml-auto flex items-center gap-1">
            <a
              href={REPO}
              aria-label="Demesne on GitHub"
              className="flex h-10 items-center gap-2 rounded-md px-3 text-mute transition-colors hover:bg-white/7 hover:text-ink"
            >
              <GithubIcon size={16} />
              {!!info.stars && <span className="font-mono text-xs">{info.stars}</span>}
            </a>
            <a
              href={RELEASES}
              className="hidden h-9 items-center rounded-md bg-ink px-4 font-medium text-space transition-colors hover:bg-white sm:flex"
            >
              Download
            </a>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="flex h-11 w-11 items-center justify-center rounded-md text-ink transition-colors hover:bg-white/7 md:hidden"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col border-t border-white/8 bg-[#0a0c12]/95 p-2 text-[15px] backdrop-blur-xl md:hidden"
            >
              {links.map((l) => (
                <a
                  key={l.id}
                  href={`#${l.id}`}
                  onClick={() => setOpen(false)}
                  className="px-4 py-3 text-mute hover:bg-white/6 hover:text-ink"
                >
                  {l.label}
                </a>
              ))}
              <a href={doc("docs/README.md")} className="px-4 py-3 text-mute hover:bg-white/6 hover:text-ink">
                Docs
              </a>
              <a href={RELEASES} className="mt-1 rounded-md bg-ink px-4 py-3 text-center font-medium text-space">
                Download
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
