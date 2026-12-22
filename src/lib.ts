import { useEffect, useState } from "react";

export const REPO = "https://github.com/Shingi-Michael/demesne-cli";
export const RELEASES = `${REPO}/releases/latest`;
export const doc = (path: string) => `${REPO}/blob/main/${path}`;
export const INSTALL =
  "curl -fsSL https://raw.githubusercontent.com/shingi-michael/demesne-cli/main/install.sh | sh";
export const asset = (file: string) => `${import.meta.env.BASE_URL}assets/${file}`;

export function prefersReducedMotion() {
  return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export type RepoInfo = { tag: string; date?: string; stars?: number };

/** Latest release and stars, live from GitHub; falls back to what we shipped with. */
export function useRepoInfo(): RepoInfo {
  const [info, setInfo] = useState<RepoInfo>({ tag: "v0.10.50" });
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
      /* No clipboard access: copy the older way, and only confirm if it worked. */
      const box = Object.assign(document.createElement("textarea"), { value: text });
      document.body.append(box);
      box.select();
      const ok = document.execCommand("copy");
      box.remove();
      if (!ok) return;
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

/** The colour of the section under the top bar, from its `data-field`. Follows scrolling, and sections that change colour. */
export function useField() {
  const [now, setNow] = useState({ field: "#8badff", dark: false });
  useEffect(() => {
    const all = [...document.querySelectorAll<HTMLElement>("[data-field]")];
    const read = () => {
      const el = all.filter((e) => e.getBoundingClientRect().top <= 40).pop() ?? all[0];
      const field = el.dataset.field!, dark = "dark" in el.dataset;
      setNow((was) => (was.field === field && was.dark === dark ? was : { field, dark }));
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", field);
    };
    read();
    const seen = new MutationObserver(read);
    all.forEach((e) => seen.observe(e, { attributes: true, attributeFilter: ["data-field"] }));
    window.addEventListener("scroll", read, { passive: true });
    return () => {
      seen.disconnect();
      window.removeEventListener("scroll", read);
    };
  }, []);
  return now;
}
