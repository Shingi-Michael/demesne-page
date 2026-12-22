import * as THREE from "three";
import { asset } from "../lib";
import { stages, type Entry } from "./stage";
import { ground } from "./parts";
import { hero } from "./hero";
import { threads } from "./threads";
import { foundry } from "./foundry";
import { themes } from "./themes";
import { logo } from "./logo";

/** A place on the page in world units: 1 unit is 1 CSS pixel, (0, 0) is the middle of the screen, y points up. */
export type Place = { x: number; y: number; w: number; h: number };
export type Frame = { dt: number; t: number; W: number; H: number; scroll: number; phone: boolean; px: number; py: number };
export type Kit = {
  picture: (name: string) => Promise<THREE.Texture>;
  film: (video: HTMLVideoElement) => THREE.VideoTexture;
  place: (el: Element) => Place;
};
export type Scene3D = { group: THREE.Group; update: (f: Frame, at: Place) => void };
type Build = (kit: Kit, entry: Entry) => Promise<Scene3D>;

const builds: Record<string, Build> = { hero, threads, foundry, themes, logo };
/** How far outside the screen, in screens, a scene still draws and starts loading. */
const NEAR = 0.35, LOAD = 1.6;

/** A dim room with three softboxes. This is what the edges and glass reflect. */
export function room(renderer: THREE.WebGLRenderer) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.3, 0.31, 0.35), side: THREE.BackSide })));
  const box = (w: number, h: number, at: [number, number, number], power: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }));
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  box(9, 5, [-3, 9, 4], 7);
  box(2.4, 12, [-9, 1, 3], 5);
  box(1.4, 12, [9, 2, 5], 4);
  box(8, 1.2, [1, -8, 6], 1.6);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(s, 0.02).texture;
  pmrem.dispose();
  return env;
}

export function run(force: boolean) {
  const canvas = document.createElement("canvas");
  const layer = document.createElement("div");
  layer.className = "gl";
  layer.setAttribute("aria-hidden", "true");
  layer.append(canvas);
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !force });
  } catch {
    return;
  }
  document.body.append(layer);
  renderer.setClearColor(0, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene();
  scene.environment = room(renderer);
  const camera = new THREE.PerspectiveCamera(30, 1, 10, 12000);

  let W = 0, H = 0, ratio = Math.min(2, devicePixelRatio || 1), dead = false;
  /* The canvas scrolls with the page, a little taller than the screen, so the pictures never slip against the words. */
  const over = () => Math.round(H * 0.12);
  const resize = () => {
    W = document.documentElement.clientWidth;
    H = innerHeight;
    const tall = H + over() * 2;
    /* At most nine million pixels, however large the screen. */
    renderer.setPixelRatio(Math.min(ratio, Math.sqrt(9e6 / (W * tall))));
    renderer.setSize(W, tall);
    camera.aspect = W / tall;
    camera.position.z = Math.max(H, 700) / 2 / Math.tan(THREE.MathUtils.degToRad(15));
    camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(tall / 2 / camera.position.z));
    camera.near = camera.position.z / 5;
    camera.far = camera.position.z * 4;
    camera.updateProjectionMatrix();
  };
  resize();

  const place = (el: Element): Place => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2 - W / 2, y: H / 2 - r.top - r.height / 2, w: r.width, h: r.height };
  };
  const finish = (t: THREE.Texture) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    return t;
  };
  const kit: Kit = {
    place,
    async picture(name) {
      const img = new Image();
      img.src = asset(`${name}${W * ratio < 1100 ? "-s" : ""}.webp`);
      await img.decode();
      const t = finish(new THREE.Texture(img));
      t.needsUpdate = true;
      renderer.initTexture(t);
      return t;
    },
    film: (video) => finish(new THREE.VideoTexture(video)) as THREE.VideoTexture,
  };

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse") return;
    pointer.tx = (e.clientX / W) * 2 - 1;
    pointer.ty = (e.clientY / H) * 2 - 1;
  }, { passive: true });

  const made = new Map<string, Scene3D | "loading">();
  const stop = () => {
    dead = true;
    layer.remove();
    document.querySelectorAll<HTMLElement>("[data-live]").forEach((el) => delete el.dataset.live);
    renderer.dispose();
  };
  canvas.addEventListener("webglcontextlost", stop);

  let last = performance.now(), start = last, blank = false, slow = 0, awful = 0, count = 0, spent = 0;
  const frame = (now: number) => {
    if (dead) return;
    requestAnimationFrame(frame);
    const raw = now - last, dt = Math.min(0.05, raw / 1000);
    last = now;
    if (W !== document.documentElement.clientWidth || H !== innerHeight) resize();
    pointer.x += (pointer.tx - pointer.x) * (1 - Math.exp(-4 * dt));
    pointer.y += (pointer.ty - pointer.y) * (1 - Math.exp(-4 * dt));
    const f: Frame = { dt, t: (now - start) / 1000, W, H, scroll: scrollY, phone: W <= 700, px: pointer.x, py: pointer.y };

    let any = false;
    for (const [name, entry] of stages) {
      const at = place(entry.el), away = Math.max(0, Math.abs(at.y) - at.h / 2 - H / 2) / H;
      const it = made.get(name);
      if (!it && away < LOAD) {
        made.set(name, "loading");
        builds[name](kit, entry).then((s) => {
          if (dead) return;
          scene.add(s.group);
          made.set(name, s);
          entry.el.dataset.live = "";
        }, () => {});
      }
      if (!it || it === "loading") continue;
      it.group.visible = away < NEAR;
      if (!it.group.visible) continue;
      any = true;
      const s = (entry.el.closest("section, footer") ?? entry.el).getBoundingClientRect(), px = renderer.getPixelRatio(), foot = H + over();
      ground.set((foot - s.bottom) * px, (foot - s.top) * px);
      it.update(f, at);
    }
    if (any || !blank) {
      canvas.style.transform = `translateY(${scrollY - over()}px)`;
      renderer.render(scene, camera);
    }
    blank = !any;

    /* Too slow here? Draw fewer pixels first, then give the flat page back. Judged by most frames, so one hitch doesn't count. */
    if (force || !any || document.hidden || raw > 3000) return;
    count++;
    spent += raw;
    if (raw > 30) slow++;
    if (raw > 55) awful++;
    if (count < 60 && spent < 2500) return;
    const bad = slow / count > 0.6, worst = awful / count > 0.6;
    slow = awful = count = spent = 0;
    if (bad && ratio > 1) {
      ratio = worst ? 1 : Math.max(1, ratio - 0.5);
      resize();
    } else if (worst) stop();
  };
  requestAnimationFrame(frame);
}
