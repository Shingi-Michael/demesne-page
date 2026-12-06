import InstallCommand from "./InstallCommand";
import Logo from "./Logo";
import Reveal from "./Reveal";
import { asset, doc, REPO } from "../lib";

const links: [string, string][] = [
  ["Docs", doc("docs/README.md")],
  ["Providers", doc("docs/authentication.md")],
  ["Configuration", doc("docs/configuration.md")],
  ["Architecture", doc("docs/architecture.md")],
  ["Troubleshooting", doc("docs/troubleshooting.md")],
  ["Changelog", doc("CHANGELOG.md")],
  ["GitHub", REPO],
];

export default function Footer() {
  return (
    <>
      {/* Closing: the frosted planet sky from the app's full-screen look */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-[center_70%]"
          style={{ backgroundImage: `url(${asset("milky-way-full-night.jpg")})` }}
        />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-space via-space/40 to-space/70" />
        <Reveal className="relative mx-auto max-w-[1200px] px-6 pt-40 pb-48">
          <h2 className="max-w-[10ch] text-[clamp(3rem,7vw,6rem)] leading-[0.95] font-semibold tracking-[-0.045em]">
            What are we building?
          </h2>
          <p className="mt-6 max-w-md text-lg text-ink/70">Install it, open a project, and ask.</p>
          <InstallCommand className="mt-10 max-w-[38rem]" />
          <p className="mt-3 font-mono text-[11px] text-ink/50">
            Remove it any time: <span className="text-ink/70">sh -s -- --uninstall</span>
          </p>
        </Reveal>
      </section>

      <footer className="border-t border-white/8">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-6 px-6 py-10 text-sm md:flex-row md:items-center">
          <div className="flex items-center gap-2.5 text-ink/55">
            <Logo size={14} />
            <span>
              Made by{" "}
              <a href="https://github.com/Shingi-Michael" className="text-ink/80 hover:text-ink">
                Shingirayi Kamucheka
              </a>
              · MIT licensed
            </span>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-ink/45 md:ml-auto">
            {links.map(([l, h]) => (
              <a key={l} href={h} className="transition-colors hover:text-ink">
                {l}
              </a>
            ))}
          </nav>
        </div>
      </footer>
    </>
  );
}
