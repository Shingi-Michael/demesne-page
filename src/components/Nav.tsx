import Logo from "./Logo";
import GithubIcon from "./GithubIcon";
import { REPO, RELEASES, doc, type RepoInfo } from "../lib";

export default function Nav({ info }: { info: RepoInfo }) {
  return (
    <header className="absolute inset-x-0 top-0 z-40">
      <nav className="mx-auto flex h-20 max-w-[1200px] items-center gap-8 px-6 text-sm">
        <a href="#top" className="flex items-center gap-2" aria-label="Demesne home">
          <Logo size={20} />
          <span className="text-[17px] font-semibold tracking-tight">Demesne</span>
        </a>
        <div className="hidden items-center gap-6 text-ink/60 md:flex">
          <a className="transition-colors hover:text-ink" href="#turn">How it works</a>
          <a className="transition-colors hover:text-ink" href="#models">Models</a>
          <a className="transition-colors hover:text-ink" href="#safety">Safety</a>
          <a className="transition-colors hover:text-ink" href={doc("docs/README.md")}>Docs</a>
          <a className="transition-colors hover:text-ink" href={doc("CHANGELOG.md")}>Changelog</a>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <a
            href={REPO}
            aria-label="Demesne on GitHub"
            className="flex h-9 items-center gap-2 rounded-md px-3 text-ink/70 transition-colors hover:bg-white/5 hover:text-ink"
          >
            <GithubIcon size={16} />
            {!!info.stars && <span className="font-mono text-xs">{info.stars}</span>}
          </a>
          <a
            href={RELEASES}
            className="flex h-9 items-center rounded-md bg-ink px-4 font-medium text-space transition-colors hover:bg-white"
          >
            Download
          </a>
        </div>
      </nav>
    </header>
  );
}
