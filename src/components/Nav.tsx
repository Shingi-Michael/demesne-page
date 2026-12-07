import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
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
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.4 });

  return (
    <>
      {/* reading progress, a hairline along the top */}
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="fixed inset-x-0 top-0 z-50 h-px origin-left bg-gradient-to-r from-acc via-white to-warm"
      />

      <header className="sticky top-0 z-40 px-4 pt-3.5 sm:px-6">
        <motion.nav
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.2, 0.7, 0.2, 1] }}
          className={`mx-auto flex h-14 max-w-[1120px] items-center gap-6 rounded-full border pr-2 pl-5 text-sm backdrop-blur-xl backdrop-saturate-150 transition-[background-color,border-color,box-shadow] duration-300 ${
            scrolled
              ? "border-white/12 bg-[#0a0c12]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_10px_40px_rgba(0,0,0,0.5)]"
              : "border-white/8 bg-[#0a0c12]/40"
          }`}
        >
          <a href="#top" className="flex items-center gap-2" aria-label="Demesne home">
            <Logo size={20} />
            <span className="text-[17px] font-semibold tracking-tight">Demesne</span>
          </a>

          <div className="mx-auto hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                className={`relative rounded-full px-3 py-2 transition-colors hover:text-ink ${
                  active === l.id ? "text-ink" : "text-mute"
                }`}
              >
                {active === l.id && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-white/8"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{l.label}</span>
              </a>
            ))}
            <a className="rounded-full px-3 py-2 text-mute transition-colors hover:text-ink" href={doc("docs/README.md")}>
              Docs
            </a>
          </div>

          <div className="ml-auto flex items-center gap-1">
            <a
              href={REPO}
              aria-label="Demesne on GitHub"
              className="flex h-11 items-center gap-2 rounded-full px-3.5 text-mute transition-colors hover:bg-white/7 hover:text-ink"
            >
              <GithubIcon size={16} />
              {!!info.stars && <span className="font-mono text-xs">{info.stars}</span>}
            </a>
            <a
              href={RELEASES}
              className="hidden h-10 items-center rounded-full bg-ink px-[18px] font-medium text-space transition-colors hover:bg-white sm:flex"
            >
              Download
            </a>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="flex h-11 w-11 items-center justify-center rounded-full text-ink transition-colors hover:bg-white/7 md:hidden"
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </motion.nav>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="mx-auto mt-2 flex max-w-[1120px] flex-col rounded-3xl border border-white/12 bg-[#0a0c12]/95 p-2 text-[15px] backdrop-blur-xl md:hidden"
            >
              {links.map((l) => (
                <a
                  key={l.id}
                  href={`#${l.id}`}
                  onClick={() => setOpen(false)}
                  className="rounded-2xl px-4 py-3 text-mute hover:bg-white/6 hover:text-ink"
                >
                  {l.label}
                </a>
              ))}
              <a href={doc("docs/README.md")} className="rounded-2xl px-4 py-3 text-mute hover:bg-white/6 hover:text-ink">
                Docs
              </a>
              <a href={RELEASES} className="mt-1 rounded-2xl bg-ink px-4 py-3 text-center font-medium text-space">
                Download
              </a>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
