import * as THREE from "three";
import "@fontsource-variable/schibsted-grotesk";
import { room } from "../src/three/engine";
import { cast, Mover, Panel, Shadow, Slab, type Crop, type Pose } from "../src/three/parts";
import { logo } from "../src/three/logo";
import { BEAT, clamp, inOut, mix, out, poses, swift, track } from "./time";
import { score } from "./score";

/* The film is a function of time: `frame(n)` draws any frame on its own, so parts can be rendered side by side. */
export const W = 1920, H = 1080, FPS = 60;
const INK = "#0c0f1a";
const at = (beat: number) => beat * BEAT;

const canvas = document.createElement("canvas");
canvas.width = W;
canvas.height = H;
document.body.append(canvas);
const ctx = canvas.getContext("2d")!;

const SS = Number(new URLSearchParams(location.search).get("ss") ?? 1.5);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(SS);
renderer.setSize(W, H, false);
renderer.setClearColor(0, 0);
renderer.toneMapping = THREE.NeutralToneMapping;
const env = room(renderer);
const camera = new THREE.PerspectiveCamera(30, W / H, 200, 9000);
camera.position.z = H / 2 / Math.tan(THREE.MathUtils.degToRad(15));

const load = async (src: string) => {
  const img = new Image();
  img.src = src;
  await img.decode();
  return img;
};
const finish = (t: THREE.Texture) => {
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
};
const picture = async (name: string) => finish(new THREE.Texture(await load(`${import.meta.env.BASE_URL}assets/${name}.webp`)));
const stage = () => {
  const s = new THREE.Scene();
  s.environment = env;
  return s;
};

/* ---- Words ---- */

type Words = { text: string; size?: number; y?: number; color?: string; from: number; step?: number; x?: number; align?: "center" | "left" };
/** A sentence, one word to a half beat, each rising into place. The whole line keeps moving very slightly. */
function say(t: number, { text, size = 178, y = H / 2, color = INK, from, step = BEAT / 2, x = W / 2, align = "center" }: Words) {
  if (t < from) return;
  ctx.save();
  ctx.font = `640 ${size}px "Schibsted Grotesk Variable"`;
  ctx.letterSpacing = `${-0.04 * size}px`;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = color;
  const grow = 1 + 0.012 * (t - from);
  ctx.translate(x, y);
  ctx.scale(grow, grow);
  const lines = text.split("\n"), lead = size * 1.0;
  let n = 0;
  lines.forEach((line, i) => {
    const words = line.split(" "), space = ctx.measureText(" ").width;
    const wide = words.map((w) => ctx.measureText(w).width);
    let left = align === "left" ? 0 : -(wide.reduce((a, b) => a + b, 0) + space * (words.length - 1)) / 2;
    const base = (i - (lines.length - 1) / 2) * lead + size * 0.34;
    words.forEach((w, k) => {
      const age = t - from - n++ * step;
      if (age >= 0) {
        const p = out(age / 0.75);
        ctx.globalAlpha = clamp((age + 0.03) / 0.16);
        ctx.filter = p < 0.97 ? `blur(${((1 - p) * 9).toFixed(1)}px)` : "none";
        ctx.fillText(w, left, base + (1 - p) * size * 0.42);
      }
      left += wide[k] + space;
    });
  });
  ctx.restore();
}

/** The line before, on its way up and out while the next picture arrives over it. */
function leave(t: number, words: Omit<Words, "from">) {
  if (t > 0.6) return;
  const p = t / 0.6;
  ctx.save();
  ctx.translate(0, -p * p * 620);
  ctx.globalAlpha = 1;
  say(4 + t * 0.2, { ...words, from: 2 });
  ctx.restore();
}
/** How far below the screen an arriving picture still is. */
const rise = (t: number) => (1 - out(t / 1.15)) * -1150;

/* ---- The app, filmed ---- */

const ASPECT = 1.6;
const SITE: Crop = [0.5445, 0.0624, 0.992, 0.9872];
const EDIT: Crop = [0.1045, 0.532, 0.522, 0.85];
const ASK: Crop = [0.1045, 0.832, 0.522, 0.966];

