import { Download } from "lucide-react";
import InstallCommand from "./InstallCommand";
import Logo from "./Logo";
import Reveal from "./Reveal";
import GithubIcon from "./GithubIcon";
import { INSTALL, REPO, RELEASES, doc, type RepoInfo } from "../lib";

const links: [string, string][] = [
  ["Docs", doc("docs/README.md")],
  ["Drive", doc("docs/agent-drive.md")],
  ["Providers and models", doc("docs/authentication.md")],
  ["Configuration", doc("docs/configuration.md")],
  ["Architecture", doc("docs/architecture.md")],
  ["Troubleshooting", doc("docs/troubleshooting.md")],
  ["Contributing", doc("CONTRIBUTING.md")],
  ["Changelog", doc("CHANGELOG.md")],
];

export default function Footer({ info }: { info: RepoInfo }) {
  return (
    <>
      <section className="relative overflow-hidden px-6 py-36">
        <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-[520px]">
          <div className="absolute bottom-[-200px] left-1/2 h-[500px] w-[1000px] -translate-x-1/2 rounded-[100%] bg-acc/15 blur-[120px]" />
          <div className="absolute bottom-0 left-1/2 h-px w-[70%] -translate-x-1/2 bg-gradient-to-r from-transparent via-acc/50 to-transparent" />
        </div>
        <Reveal className="mx-auto max-w-2xl text-center">
          <div className="mx-auto mb-8 flex justify-center">
            <Logo size={44} />
          </div>
          <h2 className="text-5xl font-semibold tracking-[-0.04em] sm:text-6xl">What are we building?</h2>
          <p className="mt-5 text-lg text-ink/60">Install it, pick a project, and ask.</p>
          <InstallCommand cmd={INSTALL} className="mt-10 text-left" />
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a
              href={RELEASES}
              className="inline-flex items-center gap-2 rounded-lg bg-acc px-4 py-2.5 text-sm font-medium text-[#0a0d18] transition hover:bg-[#c3d5ff]"
            >
              <Download size={15} /> Download {info.tag}
            </a>
            <a
              href={REPO}
              className="inline-flex items-center gap-2 rounded-lg border border-white/12 px-4 py-2.5 text-sm transition hover:border-white/30 hover:bg-white/[0.04]"
            >
              <GithubIcon size={15} /> Star on GitHub
            </a>
          </div>
          <p className="mt-5 text-xs text-ink/45">
            Running it again updates · <code className="font-mono">sh -s -- --uninstall</code> removes it
          </p>
        </Reveal>
      </section>

      <footer className="border-t border-white/8">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-10 text-sm md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2.5 text-ink/60">
            <Logo size={16} />
            <span>
              Made by{" "}
              <a href="https://github.com/Shingi-Michael" className="text-ink/80 hover:text-ink">
                Shingirayi Kamucheka
              </a>
              . MIT licensed.
            </span>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-ink/50">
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
