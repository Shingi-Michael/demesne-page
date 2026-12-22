import { useState } from "react";
import Pic from "./Pic";
import Rise from "./Rise";
import { doc } from "../lib";
import { useStage } from "../three/stage";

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
  const stage = useStage("themes", { pick: i, list: themes });
  return (
    <section id="themes" data-field={themes[i].field} className="transition-colors duration-500" style={{ backgroundColor: themes[i].field }}>
      <div className="wrap py-24 sm:py-32">
        <Rise className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)] lg:items-end">
          <h2 className="h2 max-w-[9em]">Any colour you work in.</h2>
          <p className="text-[19px] leading-[1.5]">
            Pick a theme, bring a palette file, or type <code className="font-mono text-[16px] font-medium">/themefy</code> with a
            mood and the model mixes one for you.{" "}
            <a href={doc("docs/themes.md")} className="link">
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
              className={`flex h-11 items-center gap-2.5 rounded-[10px] border-2 border-ink px-3.5 font-semibold transition ${n === i ? "bg-ink text-white" : "hover:bg-ink/10 active:scale-[0.97]"}`}
            >
              <span className="flex h-4 w-7 overflow-hidden rounded-[4px] ring-1 ring-white/40">
                <span className="flex-1" style={{ background: t.chip }} />
                <span className="flex-1" style={{ background: t.field }} />
              </span>
              {t.name}
            </button>
          ))}
        </div>
        <div ref={stage} className="shot chat mt-8 window top">
          {themes.map((t, n) => (
            <Pic
              key={t.id}
              name={`theme-${t.id}`}
              w={2656}
              h={1660}
              sizes="(max-width: 700px) 176vw, (max-width: 1360px) 92vw, 1264px"
              alt={n === i ? `A Demesne chat in the ${t.name} theme, with a table and a code block` : ""}
              aria-hidden={n !== i}
              className="transition-opacity duration-500"
              style={{ opacity: n === i ? 1 : 0, zIndex: n === i ? 1 : 0 }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
