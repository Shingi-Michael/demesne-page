import * as THREE from "three";
import { SIZE, planet } from "./space";
import clouds from "./space/clouds.jpg";
import gaps from "./space/ring.png";
import stars from "./space/sky.jpg";
import inter from "./space/inter-600.woff2?url";
import { BEAT, START, clamp, inOut, mix, out } from "./time";

/* The film is a function of time: `frame(n)` draws any frame on its own, so parts can be rendered side by side.
   Everything is flat and faces the camera. The app is shown in stills of the real thing, one for each state of a run;
   render.mjs hands them over (see the README). */
/** `?tall` draws the run for a phone: the chat fills the frame, then the page does. The page (src/components/Run.tsx) uses it. */
const TALL = new URLSearchParams(location.search).has("tall");
export const W = TALL ? 1080 : 1920, H = TALL ? 1350 : 1080, FPS = 60;
const at = (beat: number) => beat * BEAT;

/** Pixels to a unit: 1 draws the film at 1080p, 2 at 4K. Everything below is laid out in 1080p units. */
const PX = Number(new URLSearchParams(location.search).get("px") ?? 1);
const canvas = document.createElement("canvas");
canvas.width = W * PX;
canvas.height = H * PX;
document.body.append(canvas);
const ctx = canvas.getContext("2d")!;
ctx.imageSmoothingQuality = "high";

/* Only the planet at the end is a solid object. */
const SS = Number(new URLSearchParams(location.search).get("ss") ?? 1.5);
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(SS * PX);
renderer.setSize(W, H, false);
renderer.setClearColor(0, 0);
renderer.toneMapping = THREE.NeutralToneMapping;
const camera = new THREE.PerspectiveCamera(30, W / H, 20, 20000);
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

/* ---- Photographs ---- */

const files = import.meta.glob<string>("./sky/*.jpg", { eager: true, query: "?url", import: "default" });
const sky: Record<string, HTMLImageElement> = {};
/** A picture across the whole frame, moving in very slowly. */
function photo(img: HTMLImageElement, t: number, near = 1.02, speed = 0.045) {
  const w = W * (near + t * speed), h = w * (H / W);
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
}

/* ---- The app ---- */

/* Large stills, four pixels to a point. Only the last few are kept. */
const kept = new Map<string, Promise<HTMLImageElement>>();
const still = (name: string) => {
  let img = kept.get(name);
  if (!img) kept.set(name, (img = load(`${import.meta.env.BASE_URL}stills/${name}.jpg`)));
  if (kept.size > 14) kept.delete(kept.keys().next().value!);
  return img;
};
/** Where the camera looks: the middle of the view and its width, in pixels of the still. */
type View = [x: number, y: number, w: number];
/** Flies from view to view: at each [start, view, seconds] it sets off for that one. Widths change by a steady factor, so a zoom feels even. */
function fly(t: number, keys: [number, View, number][]): View {
  let v = keys[0][1];
  for (const [start, to, secs] of keys) {
    const k = inOut((t - start) / secs), w = Math.exp(mix(Math.log(v[2]), Math.log(to[2]), k));
    /* The middle moves with the zoom, so what is being flown to stays in the frame. */
    const m = Math.abs(to[2] - v[2]) < 1 ? k : (w - v[2]) / (to[2] - v[2]);
    v = [mix(v[0], to[0], m), mix(v[1], to[1], m), w];
  }
  return v;
}
/** Draws in the still's own pixels until the matching `ctx.restore()`. */
function through([x, y, w]: View) {
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.scale(W / w, W / w);
  ctx.translate(-x, -y);
}
/** The states of a run up to now, each fading in over the one before. */
async function states(t: number, list: [number, string][], draw: (img: HTMLImageElement, name: string) => void, fade = 0.16) {
  const n = Math.max(0, list.filter(([s]) => t >= s).length - 1), k = clamp((t - list[n][0]) / fade);
  if (n && k < 1) draw(await still(list[n - 1][1]), list[n - 1][1]);
  ctx.globalAlpha *= n ? k : 1;
  draw(await still(list[n][1]), list[n][1]);
}
/** A button going down and up again. */
const press = (t: number) => Math.sin(Math.PI * clamp(t / 0.26));
function dim(x: number, y: number, w: number, h: number, r: number, k: number) {
  if (k <= 0) return;
  ctx.fillStyle = `rgba(6,8,16,${0.42 * k})`;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
/** The stars behind the app, drifting. */
function space(t: number, shade = 0.24) {
  const w = W * (1.1 + t * 0.004), h = w * (H / W);
  ctx.drawImage(night, (W - w) / 2 - t * 4, (H - h) / 2, w, h);
  ctx.fillStyle = `rgba(4,6,11,${shade})`;
  ctx.fillRect(0, 0, W, H);
}
/** A sheet with round corners and a soft shadow; `draw` fills it. */
async function sheet(x: number, y: number, w: number, h: number, r: number, px: number, draw: () => unknown) {
  const a = ctx.globalAlpha;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.7)";
  ctx.shadowBlur = 70 * PX; // shadows are measured in the canvas's own pixels
  ctx.shadowOffsetY = 26 * PX;
  ctx.fillStyle = "#07080d";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.clip();
  await draw();
  ctx.restore();
  ctx.globalAlpha = a;
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = px;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.stroke();
}

