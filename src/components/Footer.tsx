import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import Install from "./Install";
import Logo from "./Logo";
import { asset, doc, narrow, prefersReducedMotion, REPO } from "../lib";

const links = [
  ["Docs", doc("docs/README.md")],
  ["Configuration", doc("docs/configuration.md")],
  ["Troubleshooting", doc("docs/troubleshooting.md")],
  ["Changelog", doc("CHANGELOG.md")],
  ["GitHub", REPO],
];

/** The film's ending: the planet swings round, draws the d and rests as its full stop. It plays once and stays. */
export default function Footer() {
  const film = useRef<HTMLVideoElement>(null), [phone] = useState(narrow), [still] = useState(prefersReducedMotion);
  const near = useInView(film, { margin: "1000px", once: true }), seen = useInView(film, { amount: 0.55 });
  useEffect(() => {
    if (seen && !still) film.current?.play().catch(() => {});
  }, [seen, still]);
  return (
    <footer>
      <div className="scene">
        <video
          ref={film} src={near && !still ? asset(phone ? "end-s.mp4" : "end.mp4") : undefined} poster={asset(`${still ? "end" : "end-0"}${phone ? "-s" : ""}.webp`)} muted playsInline preload="auto"
          width={phone ? 864 : 2560} height={phone ? 1080 : 1440} aria-label="A ringed planet draws the letter d and comes to rest as its full stop, above the name Demesne"
        />
      </div>
      <div className="wrap pb-10">
        <div className="flex flex-col items-center text-center">
          <h2 className="h2 max-w-[12em]">Open a project and ask for something.</h2>
          <div className="mt-10 flex w-full justify-center text-left">
            <Install />
          </div>
          <p className="mt-4 text-sm text-mute">
            Run the command again to update. End it with <code className="font-mono whitespace-nowrap text-paper">sh -s -- --uninstall</code> to remove it.
          </p>
        </div>
        <div className="mt-24 flex flex-col gap-5 border-t border-hair pt-7 text-[15px] text-mute sm:mt-32 md:flex-row md:items-center">
          <span className="flex items-center gap-2.5">
            <span className="text-paper">
              <Logo size={16} />
            </span>
            <span>
              Made by{" "}
              <a href="https://github.com/Shingi-Michael" className="text-paper hover:underline">
                Shingirayi Kamucheka
              </a>
            </span>
          </span>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 md:ml-auto">
            {links.map(([label, href]) => (
              <a key={label} href={href} className="transition-colors hover:text-paper">
                {label}
              </a>
            ))}
          </nav>
        </div>
        <p className="mt-6 max-w-[70em] text-sm text-mute">
          Every picture of the app is the real app, running a demo project prepared for this page. Planet photographs: NASA, JPL-Caltech,
          Space Science Institute and University of Arizona.
        </p>
      </div>
    </footer>
  );
}