const run = stage();
const tape = finish(new THREE.Texture());
const win = new Slab({ aspect: ASPECT, map: tape, edge: "#23262f" });
const parts = {
  site: new Panel(win, SITE, ASPECT, tape, "#ffd23f", 7, 9),
  edit: new Panel(win, EDIT, ASPECT, tape, "#2b2f3a"),
  ask: new Panel(win, ASK, ASPECT, tape, "#2b2f3a"),
};
run.add(win, win.shadow);
const holder = new Mover(win);

/** Points the camera at one part of the window by moving the window. `part` is its middle, as fractions. */
function look(part: [number, number], w: number, rx: number, ry: number, rz = 0, dx = 0, dy = 0) {
  const p = new THREE.Vector3((part[0] - 0.5) * w, (0.5 - part[1]) * (w / ASPECT), 0).applyEuler(new THREE.Euler(rx, ry, rz));
  holder.put({ x: -p.x + dx, y: -p.y + dy, z: -p.z, rx, ry, rz, w });
}
const mid = (c: Crop): [number, number] => [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2];
const between = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

async function playTape(s: number) {
  const n = clamp(Math.round(s * 30) + 1, 1, 573);
  tape.image = await load(`${import.meta.env.BASE_URL}tape/${String(n).padStart(4, "0")}.jpg`);
  tape.needsUpdate = true;
}
function shootApp(gap: number, sheen: number) {
  win.sheen.material.opacity = sheen;
  for (const p of Object.values(parts)) p.slab.sheen.material.opacity = sheen;
  cast(win, gap, 0.5);
  renderer.render(run, camera);
}

/* ---- Threads ---- */

const rack = stage();
type Piece = { slab: Slab; mover: Mover };
const racks: Piece[] = [];
const rackShadows: { slab: Slab; shadow: Shadow }[] = [];
async function buildThreads() {
  const list = [["threads", 1.6, "#e6e9f4"], ["thread-work", 1.45, "#4d7bff"], ["thread-asks", 1.45, "#ffb000"], ["thread-ready", 1.45, "#25c46b"]] as const;
  for (const [name, aspect, edge] of list) {
    const slab = new Slab({ aspect, map: await picture(name), edge, depth: 20, metal: 0.25 });
    rack.add(slab, slab.shadow);
    racks.push({ slab, mover: new Mover(slab) });
  }
  for (const a of racks) for (const b of racks) if (a !== b) rackShadows.push({ slab: a.slab, shadow: new Shadow(a.slab.w, a.slab.h, 11, b.slab) });
  rackShadows.forEach((s) => rack.add(s.shadow));
}

/* ---- Foundry ---- */

const press = stage();
const sheets: (Piece & { on: Shadow[] })[] = [];
async function buildFoundry() {
  for (const n of [1, 2, 3]) {
    const slab = new Slab({ aspect: 1440 / 1560, map: await picture(`poster-${n}`), edge: "#ffffff", depth: 10, radius: 12, metal: 0, gloss: 0.8 });
    press.add(slab, slab.shadow);
    sheets.push({ slab, mover: new Mover(slab), on: [] });
  }
  for (const s of sheets) {
    s.on = sheets.filter((o) => o !== s).map((o) => new Shadow(s.slab.w, s.slab.h, 12, o.slab));
    press.add(...s.on);
  }
}

/* ---- Themes ---- */

const fan = stage();
const looks = [["dracula", "#bd93f9"], ["gruvbox-dark", "#fabd2f"], ["nord", "#88c0d0"], ["catppuccin-mocha", "#f5c2e7"], ["tokyo-night", "#7aa2f7"], ["demesne-light", "#c9d4f5"]] as const;
const hand = new THREE.Group();
const cards: Slab[] = [];
const cardShadows: { i: number; j: number; shadow: Shadow }[] = [];
async function buildThemes() {
  fan.add(hand);
  for (const [name, field] of looks) {
    const slab = new Slab({ aspect: ASPECT, map: await picture(`theme-${name}`), edge: field, depth: 13, metal: 0.2, gloss: 0.8 });
    hand.add(slab);
    fan.add(slab.shadow);
    cards.push(slab);
  }
  cards.forEach((a, i) => cards.forEach((b, j) => i !== j && cardShadows.push({ i, j, shadow: new Shadow(a.w, a.h, 11, b) })));
  cardShadows.forEach((s) => fan.add(s.shadow));
}

