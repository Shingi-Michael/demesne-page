import Install from "./Install";
import Logo from "./Logo";
import { doc, REPO } from "../lib";
import { useStage } from "../three/stage";

const links = [
  ["Docs", doc("docs/README.md")],
  ["Configuration", doc("docs/configuration.md")],
  ["Troubleshooting", doc("docs/troubleshooting.md")],
  ["Changelog", doc("CHANGELOG.md")],
  ["GitHub", REPO],
];

export default function Footer() {
  const stage = useStage("logo");
  return (
    <footer data-field="#2340e8" data-dark className="bg-cobalt text-white">
      <div className="wrap pt-24 pb-10 sm:pt-32">
        <div className="grid items-center gap-x-12 gap-y-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,460px)]">
          <h2 className="h1 max-w-[9em]">Open a project and ask for something.</h2>
          <div ref={stage} className="mark h-[230px] sm:h-[340px] lg:h-[420px]">
            <Logo size={300} dark />
          </div>
        </div>
        <div className="mt-12">
          <Install dark />
        </div>
        <p className="mt-4 text-sm text-white/80">
          Run the command again to update. End it with <code className="font-mono text-white">sh -s -- --uninstall</code> to remove it.
        </p>
        <div className="mt-24 flex flex-col gap-5 border-t border-white/25 pt-7 text-[15px] text-white/80 md:flex-row md:items-center">
          <span className="flex items-center gap-2.5">
            <span className="text-white">
              <Logo size={16} dark />
            </span>
            Made by{" "}
            <a href="https://github.com/Shingi-Michael" className="text-white hover:underline">
              Shingirayi Kamucheka
            </a>
          </span>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 md:ml-auto">
            {links.map(([label, href]) => (
              <a key={label} href={href} className="transition-colors hover:text-white">
                {label}
              </a>
            ))}
          </nav>
        </div>
        <p className="mt-6 text-sm text-white/80">Planet photographs in the demo project: NASA, JPL-Caltech, Space Science Institute and University of Arizona.</p>
      </div>
    </footer>
  );
}
