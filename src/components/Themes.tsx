import { useState } from "react";
import Rise from "./Rise";
import { asset, doc } from "../lib";

/** Themes that ship with the app. `field` is one of the theme's own colours; `chip` is its background. */
const themes = [
  { id: "dracula", name: "Dracula", field: "#bd93f9", chip: "#282a36" },
  { id: "gruvbox-dark", name: "Gruvbox", field: "#fabd2f", chip: "#282828" },
  { id: "nord", name: "Nord", field: "#88c0d0", chip: "#2e3440" },
  { id: "catppuccin-mocha", name: "Catppuccin", field: "#f5c2e7", chip: "#1e1e2e" },
  { id: "tokyo-night", name: "Tokyo Night", field: "#7aa2f7", chip: "#1a1b26" },
  { id: "demesne-light", name: "Demesne Light", field: "#c9d4f5", chip: "#f6f7fc" },
];

export default function Themes() {
  const [i, setI] = useState(0);
  return (
    <section id="themes" className="transition-colors duration-500" style={{ backgroundColor: themes[i].field }}>
      <div className="wrap py-24 sm:py-32">
        <Rise className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:items-end">
          <h2 className="h2 max-w-[9em]">Any colour you work in.</h2>
          <p className="text-[19px] leading-[1.5]">
            Pick a theme, bring a palette file, or type <code className="font-mono text-[16px] font-medium">/themefy</code> with a
            mood and the model mixes one for you.{" "}
            <a href={doc("docs/themes.md")} className="font-semibold underline underline-offset-4">
              Read about themes
            </a>
          </p>
        </Rise>
        <div className="mt-10 flex flex-wrap gap-2">
          {themes.map((t, n) => (
            <button
              key={t.id}
              aria-pressed={n === i}
              onClick={() => setI(n)}
              className={`flex h-11 items-center gap-2.5 rounded-[10px] border-2 border-ink px-3.5 font-semibold transition-colors ${n === i ? "bg-ink text-white" : "hover:bg-ink/10"}`}
            >
              <span className="flex h-4 w-7 overflow-hidden rounded-[4px] ring-1 ring-white/40">
                <span className="flex-1" style={{ background: t.chip }} />
                <span className="flex-1" style={{ background: t.field }} />
              </span>
              {t.name}
            </button>
          ))}
        </div>
        <div className="shot chat mt-8 shadow-[0_50px_90px_-40px_rgba(12,15,26,0.6)]">
          {themes.map((t, n) => (
            <img
              key={t.id}
              src={asset(`theme-${t.id}.webp`)}
              alt={n === i ? `A Demesne chat in the ${t.name} theme, with a table and a code block` : ""}
              aria-hidden={n !== i}
              width={2880}
              height={1800}
              loading="lazy"
              className="transition-opacity duration-500"
              style={{ opacity: n === i ? 1 : 0, zIndex: n === i ? 1 : 0 }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
