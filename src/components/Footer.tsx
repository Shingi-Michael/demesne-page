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
    <footer className="bg-night text-star">
      <div className="wrap pt-24 pb-10 sm:pt-32">
        <h2 className="h2 max-w-[11em]">Open a project and ask for something.</h2>
        <div className="mt-10">
          <Install dark />
        </div>
        <p className="mt-4 text-sm text-dust">
          Run the command again to update. End it with <code className="font-mono text-star">sh -s -- --uninstall</code> to remove it.
        </p>
        <div className="mt-24 flex flex-col gap-5 border-t border-seam pt-7 text-[15px] text-dust md:flex-row md:items-center">
          <span className="flex items-center gap-2.5">
            <span className="text-star">
              <Logo size={16} dark />
            </span>
            Made by{" "}
            <a href="https://github.com/Shingi-Michael" className="text-star hover:underline">
              Shingirayi Kamucheka
            </a>
          </span>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 md:ml-auto">
            {links.map(([label, href]) => (
              <a key={label} href={href} className="transition-colors hover:text-star">
                {label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
