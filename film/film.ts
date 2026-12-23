import * as THREE from "three";
import { room } from "../src/three/engine";
import { cast, Mover, Panel, Shadow, Slab, type Crop, type Pose } from "../src/three/parts";
import { planet } from "./space";
import clouds from "./space/clouds.jpg";
import gaps from "./space/ring.png";
import stars from "./space/sky.jpg";
import inter from "./space/inter-600.woff2?url";
import { BEAT, START, clamp, inOut, mix, out, poses, swift, track } from "./time";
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

/** How far below its place an arriving picture still is. It is on screen from the first frame, so no cut lands on an empty field. */
const rise = (t: number) => (1 - out((Math.max(t, 0) + 0.12) / 1.2)) * -900;

/* ---- Photographs ---- */

const files = import.meta.glob<string>("./sky/*.jpg", { eager: true, query: "?url", import: "default" });
const sky: Record<string, HTMLImageElement> = {};
/** A photograph across the whole frame, moving in very slowly. */
function photo(name: string, t: number, shade = 0) {
  const img = sky[name], w = W * (1.02 + t * 0.045), h = w * (H / W);
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  if (!shade) return;
  ctx.fillStyle = `rgba(8,10,20,${shade})`;
  ctx.fillRect(0, 0, W, H);
}
/** The photograph for this beat, and how long it has been up. */
const cut = (t: number, names: string[], shade?: number) => {
  const n = Math.min(names.length - 1, Math.floor(t / BEAT + 1e-6));
  photo(names[n], t - n * BEAT, shade);
};

/* ---- The app, filmed ---- */

const ASPECT = 1.6;
const SITE: Crop = [0.5445, 0.0624, 0.992, 0.9872];
const EDIT: Crop = [0.1045, 0.532, 0.522, 0.85];
const ASK: Crop = [0.1045, 0.832, 0.522, 0.966];

const run = stage();
const tape = finish(new THREE.Texture());
const win = new Slab({ aspect: ASPECT, map: tape, edge: "#dfe3ee" });
const parts = {
  site: new Panel(win, SITE, ASPECT, tape, "#e4e9f6", 7, 9),
  edit: new Panel(win, EDIT, ASPECT, tape, "#c3c9da"),
  ask: new Panel(win, ASK, ASPECT, tape, "#c3c9da"),
};
run.add(win, win.shadow);
const holder = new Mover(win);

/** Points the camera at one part of the window by moving the window. `part` is its middle, as fractions. */
function look(part: [number, number], w: number, rx: number, ry: number, rz = 0, dx = 0, dy = 0) {
  const p = new THREE.Vector3((part[0] - 0.5) * w, (0.5 - part[1]) * (w / ASPECT), 0).applyEuler(new THREE.Euler(rx, ry, rz));
  holder.put({ x: -p.x + dx, y: -p.y + dy, z: -p.z, rx, ry, rz, w });
}
type View = { part: [number, number]; w: number; rx: number; ry: number; rz: number; dx: number };
/** Flies from view to view: at each [start, view, seconds] it sets off for that one. */
function fly(t: number, keys: [number, View, number][]) {
  let v = keys[0][1];
  for (const [at, to, secs] of keys) {
    const k = inOut((t - at) / secs);
    v = { part: between(v.part, to.part, k), w: mix(v.w, to.w, k), rx: mix(v.rx, to.rx, k), ry: mix(v.ry, to.ry, k), rz: mix(v.rz, to.rz, k), dx: mix(v.dx, to.dx, k) };
  }
  look(v.part, v.w, v.rx, v.ry, v.rz, v.dx);
}
const mid = (c: Crop): [number, number] => [(c[0] + c[2]) / 2, (c[1] + c[3]) / 2];
const between = (a: [number, number], b: [number, number], k: number): [number, number] => [mix(a[0], b[0], k), mix(a[1], b[1], k)];

async function playTape(s: number) {
  const n = clamp(Math.round(s * 30) + 1, 1, 607);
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
const looks = [["dracula", "#bd93f9"], ["gruvbox-dark", "#fabd2f"], ["nord", "#88c0d0"], ["catppuccin-mocha", "#f5c2e7"], ["tokyo-night", "#7aa2f7"], ["demesne-light", "#c9d4f5"], ["demesne", "#0a0e18"]] as const;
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
const PAPER = "#eef3fb";
let world: ReturnType<typeof planet>;
let night: HTMLImageElement;
let shade: HTMLCanvasElement | undefined;
/** A soft dark oval, drawn once, that keeps the stars off the mark. */
function veil() {
  if (shade) return shade;
  shade = document.createElement("canvas");
  shade.width = W / 4;
  shade.height = H / 4;
  const c = shade.getContext("2d")!, g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, `rgba(4,6,11,${(0.66 * Math.exp(-Math.pow((i / 12) * 1.9, 2))).toFixed(3)})`);
  c.translate(W / 8, H / 8);
  c.scale(W / 5, H / 4.2);
  c.fillStyle = g;
  c.fillRect(-1, -1, 2, 2);
  return shade;
}