/* ---- The mark ---- */

const end = stage();
let mark: THREE.Group;

/* ---- The cut ---- */

type Shot = { from: number; to: number; field: (t: number) => string; draw: (t: number) => Promise<void> | void };
const gl = () => ctx.drawImage(renderer.domElement, 0, 0, W, H);
const step = (t: number, list: [number, string][]) => list.filter(([b]) => t >= at(b)).pop()?.[1] ?? list[0][1];

/** Beats. `t` inside a shot is seconds since the shot began. */
export const shots: Shot[] = [
  { from: 0, to: 4, field: () => "#8badff", draw: (t) => say(t, { text: "Ask for something.", from: at(0.5) }) },
  {
    from: 4, to: 12, field: () => "#8badff",
    async draw(t) {
      leave(t, { text: "Ask for something." });
      await playTape(t - 0.4);
      const lift = track(t, [[0, 90], [3.56, 0, 0.28]]);
      parts.site.apply(track(t, [[0, 0], [3.7, 60, 1.1]]));
      parts.edit.apply(0);
      parts.ask.apply(lift);
      const k = inOut((t - 3.15) / 1.6);
      look(between(mid(ASK), [0.5, 0.5], k), mix(3000 + t * 90, 1560, k), mix(0.24, 0.1, k), mix(-0.46 + t * 0.035, -0.22, k), mix(0.05, 0.02, k), mix(60, 0, k), rise(t) + mix(10, 0, k));
      shootApp(700, 0.5);
      gl();
    },
  },
  { from: 12, to: 16, field: () => "#ffc21a", draw: (t) => say(t, { text: "It asks\nbefore it edits.", from: 0, step: BEAT / 2 }) },
  {
    from: 16, to: 24, field: () => "#ffc21a",
    async draw(t) {
      leave(t, { text: "It asks\nbefore it edits." });
      await playTape(8.2 + Math.max(0, t - 0.4) * 1.15);
      parts.ask.apply(0);
      parts.site.apply(track(t, [[0, 0], [3.75, 50, 0.9]]));
      parts.edit.apply(track(t, [[0, 0], [0.6, 130, 0.9], [3.44, 0, 0.28]], out));
      const k = inOut((t - 3.62) / 1.15);
      look(between(mid(EDIT), [0.5, 0.5], k), mix(1950 + t * 110, 1500, k), mix(0.16, 0.08, k), mix(0.44 - t * 0.05, 0.12, k), mix(-0.045, 0, k), mix(20, 0, k), rise(t) + mix(10, 0, k));
      shootApp(560, 0.4);
      gl();
    },
  },
  { from: 24, to: 28, field: () => "#ff9ccb", draw: (t) => say(t, { text: "Then it checks\nits own work.", from: 0, step: BEAT / 2 }) },
  {
    from: 28, to: 36, field: () => "#ff9ccb",
    async draw(t) {
      leave(t, { text: "Then it checks\nits own work." });
      await playTape(12.3 + t);
      parts.ask.apply(0);
      parts.edit.apply(0);
      parts.site.apply(track(t, [[0, 30], [0, 150, 1.1]], out));
      look(between([0.72, 0.42], [0.74, 0.5], inOut(t / 4.8)), 1720 + t * 45, 0.14 - t * 0.012, -0.5 + t * 0.06, 0.05 - t * 0.006, 40, rise(t));
      shootApp(620, 0.4);
      gl();
    },
  },
  {
    from: 36, to: 40, field: (t) => step(t, [[0, "#8badff"], [1, "#ffc21a"], [2, "#5bd88f"]]),
    draw: (t) => say(t, { text: "Three jobs\nat once.", from: 0, step: BEAT / 2, size: 210 }),
  },
  {
    from: 40, to: 52, field: (t) => step(t, [[0, "#5bd88f"], [4, "#8badff"], [6.5, "#ffc21a"], [9, "#5bd88f"]]),
    draw(t) {
      leave(t, { text: "Three jobs\nat once.", size: 210 });
      const open = inOut((t - 0.1) / 1.5), S = 1320, slow = t * 0.012;
      const keys: [number, number][] = [[4, 1], [6.5, 2], [9, 3]];
      racks.forEach(({ slab, mover }, i) => {
        const n = i - 1.5;
        const row: Pose = { x: n * S * mix(0.05, 0.225, open), y: -n * S * 0.05 * open + 10 + rise(t - i * 0.05), z: n * S * 0.2 * open - 120, rx: 0.13, ry: 0.6 - slow * 3, rz: -0.03, w: S * 0.72 };
        const back: Pose = { ...row, x: n * S * 0.31, y: 60 - n * 26, z: -760 + n * 60, ry: 0.5 };
        const front: Pose = { x: 0, y: 0, z: 150, rx: 0.02, ry: -0.05, rz: 0, w: 1180 };
        const path: [number, Pose, number][] = [[-1, row, 0.1]];
        keys.forEach(([b, who]) => path.push([at(b) - 0.24, who === i ? front : back, 0.8]));
        const p = poses(t, path, swift);
        /* The one coming and the one going pass each other on opposite sides, never through each other. */
        keys.forEach(([b, who], k) => {
          const way = i === 1 ? -1 : 1, bend = Math.sin(Math.PI * swift((t - at(b) + 0.24) / 0.8));
          if (who === i) p.x += way * bend * 620;
          else if (k && keys[k - 1][1] === i) p.x -= (keys[k][1] === 1 ? -1 : 1) * bend * 620;
        });
        mover.put({ ...p, ry: p.ry + t * 0.012, w: p.w * (1 + t * 0.006) });
        slab.sheen.material.opacity = 0.16;
        cast(slab, 1100, 0.42);
      });
      rackShadows.forEach((s) => cast(s.slab, 0, 0.5, s.shadow));
      renderer.render(rack, camera);
      gl();
    },
  },
  { from: 52, to: 56, field: () => "#ff9ccb", draw: (t) => say(t, { text: "See it\nbefore it’s built.", from: 0, step: BEAT / 2 }) },
  {
    from: 56, to: 62, field: (t) => step(t, [[0, "#ff9ccb"], [2, "#9be8b4"], [4, "#ff6a3d"]]),
    draw(t) {
      leave(t, { text: "See it\nbefore it’s built." });
      const S = 1500;
      sheets.forEach(({ slab, mover, on }, i) => {
        const place = (pick: number): Pose => {
          const side = ((i - pick + 4) % 3) - 1;
          return side === 0
            ? { x: 0, y: -10, z: S * 0.16, rx: 0.07, ry: -0.2, rz: -0.03, w: S * 0.5 }
            : { x: side * S * 0.36, y: side * 24, z: -S * 0.08, rx: 0.1, ry: -0.3 - side * 0.12, rz: -side * 0.1, w: S * 0.42 };
        };
        const start: Pose = { x: 0, y: -1250 - i * 160, z: 0, rx: 0.5, ry: -0.2, rz: 0.1, w: S * 0.45 };
        const p = poses(t, [[-1, start, 0.1], [i * 0.09 - 0.05, place(0), 1.0, out], [at(2) - 0.24, place(1), 0.75], [at(4) - 0.24, place(2), 0.75]], swift);
        mover.put({ ...p, ry: p.ry + t * 0.03, w: p.w * (1 + t * 0.008) });
        slab.sheen.material.opacity = 0.35;
        cast(slab, S * 0.4, 0.34);
      });
      sheets.forEach((s) => s.on.forEach((o) => cast(s.slab, 0, 0.55, o)));
      renderer.render(press, camera);
      gl();
    },
  },
  {
    from: 62, to: 68, field: (t) => looks[Math.min(5, Math.floor(t / BEAT + 1e-6))][1],
    draw(t) {
      const n = cards.length, now = Math.min(n - 1, Math.floor(t / BEAT + 1e-6)), since = t - now * BEAT;
      const S = 1330;
      hand.position.set(60, 30, 0);
      hand.rotation.set(0.1, 0.27 - t * 0.03, 0.012);
      hand.scale.setScalar((S / 1000) * (1 + t * 0.008));
      const open = out(t / 0.9), order = (i: number, pick: number) => (i - pick + n) % n;
      const p = now === 0 ? 1 : out(since / 0.5);
      cards.forEach((c, i) => {
        const was = order(i, Math.max(0, now - 1)), is = order(i, now), swing = i === now && now > 0 ? Math.sin(Math.PI * p) : 0;
        const turn = -mix(was, is, p) * 0.062 * open - swing * 0.05, z = -mix(was, is, p) * 34 + swing * 130;
        const hx = -c.w / 2 + 20, hy = c.h / 2 - 20, cos = Math.cos(turn), sin = Math.sin(turn);
        c.position.set(hx - (hx * cos - hy * sin) + swing * 170, hy - (hx * sin + hy * cos) - swing * 40, z);
        c.rotation.z = turn;
        c.sheen.material.opacity = 0.25;
        cast(c, 300, is === 0 ? 0.36 : 0.12);
      });
      for (const s of cardShadows) {
        if (order(s.j, now) === order(s.i, now) + 1 || s.i === now) cast(cards[s.i], 0, 0.55, s.shadow);
        else s.shadow.visible = false;
      }
      renderer.render(fan, camera);
      gl();
    },
  },
  {
    from: 68, to: 72, field: () => "#0a4f37",
    draw(t) {
      say(t, { text: "Your machine.", from: 0, step: BEAT / 2, y: H / 2 - 92, color: "#ffffff" });
      say(t, { text: "Your model.", from: at(2), step: BEAT / 2, y: H / 2 + 92, color: "#ffc21a" });
    },
  },
  {
    from: 72, to: 84, field: () => "#2340e8",
    draw(t) {
      /* The mark turns in, then moves over for the name. */
      const turn = out(t / 1.7), aside = inOut((t - at(2.4)) / 0.9), s = mix(8.4, 4.35, aside);
      const m = mark.userData as { place: (x: number, y: number, s: number, rx: number, ry: number) => void };
      m.place(mix(0, -562, aside), mix(10, 24, aside), s * mix(0.8, 1, turn), mix(0.5, 0.1, turn), mix(-2.6, -0.42, turn) + t * 0.022);
      renderer.render(end, camera);
      gl();
      const name = t - at(3.4);
      if (name > 0) {
        const p = out(name / 0.9);
        ctx.save();
        ctx.beginPath();
        ctx.rect(592, 0, W, H);
        ctx.clip();
        ctx.globalAlpha = clamp(name / 0.2);
        ctx.font = `640 250px "Schibsted Grotesk Variable"`;
        ctx.letterSpacing = "-10px";
        ctx.fillStyle = "#fff";
        ctx.fillText("Demesne", 630 - (1 - p) * 180, 614);
        ctx.restore();
      }
      if (t > at(5)) {
        ctx.save();
        ctx.globalAlpha = 0.86 * out((t - at(5)) / 0.8);
        ctx.font = `500 40px "Schibsted Grotesk Variable"`;
        ctx.letterSpacing = "-0.4px";
        ctx.textAlign = "center";
        ctx.fillStyle = "#fff";
        ctx.fillText("A coding agent for macOS and Linux. Free and open source.", W / 2, 770);
        ctx.restore();
      }
    },
  },
];
export const BEATS = shots[shots.length - 1].to;
export const FRAMES = Math.round(at(BEATS) * FPS);

async function frame(n: number) {
  const t = n / FPS, shot = shots.find((s) => t < at(s.to) - 1e-6) ?? shots[shots.length - 1], local = t - at(shot.from);
  ctx.fillStyle = shot.field(local + 1e-6);
  ctx.fillRect(0, 0, W, H);
  await shot.draw(local);
}

async function ready() {
  await document.fonts.load('640 178px "Schibsted Grotesk Variable"');
  await document.fonts.load('500 40px "Schibsted Grotesk Variable"');
  await Promise.all([buildThreads(), buildFoundry(), buildThemes()]);
  const made = await logo({} as never, {} as never);
  mark = made.group;
  mark.userData.place = (x: number, y: number, s: number, rx: number, ry: number) => made.pose(x, y, s, rx, ry);
  end.add(mark);
}

declare global {
  interface Window { film: { ready: Promise<void>; frames: number; frame: (n: number) => Promise<void>; jpeg: (n: number) => Promise<string>; wav: () => Promise<string> } }
}
window.film = {
  ready: ready(),
  frames: FRAMES,
  frame,
  jpeg: async (n) => (await frame(n), canvas.toDataURL("image/jpeg", 0.97)),
  wav: () => score(at(BEATS)),
};
