import Install from "./Install";
import Logo from "./Logo";
import { doc, REPO } from "../lib";

const links = [
  ["Docs", doc("docs/README.md")],
  ["Configuration", doc("docs/configuration.md")],
  ["Troubleshooting", doc("docs/troubleshooting.md")],
  ["Changelog", doc("CHANGELOG.md")],
  ["GitHub", REPO],
];

export default function Footer() {
  return (
    <footer data-field="#2340e8" data-dark className="bg-cobalt text-white">
      <div className="wrap pt-24 pb-10 sm:pt-32">
        <h2 className="h1 max-w-[9em]">Open a project and ask for something.</h2>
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
      </div>
    </footer>
  );
}
