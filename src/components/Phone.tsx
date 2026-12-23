import { useState, type CSSProperties } from "react";
import mars from "../../scripts/other-weather/foundry/mars.webp";
import neptune from "../../scripts/other-weather/foundry/neptune.webp";
import saturn from "../../scripts/other-weather/foundry/saturn.webp";
import spot from "../../scripts/other-weather/foundry/spot.webp";
import titan from "../../scripts/other-weather/foundry/titan.webp";
import venus from "../../scripts/other-weather/foundry/venus.webp";

/* The visitors' app from scripts/other-weather/foundry/app.html, the page Foundry opens in the film. */
const worlds = [
  { name: "Venus", wind: 360, sky: venus, what: "Clouds of acid" },
  { name: "Mars", wind: 97, sky: mars, what: "Dunes on the move" },
  { name: "Jupiter", wind: 540, sky: spot, what: "The Great Red Spot", at: "58% 50%" },
  { name: "Saturn", wind: 1800, sky: saturn, what: "The storm at the pole" },
  { name: "Titan", wind: 430, sky: titan, what: "Methane haze" },
  { name: "Neptune", wind: 2000, sky: neptune, what: "Clouds of methane ice", at: "46% 42%", size: "auto 150%" },
];
/** London to Paris is 344 km. */
const trip = (km: number) => {
  const m = Math.round((344 / km) * 60);
  return m < 60 ? `${m} minutes` : `${Math.floor(m / 60)} hours ${m % 60} minutes`;
};

function World({ n, move }: { n: number; move?: "in" | "out" }) {
  const w = worlds[n];
  return (
    <span className={`world ${move ?? ""}`} style={{ "--sky": `url(${w.sky})`, "--at": w.at ?? "50% 50%", "--size": w.size, "--wind": `${w.wind / 20}%` } as CSSProperties} aria-hidden={move === "out"}>
      <strong>{w.name}</strong>
      <em>{w.what}</em>
      <b>{w.wind.toLocaleString("en")}</b>
      <span>km/h. London to Paris in {trip(w.wind)}.</span>
      <i />
    </span>
  );
}

/** One phone. Tap it and the next world comes up over this one. */
export default function Phone({ start }: { start: number }) {
  const [taps, setTaps] = useState(0), n = (start + taps) % worlds.length;
  return (
    <div className="phone">
      <button onClick={() => setTaps(taps + 1)} aria-label={`${worlds[n].name}, ${worlds[n].wind} kilometres an hour. Show the next world`}>
        <span className="clock" aria-hidden>9:41</span>
        {taps > 0 && <World key={taps - 1} n={(n + 5) % worlds.length} move="out" />}
        <World key={taps} n={n} move={taps ? "in" : undefined} />
      </button>
    </div>
  );
}
