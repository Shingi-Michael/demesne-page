import * as THREE from "three";
import type { Entry } from "./stage";
import type { Frame, Kit, Place, Scene3D } from "./engine";
import { cast, clamp, damp, ease, mix, Mover, Panel, Slab, type Crop } from "./parts";

const ASPECT = 1.6;
/** Parts of the filmed window, and when in the film (seconds) each one is the thing to look at. */
const SITE: Crop = [0.5445, 0.0624, 0.992, 0.9872];
const EDIT: Crop = [0.1045, 0.532, 0.522, 0.85];
const ASK: Crop = [0.1045, 0.832, 0.522, 0.966];
/** The opening angle. The flat page tilts its picture by the same amount in index.css. */
const TILT = { rx: 0.2, ry: -0.5, rz: 0.055 };

export async function hero(kit: Kit, { el, state }: Entry): Promise<Scene3D> {
  const video = el.querySelector("video")!;
  const first = document.querySelector("#float")!;
  if (video.readyState < 2) await new Promise((r) => video.addEventListener("loadeddata", r, { once: true }));
  const map = kit.film(video);
  const group = new THREE.Group();
  const win = new Slab({ aspect: ASPECT, map, edge: "#dfe3ee", metal: 0.15 });
  const site = new Panel(win, SITE, ASPECT, map, "#e4e9f6", 7, 9);
  const edit = new Panel(win, EDIT, ASPECT, map, "#c3c9da");
  const ask = new Panel(win, ASK, ASPECT, map, "#c3c9da");
  group.add(win, win.shadow);
  const mover = new Mover(win);
  let open = 0, up = { site: 0, edit: 0, ask: 0 }, focus = 0, lean = 0;
  (first as HTMLElement).dataset.live = "";

  return {
    group,
    update(f: Frame, b: Place) {
      const a = kit.place(first);
      /* From the float beside the headline to its own place in the page, by how far you have scrolled. */
      const top = f.H / 2 - b.y - b.h / 2, rest = Math.max(f.phone ? 90 : 76, (f.H - b.h) / 2);
      const way = f.scroll / Math.max(1, top + f.scroll - rest), k = ease(way), out = 1 - k;
      /* It squares up first and moves across after, so it never slides under the words. */
      const over = f.phone ? k : ease((way - 0.36) / 0.64);
      open = damp(open, 1, 2.2, f.dt);

      const t = video.currentTime;
      const on = { ask: t < 3.4 ? 1 : 0, edit: t > 9.3 && t < 12.1 ? 1 : 0, site: t > 12.6 && t < 16.4 ? 1 : 0 };
      const flat = f.phone ? 26 : 40;
      up.ask = damp(up.ask, on.ask * mix(flat * 0.6, 60, out * open), 6, f.dt);
      up.edit = damp(up.edit, on.edit * mix(flat, 95, out * open), 7, f.dt);
      up.site = damp(up.site, Math.max(on.site * flat, 118 * out * open), 5, f.dt);
      ask.apply(up.ask);
      edit.apply(up.edit);
      site.apply(up.site);
      lean = damp(lean, (on.site - on.edit * 0.8) * 0.055, 3, f.dt);

      /* On a phone the window is wider than the screen and moves to the half that matters. */
      focus = damp(focus, state.focus === "site" ? 1 : 0, 3.2, f.dt);
      const wide = f.phone ? b.w * 2.08 : b.w;
      const bx = f.phone ? b.x + mix(0.44, -0.555, focus) * b.w : b.x;
      const by = f.phone ? b.y + b.h / 2 - wide / ASPECT / 2 : b.y;
      /* Beside the words it fills the space to the edge of the screen; under them it fills the column. */
      const beside = f.W >= 1024, left = a.x - a.w / 2;
      const aw = beside ? Math.min(a.w * 1.22, (f.W / 2 - left) * 0.94) : a.w * 1.02, ax = beside ? left + aw * 0.515 : a.x;
      const sway = Math.sin(f.t * 0.55) * out;
      mover.put({
        x: mix(ax, bx, over), y: mix(a.y, by, k) + sway * 7, z: 0,
        rx: TILT.rx * out + f.py * mix(0.012, 0.05, out) + sway * 0.012,
        ry: TILT.ry * out + f.px * mix(0.02, 0.07, out) + lean * (f.phone ? 0.4 : 1),
        rz: TILT.rz * out,
        w: mix(aw, wide, over),
      });
      win.sheen.material.opacity = site.slab.sheen.material.opacity = clamp(0.12 + out);
      cast(win, mix(34, 210, out), mix(0.5, 0.46, out));
    },
  };
}