/* Places in the stills, in their own pixels. */
const ASKED: View = [3230, 1330, 3750], MADE: View = [2880, 2590, 3150];
const nth = (t: number, last: number) => String(Math.max(0, Math.min(last, Math.round(t * FPS)))).padStart(3, "0");
const HOME: View = [2943, 1172, 3500], SATURN: View = [3730, 750, 1960], BOX = [1436, 1424], SEND = [4284, 1550, 120, 120];
const WHOLE: View = TALL ? [1620, 1760, 2460] : [2560, 1600, 6269], CHANGE: View = TALL ? [1604, 1990, 2250] : [1604, 2125, 2270];
const RESULT: View = TALL ? [3934, 1756, 2480] : [2560, 1760, 5418], PAGE = [2788, 352];
const TYPED = "Make a site for our exhibition about storms on other planets.".length;

/* ---- The mark ---- */

const end = new THREE.Scene();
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

/* ---- The planet's flight ---- */

/** Seconds into the last shot: the planet hides everything, meets the d's bowl, lets go of it, and comes to rest. */
const HIDDEN = 0.62, MEETS = 2.45, LEAVES = 3.2, RESTS = 4.5;
const BOWL = [-135.5, 57.5, 112.5], STOP = [142, 1]; // from the middle of the frame, y up
/** How far round the bowl, in radians, the line has been drawn. It keeps the speed the planet gave it. */
const RATE = Math.PI / (LEAVES - MEETS);
const swing = (t: number) => {
  const free = t - LEAVES;
  return free < 0 ? Math.max(0, t - MEETS) * RATE : Math.PI + RATE * free;
};
/** From a to b in the time s, leaving with speed u and arriving with speed v. */
const glide = (k: number, s: number, a: number, u: number, b: number, v: number) => {
  const q = clamp(k / s), q2 = q * q, q3 = q2 * q;
  return (2 * q3 - 3 * q2 + 1) * a + (q3 - 2 * q2 + q) * s * u + (3 * q2 - 2 * q3) * b + (q3 - q2) * s * v;
};
/** Where the planet is: x and y in pixels from the middle, and its distance. */
function where(t: number): [number, number, number] {
  /* Drawn away by a steady pull, then slowed by a steady brake. */
  const near = 470, rest = (SIZE * camera.position.z) / 54, u = clamp((t - HIDDEN) / (RESTS - HIDDEN)), turn = 0.42;
  const away = near + (rest - near) * (u < turn ? (u * u) / turn : 1 - (1 - u) ** 2 / (1 - turn)) + 260 * clamp(1 - t / HIDDEN) ** 2;
  const speed = BOWL[2] * RATE;
  if (t < HIDDEN) return [glide(t, HIDDEN, 3300, -6400, 60, -480), glide(t, HIDDEN, -260, 0, -60, 160), away];
  if (t < MEETS) return [glide(t - HIDDEN, MEETS - HIDDEN, 60, -480, BOWL[0], -speed), glide(t - HIDDEN, MEETS - HIDDEN, -60, 160, BOWL[1] + BOWL[2], 0), away];
  if (t < LEAVES) {
    const a = Math.PI / 2 + swing(t);
    return [BOWL[0] + BOWL[2] * Math.cos(a), BOWL[1] + BOWL[2] * Math.sin(a), away];
  }
  return [glide(t - LEAVES, RESTS - LEAVES, BOWL[0], speed, STOP[0], 0), glide(t - LEAVES, RESTS - LEAVES, BOWL[1] - BOWL[2], 0, STOP[1], 0), away];
}
function fix(t: number) {
  const [x, y, away] = where(t), k = inOut(t / RESTS);
  world.place(camera, x, y, away, mix(0.2, 0.3, k), mix(0.44, 0.35, k), 0.3 + t * 0.012 + k * 0.1);
  renderer.render(end, camera);
}
/** Where the moments of one blurred frame are added up. */
const blur = Object.assign(document.createElement("canvas"), { width: W * PX, height: H * PX }).getContext("2d", { willReadFrequently: true })!;
/** The planet, as a shutter open for half the frame sees it: the further it moves in that time, the more moments are laid over each other. */
function flown(t: number) {
  const open = 0.5 / FPS, a = where(t - open / 2), b = where(t + open / 2);
  const size = (p: number[]) => (SIZE * camera.position.z * 2.3) / p[2];
  const n = Math.min(24 * PX, Math.ceil((PX * Math.max(Math.hypot(a[0] - b[0], a[1] - b[1]), Math.abs(size(a) - size(b)))) / 2.5));
  if (n < 2) {
    fix(t);
    return gl();
  }
  const sum = new Float32Array(W * H * PX * PX * 4);
  for (let i = 0; i < n; i++) {
    fix(t + ((i + 0.5) / n - 0.5) * open);
    blur.clearRect(0, 0, W * PX, H * PX);
    blur.drawImage(renderer.domElement, 0, 0, W * PX, H * PX);
    const one = blur.getImageData(0, 0, W * PX, H * PX).data;
    for (let k = 0; k < one.length; k += 4) {
      const a = one[k + 3];
      if (!a) continue;
      sum[k] += one[k] * a;
      sum[k + 1] += one[k + 1] * a;
      sum[k + 2] += one[k + 2] * a;
      sum[k + 3] += a;
    }
  }
  const all = blur.createImageData(W * PX, H * PX);
  for (let k = 0; k < sum.length; k += 4) {
    const a = sum[k + 3];
    if (!a) continue;
    for (let c = 0; c < 3; c++) all.data[k + c] = sum[k + c] / a;
    all.data[k + 3] = a / n;
  }
  blur.putImageData(all, 0, 0);
  ctx.drawImage(blur.canvas, 0, 0, W, H);
}

