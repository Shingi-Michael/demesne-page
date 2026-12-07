import { useEffect, useState, type MouseEvent } from "react";

export const REPO = "https://github.com/Shingi-Michael/demesne-cli";
export const RELEASES = `${REPO}/releases/latest`;
export const doc = (path: string) => `${REPO}/blob/main/${path}`;
export const INSTALL =
  "curl -fsSL https://raw.githubusercontent.com/shingi-michael/demesne-cli/main/install.sh | sh";
export const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`;

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

export function prefersReducedMotion() {
  return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Track the cursor inside a .spot card for its spotlight. */
export function spot(e: MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export type RepoInfo = { tag: string; date?: string; stars?: number };

/** Latest release and stars, live from GitHub; falls back to what we shipped with. */
export function useRepoInfo(): RepoInfo {
  const [info, setInfo] = useState<RepoInfo>({ tag: "v0.10.0" });
  useEffect(() => {
    const c = new AbortController();
    const get = (url: string) =>
      fetch(url, { signal: c.signal })
        .then((r) => (r.ok ? r.json() : null))
        .catch(() => null);
    Promise.all([
      get("https://api.github.com/repos/Shingi-Michael/demesne-cli/releases/latest"),
      get("https://api.github.com/repos/Shingi-Michael/demesne-cli"),
    ]).then(([rel, repo]) => {
      if (c.signal.aborted) return;
      setInfo((i) => ({
        tag: rel?.tag_name ?? i.tag,
        date: rel?.published_at ?? i.date,
        stars: typeof repo?.stargazers_count === "number" ? repo.stargazers_count : i.stars,
      }));
    });
    return () => c.abort();
  }, []);
  return info;
}

export function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* clipboard blocked; still confirm so the button isn't dead */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return { copied, copy };
}

/** The reader's platform, for the download button's label. Empty until mounted. */
export function usePlatform(): "macOS" | "Linux" | "" {
  const [os, setOs] = useState<"macOS" | "Linux" | "">("");
  useEffect(() => {
    const ua = navigator.userAgent;
    if (/Mac/i.test(ua) && !/iPhone|iPad/i.test(ua)) setOs("macOS");
    else if (/Linux/i.test(ua) && !/Android/i.test(ua)) setOs("Linux");
  }, []);
  return os;
}

/** True once the page has scrolled past `y` pixels. */
export function useScrolled(y = 24) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const f = () => setOn(window.scrollY > y);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, [y]);
  return on;
}