/* ---- The cut ---- */

type Shot = { from: number; to: number; field: (t: number) => string; draw: (t: number) => Promise<void> | void };
const gl = () => ctx.drawImage(renderer.domElement, 0, 0, W, H);
const step = (t: number, list: [number, string][]) => list.filter(([b]) => t >= at(b)).pop()?.[1] ?? list[0][1];

/** Beats. `t` inside a shot is seconds since the shot began. */
export const shots: Shot[] = [
  {
    from: START, to: 4, field: () => INK,
    draw(t) {
      cut(t, ["mars-blue", "mars-dunes", "neptune", "venus", "mars-violet", "spot", "titan", "saturn"]);
    },
  },
  {
    /* The last picture is the page the app has open. Move back from it, and there is the chat beside it. */
    from: 4, to: 12, field: () => "#8badff",
    async draw(t) {
      await playTape(t - 0.4);
      parts.ask.apply(track(t, [[0, 0], [0.9, 90, 0.9], [3.56, 0, 0.28]]));
      parts.site.apply(track(t, [[0, 0], [3.7, 60, 1.1]]));
      parts.edit.apply(0);
      fly(t, [
        [-1, { part: [0.768, 0.314], w: 4340 + t * 60, rx: 0, ry: 0, rz: 0, dx: 0 }, 0.1],
        [0.35, { part: mid(ASK), w: 2620 + t * 60, rx: 0.24, ry: -0.42 + t * 0.03, rz: 0.045, dx: 60 }, 1.55],
        [3.15, { part: [0.5, 0.5], w: 1560, rx: 0.1, ry: -0.22, rz: 0.02, dx: 0 }, 1.6],
      ]);
      shootApp(700, 0.5 * clamp((t - 0.6) / 1));
      gl();
    },
  },
  {
    from: 12, to: 20, field: () => "#ffc21a",
    async draw(t) {
      await playTape(8.47 + Math.max(0, t - 0.4) * 1.15);
      parts.ask.apply(0);
      parts.site.apply(track(t, [[0, 0], [3.75, 50, 0.9]]));
      parts.edit.apply(track(t, [[0, 0], [0.6, 130, 0.9], [3.6, 0, 0.28]], out));
      const k = inOut((t - 3.62) / 1.15);
      look(between(mid(EDIT), [0.5, 0.5], k), mix(1950 + t * 110, 1500, k), mix(0.16, 0.08, k), mix(0.44 - t * 0.05, 0.12, k), mix(-0.045, 0, k), mix(20, 0, k), rise(t) + mix(10, 0, k));
      shootApp(560, 0.4);
      gl();
    },
  },
  {
    from: 20, to: 28, field: () => "#c9b5ff",
    async draw(t) {
      await playTape(13.05 + t);
      parts.ask.apply(0);
      parts.edit.apply(0);
      parts.site.apply(track(t, [[0, 30], [0, 150, 1.1]], out));
      /* Close for the click, then back far enough to see the whole page sorted. */
      const back = inOut((t - 1.7) / 1.5);
      look(between([0.72, 0.42], [0.7, 0.51], back), mix(1720, 1420, back) + t * 40, 0.14 - t * 0.012, -0.5 + t * 0.06, 0.05 - t * 0.006, 40, rise(t));
      shootApp(620, 0.4);
      gl();
    },
  },
  {
    from: 28, to: 40, field: (t) => step(t, [[0, "#5bd88f"], [4, "#8badff"], [6.5, "#ffc21a"], [9, "#5bd88f"]]),
    draw(t) {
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
  {
    from: 40, to: 46, field: (t) => step(t, [[0, "#ff8272"], [2, "#a3dcc6"], [4, "#ffcf5c"]]),
    draw(t) {
      const S = 1500;
      sheets.forEach(({ slab, mover, on }, i) => {
        const place = (pick: number): Pose => {
          const side = ((i - pick + 4) % 3) - 1;
          return side === 0
            ? { x: 0, y: -10, z: S * 0.16, rx: 0.07, ry: -0.2, rz: -0.03, w: S * 0.5 }
            : { x: side * S * 0.36, y: side * 24, z: -S * 0.08, rx: 0.1, ry: -0.3 - side * 0.12, rz: -side * 0.1, w: S * 0.42 };
        };
        const start: Pose = { x: 0, y: -1250 - i * 160, z: 0, rx: 0.5, ry: -0.2, rz: 0.1, w: S * 0.45 };
        const p = poses(t, [[-1, start, 0.1], [i * 0.07 - 0.26, place(0), 1.1, out], [at(2) - 0.24, place(1), 0.75], [at(4) - 0.24, place(2), 0.75]], swift);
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
    from: 46, to: 54, field: (t) => looks[Math.min(looks.length - 1, Math.floor(t / BEAT + 1e-6))][1],
    draw(t) {
      const n = cards.length, now = Math.min(n - 1, Math.floor(t / BEAT + 1e-6)), since = t - now * BEAT;
      const S = 1330;
      /* The last theme is Milky Way. The camera goes on into its dark, and comes out in space. */
      const into = inOut((t - at(6.35)) / at(2.1));
      hand.position.set(mix(60, 420, into), mix(30, 330, into), 0);
      hand.rotation.set(mix(0.1, 0, into), mix(0.27 - t * 0.03, 0, into), mix(0.012, 0, into));
      hand.scale.setScalar((S / 1000) * (1 + t * 0.008) * mix(1, 3.4, into * into));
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
      ctx.fillStyle = `rgba(4,6,11,${clamp(into * into * 1.05)})`;
      ctx.fillRect(0, 0, W, H);
    },
  },
  {
    from: 54, to: 66, field: () => "#04060b",
    draw(t) {
      /* The stars, darker in the middle where the mark will stand. */
      const w = W * (1.16 - 0.10 * out(t / 7)), h = w * (H / W);
      ctx.globalAlpha = 0.95 * clamp((t + 0.25) / 0.7);
      ctx.drawImage(night, (W - w) / 2 - t * 5, (H - h) / 2, w, h);
      ctx.globalAlpha = 1;
      const settle = inOut((t - 0.5) / 1.9);
      ctx.fillStyle = `rgba(4,6,11,${mix(0.12, 0.42, settle)})`;
      ctx.fillRect(0, 0, W, H);
      ctx.drawImage(veil(), 0, 0, W, H);
      /* The d: its bowl is drawn round, then the stem comes down beside it. Same numbers as Logo.tsx, 7.5 times the size. */
      const S = 7.5, X = 502, Y = 40, bowl = inOut((t - 1.45) / 1.0), stem = inOut((t - 1.75) / 0.85);
      ctx.save();
      ctx.translate(X, Y);
      ctx.scale(S, S);
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = 9;
      if (bowl > 0) {
        ctx.beginPath();
        ctx.arc(43, 59, 15, 0, -Math.PI * 2 * bowl, true);
        ctx.stroke();
      }
      if (stem > 0) {
        ctx.lineCap = "round";
        ctx.globalAlpha = clamp((t - 1.75) / 0.1);
        ctx.beginPath();
        ctx.moveTo(58, 24);
        ctx.lineTo(58, 24 + 50 * stem);
        ctx.stroke();
      }
      ctx.restore();
      /* The planet fills the frame, then falls away along a curve until it is the full stop. */
      const stop = [1102 - W / 2, H / 2 - 539], bend = Math.sin(Math.PI * settle);
      const r = Math.exp(mix(Math.log(372 + t * 14), Math.log(54), settle));
      world.place(mix(40, stop[0], settle) + bend * 330, mix(-20, stop[1], settle) - bend * 40, r, mix(0.16, 0.30, settle), mix(0.42, 0.35, settle), 0.30 + t * 0.012 + settle * 0.10);
      renderer.render(end, camera);
      gl();
      const name = t - 2.55;
      if (name > 0) {
        const p = out(name / 1.1);
        ctx.save();
        ctx.globalAlpha = clamp(name / 0.45);
        ctx.font = '600 104px "Film Inter"';
        ctx.letterSpacing = "-3.6px";
        ctx.textAlign = "center";
        ctx.fillStyle = PAPER;
        ctx.fillText("Demesne", W / 2 - 1.8, 860 + (1 - p) * 26);
        ctx.restore();
      }
    },
  },
];
export const BEATS = shots[shots.length - 1].to;
export const FRAMES = Math.round(at(BEATS - START) * FPS);

async function frame(n: number) {
  const t = n / FPS + at(START), shot = shots.find((s) => t < at(s.to) - 1e-6) ?? shots[shots.length - 1], local = t - at(shot.from);
  ctx.fillStyle = shot.field(local + 1e-6);
  ctx.fillRect(0, 0, W, H);
  await shot.draw(local);
}

async function ready() {
  document.fonts.add(await new FontFace("Film Inter", `url(${inter})`, { weight: "600" }).load());
  await Promise.all(Object.entries(files).map(async ([f, url]) => (sky[f.slice(6, -4)] = await load(url))));
  await Promise.all([buildThreads(), buildFoundry(), buildThemes()]);
  night = await load(stars);
  world = planet(finish(new THREE.Texture(await load(clouds))), finish(new THREE.Texture(await load(gaps))));
  end.add(world.group);
}

declare global {
  interface Window { film: { ready: Promise<void>; frames: number; frame: (n: number) => Promise<void>; jpeg: (n: number) => Promise<string>; wav: () => Promise<string> } }
}
window.film = {
  ready: ready(),
  frames: FRAMES,
  frame,
  jpeg: async (n) => (await frame(n), canvas.toDataURL("image/jpeg", 0.97)),
  wav: () => score(at(BEATS - START)),
};