/* ---- The cut ---- */

type Shot = { from: number; to: number; draw: (t: number) => Promise<void> | void };
const gl = () => ctx.drawImage(renderer.domElement, 0, 0, W, H);
const OPENING = ["mars-blue", "mars-red", "earth", "venus", "mars-violet", "jupiter", "pluto", "saturn"];
const FINISHED = ["wide-index", "wide-ja", "wide-mars"];

/** Beats. `t` inside a shot is seconds since the shot began. */
export const shots: Shot[] = [
  {
    from: START, to: 4,
    draw(t) {
      const n = Math.min(OPENING.length - 1, Math.floor(t / BEAT + 1e-6));
      photo(sky[OPENING[n]], t - n * BEAT);
    },
  },
  {
    /* The last photograph is Saturn, and so is the first thing in the app. Move back from it, and there is the question. */
    from: 4, to: 12,
    async draw(t) {
      const n = clamp(Math.floor((t - 1.35) / 0.038 + Math.sin(t * 9) * 0.8), 0, TYPED), [x, y, w] = fly(t, [[0, SATURN, 1], [0.1, HOME, 1.75]]);
      through([x, y, w * (1 - t * 0.006)]);
      ctx.drawImage(await still(n ? "home-typed" : "home"), 0, 0);
      if (n) ctx.drawImage(await still(n < TYPED ? `type-${String(n).padStart(2, "0")}` : "type-end"), BOX[0], BOX[1]);
      dim(SEND[0], SEND[1], SEND[2], SEND[3], 30, press(t - 4.3));
      ctx.restore();
    },
  },
  {
    /* One run, and one move of the camera: the page beside the chat, the change, the yes, and the page tried out. */
    from: 12, to: 32,
    async draw(t) {
      const yes = 6.5, click = 8.9;
      space(t);
      const come = out((t + 0.1) / 1.1), v = fly(t, [[0, WHOLE, 1], [2.75, CHANGE, 1.75], [yes + 0.2, RESULT, 1.6]]);
      const creep = 1 - 0.008 * Math.min(t, 2.7) - 0.014 * clamp(t - 4.4, 0, 2.4) - 0.003 * clamp(t - 8.3, 0, 9);
      through([v[0], v[1], (v[2] * creep) / mix(0.94, 1, come)]);
      await sheet(0, 0, 5120, 3200, 52, 5, async () => {
        const runs: [number, string][] = [[0, "run-open"], [0.65, "run-sent"], [1.55, "site-ask-write"], [2.35, "site-ask-edit"], [yes + 0.95, "run-00"], [yes + 1.5, "run-01"], [click + 0.55, "run-02"], [click + 1.2, "site-done"]];
        /* The camera reads the change from so near that it needs that part taken twice as large. */
        const near = await still("close-edit");
        await states(t, runs, (img, name) => {
          ctx.drawImage(img, 0, 0);
          if (name === "site-ask-edit") ctx.drawImage(near, 400, 1400, 2400, 1480);
        });
        ctx.globalAlpha = 1;
        dim(1690, 1743, 287, 105, 52, press(t - yes));
        /* The page from the click on, drawn a frame at a time. */
        if (t < click) return;
        ctx.beginPath();
        ctx.roundRect(PAGE[0], PAGE[1], 2292, 2808, [0, 0, 36, 0]);
        ctx.clip();
        ctx.drawImage(await still(`sort-${String(Math.min(69, Math.round((t - click) * FPS))).padStart(3, "0")}`), PAGE[0], PAGE[1]);
      });
      ctx.restore();
    },
  },
  {
    /* Foundry: one sentence makes a poster three ways, an app and something to play with. */
    from: 32, to: 52,
    async draw(t) {
      const poster = 2.4, app = 6, storm = 8.4, all = (img: HTMLImageElement) => ctx.drawImage(img, 0, 0);
      if (t < poster) {
        space(t + 14);
        const v = fly(t, [[0, ASKED, 1], [1.15, MADE, 0.95]]);
        through([v[0], v[1], v[2] / mix(0.95, 1, out((t + 0.1) / 1))]);
        await sheet(0, 0, 6400, 4040, 52, 5, async () => {
          await states(t, [[0, "fbuild-01"], [0.4, "fbuild-02"], [0.75, "fbuild-03"], [1.05, "fbuild-04"], [1.4, "fbuild-chat"]], all);
          ctx.globalAlpha = 1;
          dim(1736, 2448, 2240, 424, 60, press(t - 2.12));
        });
        return ctx.restore();
      }
      /* Each design in Foundry's own page, with the camera settling on it. */
      const u = t - (t < app ? poster : t < storm ? app : storm), near = t < storm ? 0 : inOut((u - 0.25) / 1.5);
      const phones = t >= app && t < storm, settle = out(u / 0.8);
      through(phones ? [3328, 2208, 6130 * mix(0.96, 1, settle)] : [3327, mix(1985, 1952, near), mix(6010 * (1 - 0.004 * u), 5060, near) * mix(1.05, 1, settle)]);
      if (t < app) await states(u, [[0, "open-poster"], [1.2, "open-skies"], [2.4, "open-thousand"]], all, 0.12);
      else if (phones) {
        all(await still("open-app"));
        ctx.drawImage(await still(`app-${nth(u, 143)}`), 848, 512);
      } else {
        all(await still("open-storm"));
        ctx.beginPath();
        ctx.roundRect(768, 512, 5120, 2880, 48 * (1 - near));
        ctx.clip();
        ctx.drawImage(await still(`storm-${nth(u, 215)}`), 768, 512);
      }
      ctx.restore();
    },
  },
  {
    /* Three jobs at once: one runs, one is ready, one asks. */
    from: 52, to: 58,
    async draw(t) {
      space(t + 14);
      const come = out((t + 0.12) / 0.9), S = (1700 / 2090) * mix(0.95, 1, come) * (1 + t * 0.007);
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(S, S);
      ctx.translate(-1045, -289);
      await sheet(0, 0, 2090, 579, 68, 2, () =>
        states(t, [[0, "ribbon-00"], [0.5, "ribbon-08"], [0.95, "ribbon-21"], [1.35, "ribbon-25"], [2.05, "ribbon-end"]], (img) => ctx.drawImage(img, -130, -25, 2228, 620)),
      );
      ctx.restore();
    },
  },
  {
    /* And three pages come back. */
    from: 58, to: 63,
    async draw(t) {
      space(t + 18);
      const S = 1 + t * 0.008, w = 580, h = 790;
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(S, S);
      for (const [i, name] of ["thread-work", "thread-ready", "thread-asks"].entries()) {
        const come = out((t + 0.14 - i * 0.09) / 0.95), img = await still(name);
        ctx.globalAlpha = clamp((t + 0.14 - i * 0.09) / 0.22);
        await sheet((i - 1) * 604 - w / 2, -h / 2 + (1 - come) * 130, w, h, 12, 1.5, () =>
          ctx.drawImage(img, 2542, 354, 2052, 2795, (i - 1) * 604 - w / 2, -h / 2 + (1 - come) * 130, w, h));
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    },
  },
  {
    /* The finished work, as the photographs were shown. */
    from: 63, to: 69,
    async draw(t) {
      const n = Math.min(FINISHED.length - 1, Math.floor(t / at(2) + 1e-6));
      photo(await still(FINISHED[n]), t - n * at(2), 1, 0.014);
    },
  },
  {
    /* One move, no cut: the planet passes in front of the last page and hides it, and when it draws away there is only space behind it. */
    from: 69, to: 81,
    async draw(t) {
      if (t < HIDDEN) {
        const last = FINISHED.length - 1;
        photo(await still(FINISHED[last]), t + at(49 - 43) - last * at(2), 1, 0.014);
      } else {
        /* The stars, darker in the middle where the mark will stand. They are so far off that they hardly move. */
        const w = W * (1.16 - 0.10 * out(t / 7)), h = w * (H / W);
        ctx.globalAlpha = 0.95;
        ctx.drawImage(night, (W - w) / 2 - t * 5, (H - h) / 2, w, h);
        ctx.globalAlpha = 1;
        ctx.fillStyle = `rgba(4,6,11,${mix(0.12, 0.42, inOut((t - 1.4) / 1.8))})`;
        ctx.fillRect(0, 0, W, H);
        ctx.drawImage(veil(), 0, 0, W, H);
      }
      /* The d: the planet pulls its bowl out as it swings round, the line runs on when the planet lets go, and the stem falls beside it.
         Same numbers as Logo.tsx, 7.5 times the size. */
      const S = 7.5, stem = clamp((t - 3.28) / 0.42) ** 2, turned = swing(t);
      ctx.save();
      ctx.translate(502, 40);
      ctx.scale(S, S);
      ctx.strokeStyle = PAPER;
      ctx.lineWidth = 9;
      if (turned > 0) {
        ctx.beginPath();
        if (turned < Math.PI * 2) ctx.arc(43, 59, 15, -Math.PI / 2, -Math.PI / 2 - turned, true);
        else ctx.arc(43, 59, 15, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (stem > 0) {
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(58, 24);
        ctx.lineTo(58, 24 + 50 * stem);
        ctx.stroke();
      }
      ctx.restore();
      flown(t);
      const name = t - 3.85;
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
  const t = n / FPS + at(START), shot = shots.find((s) => t < at(s.to) - 1e-6) ?? shots[shots.length - 1];
  ctx.setTransform(PX, 0, 0, PX, 0, 0);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#04060b";
  ctx.fillRect(0, 0, W, H);
  await shot.draw(t - at(shot.from));
}

async function ready() {
  document.fonts.add(await new FontFace("Film Inter", `url(${inter})`, { weight: "600" }).load());
  await Promise.all(Object.entries(files).map(async ([f, url]) => (sky[f.slice(6, -4)] = await load(url))));
  night = await load(stars);
  world = planet(finish(new THREE.Texture(await load(clouds))), finish(new THREE.Texture(await load(gaps))));
  end.add(world.group);
}

declare global {
  interface Window { film: { ready: Promise<void>; frames: number; frame: (n: number) => Promise<void>; jpeg: (n: number) => Promise<string> } }
}
window.film = {
  ready: ready(),
  frames: FRAMES,
  frame,
  jpeg: async (n) => (await frame(n), canvas.toDataURL("image/jpeg", 0.97)),
};
